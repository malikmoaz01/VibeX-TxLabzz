import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/auth";
import { apiError, isPrismaError } from "@/lib/api";
import { db } from "@/lib/db";
import { registrationSchema, registrationTermsSchema, validationError } from "@/lib/validation";
import { ApiError } from "@/lib/auth";
import { MAX_CNIC_REQUEST_BYTES, getCnicImageFiles, readCnicImageFile } from "@/lib/cnic-image";
import { buildCnicImageReference, deleteCnicImage, storeCnicImage } from "@/lib/document-storage";

export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length") ?? 0) > MAX_CNIC_REQUEST_BYTES) {
      throw new ApiError(413, "The registration upload must be 10MB or smaller.");
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new ApiError(400, "Registration must be submitted as a form with both CNIC images.");
    }

    let registration: unknown;
    try {
      registration = JSON.parse(String(form.get("details") ?? ""));
    } catch {
      throw new ApiError(400, "Registration details must be valid JSON.");
    }

    const result = registrationSchema.safeParse(registration);
    if (!result.success) {
      return Response.json(validationError(result.error), { status: 400 });
    }

    const terms = registrationTermsSchema.safeParse(registration);
    if (!terms.success) {
      return Response.json(validationError(terms.error), { status: 400 });
    }

    const images = getCnicImageFiles(form);
    const [front, back] = await Promise.all([
      readCnicImageFile(images.front),
      readCnicImageFile(images.back),
    ]);

    const { password, ...details } = result.data;
    const imageReferences = {
      front: buildCnicImageReference("front", front.contentType),
      back: buildCnicImageReference("back", back.contentType),
    };
    let user;
    try {
      await Promise.all([
        storeCnicImage(imageReferences.front, front.bytes, front.contentType),
        storeCnicImage(imageReferences.back, back.bytes, back.contentType),
      ]);
      user = await db.user.create({
        data: {
          ...details,
          cnicFrontImage: imageReferences.front,
          cnicBackImage: imageReferences.back,
          passwordHash: await hashPassword(password),
          role: "USER",
        },
        select: { id: true, firstName: true, lastName: true, email: true, role: true },
      });
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        await Promise.all([
          deleteCnicImage(imageReferences.front),
          deleteCnicImage(imageReferences.back),
        ]);
        const meta = (error as { meta?: { target?: string[] | string; constraint?: string } }).meta;
        const target = Array.isArray(meta?.target) ? meta.target : String(meta?.target ?? meta?.constraint ?? "");
        const field = target.includes("email") ? "email" : "cnic";
        return Response.json(
          { status: "error", error: `A user already exists with that ${field === "email" ? "email" : "CNIC/NIC"}.` },
          { status: 409 },
        );
      }
      await Promise.all([
        deleteCnicImage(imageReferences.front),
        deleteCnicImage(imageReferences.back),
      ]);
      throw error;
    }

    const storedImages = await db.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { cnicFrontImage: true, cnicBackImage: true },
    });
    if (!storedImages.cnicFrontImage || !storedImages.cnicBackImage) {
      throw new ApiError(500, "Your identity documents could not be verified.");
    }

    await createSession(user.id);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
