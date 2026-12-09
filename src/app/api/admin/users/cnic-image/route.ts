import { ApiError, apiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/api";
import { db } from "@/lib/db";
import { readCnicImage } from "@/lib/document-storage";

export async function GET(request: Request) {
  try {
    await apiAdmin();
    const params = new URL(request.url).searchParams;
    const userId = params.get("userId") ?? "";
    const side = params.get("side");
    if (side !== "front" && side !== "back") {
      throw new ApiError(400, "Choose the CNIC front or back image.");
    }
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { cnicFrontImage: true, cnicBackImage: true },
    });
    if (!user) throw new ApiError(404, "CNIC image not found.");

    const key = side === "front" ? user.cnicFrontImage : user.cnicBackImage;
    if (!key) throw new ApiError(404, "CNIC image not found.");
    const image = await readCnicImage(key);
    if (!image) throw new ApiError(404, "CNIC image not found.");
    return new Response(new Uint8Array(image.bytes), {
      headers: {
        "Content-Type": image.contentType,
        "Content-Length": String(image.bytes.byteLength),
        "Cache-Control": "private, no-store",
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; sandbox",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
