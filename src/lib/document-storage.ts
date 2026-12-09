import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const PRIVATE_PREFIX = "cnic/";
const STORAGE_KEY_PATTERN = /^cnic\/[a-f0-9-]{36}-(front|back)\.(jpg|png|webp)$/;

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type StoredImage = {
  key: string;
  contentType: string;
  bytes: Uint8Array;
};

type S3Configuration = {
  bucket: string;
  endpoint?: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle: boolean;
};

let s3Client: S3Client | null = null;

function readStorageBackend() {
  const backend = (process.env.CNIC_STORAGE_DRIVER ?? "local").toLowerCase();
  if (backend !== "local" && backend !== "s3") {
    throw new Error("CNIC_STORAGE_DRIVER must be either local or s3.");
  }
  return backend;
}

function requireS3Configuration(): S3Configuration {
  const bucket = process.env.CNIC_S3_BUCKET;
  const region = process.env.CNIC_S3_REGION ?? "auto";
  const accessKeyId = process.env.CNIC_S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CNIC_S3_SECRET_ACCESS_KEY;
  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "CNIC_S3_BUCKET, CNIC_S3_ACCESS_KEY_ID, and CNIC_S3_SECRET_ACCESS_KEY are required for private CNIC storage.",
    );
  }
  return {
    bucket,
    endpoint: process.env.CNIC_S3_ENDPOINT,
    region,
    accessKeyId,
    secretAccessKey,
    forcePathStyle: process.env.CNIC_S3_FORCE_PATH_STYLE === "true",
  };
}

function getS3Client(configuration: S3Configuration) {
  if (!s3Client) {
    s3Client = new S3Client({
      endpoint: configuration.endpoint,
      region: configuration.region,
      forcePathStyle: configuration.forcePathStyle,
      credentials: {
        accessKeyId: configuration.accessKeyId,
        secretAccessKey: configuration.secretAccessKey,
      },
    });
  }
  return s3Client;
}

function localStorageRoot() {
  if (process.env.NODE_ENV === "production" && !process.env.CNIC_LOCAL_STORAGE_DIR) {
    throw new Error(
      "CNIC_LOCAL_STORAGE_DIR must point to persistent storage in production.",
    );
  }
  return path.resolve(
    process.env.CNIC_LOCAL_STORAGE_DIR ??
      path.join(process.cwd(), ".data", "private-cnic"),
  );
}

function localFilePath(key: string) {
  if (!STORAGE_KEY_PATTERN.test(key)) {
    throw new Error("Invalid CNIC storage reference.");
  }
  const root = localStorageRoot();
  const filePath = path.resolve(root, key);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    throw new Error("Invalid CNIC storage reference.");
  }
  return filePath;
}

export function buildCnicImageReference(side: "front" | "back", contentType: string) {
  const extension = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  return `${PRIVATE_PREFIX}${crypto.randomUUID()}-${side}.${extension}`;
}

export async function storeCnicImage(key: string, bytes: Uint8Array, contentType: string) {
  if (readStorageBackend() === "s3") {
    const configuration = requireS3Configuration();
    await getS3Client(configuration).send(
      new PutObjectCommand({
        Bucket: configuration.bucket,
        Key: key,
        Body: bytes,
        ContentType: contentType,
        ContentLength: bytes.byteLength,
        CacheControl: "private, no-store",
        ContentDisposition: "inline",
      }),
    );
    return;
  }

  const filePath = localFilePath(key);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, bytes, { flag: "wx", mode: 0o600 });
}

export async function readCnicImage(key: string): Promise<StoredImage | null> {
  if (!STORAGE_KEY_PATTERN.test(key)) return null;

  if (readStorageBackend() === "s3") {
    const configuration = requireS3Configuration();
    try {
      const response = await getS3Client(configuration).send(
        new GetObjectCommand({
          Bucket: configuration.bucket,
          Key: key,
        }),
      );
      if (!response.Body) return null;
      const bytes = await response.Body.transformToByteArray();
      const contentType = key.endsWith(".png")
        ? "image/png"
        : key.endsWith(".webp")
          ? "image/webp"
          : "image/jpeg";
      return { key, contentType, bytes };
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        (error.name === "NoSuchKey" || error.name === "NotFound")
      ) {
        return null;
      }
      throw error;
    }
  }

  try {
    const bytes = await fs.readFile(localFilePath(key));
    const contentType = key.endsWith(".png")
      ? "image/png"
      : key.endsWith(".webp")
        ? "image/webp"
        : "image/jpeg";
    return { key, contentType, bytes };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return null;
    }
    throw error;
  }
}

export async function deleteCnicImage(key: string) {
  try {
    if (readStorageBackend() === "s3") {
      const configuration = requireS3Configuration();
      await getS3Client(configuration).send(
        new DeleteObjectCommand({
          Bucket: configuration.bucket,
          Key: key,
        }),
      );
    } else {
      await fs.unlink(localFilePath(key));
    }
  } catch {
    // Cleanup is best effort after a database operation fails.
  }
}

