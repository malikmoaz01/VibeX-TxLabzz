import { ApiError } from "@/lib/auth";

export const MAX_CNIC_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_CNIC_REQUEST_BYTES = MAX_CNIC_IMAGE_BYTES * 2 + 64 * 1024;

export function hasJpegContents(bytes: Uint8Array) {
  return (
    bytes.byteLength >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  );
}

export function cnicImageContentType(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (hasJpegContents(bytes)) return "image/jpeg";
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((value, index) => bytes[index] === value)) return "image/png";
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) return "image/webp";
  return null;
}

export async function readCnicImageFile(file: File) {
  if (file.size === 0) throw new ApiError(400, "The CNIC image is empty.");
  if (file.size < 256) {
    throw new ApiError(400, "The CNIC image appears to be damaged or incomplete. Choose another image.");
  }
  if (file.size > MAX_CNIC_IMAGE_BYTES) {
    throw new ApiError(413, "Each CNIC image must be 5MB or smaller.");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!cnicImageContentType(bytes)) {
    throw new ApiError(
      415,
      "CNIC images must be valid JPG, JPEG, or PNG files.",
    );
  }
  return {
    bytes,
    contentType: cnicImageContentType(bytes)!,
  };
}

export function getCnicImageFiles(form: FormData) {
  const front = form.get("cnicFrontImage");
  const back = form.get("cnicBackImage");
  if (!(front instanceof File) || !(back instanceof File)) {
    throw new ApiError(
      400,
      "Both the CNIC front and back images are required.",
    );
  }
  return { front, back };
}
