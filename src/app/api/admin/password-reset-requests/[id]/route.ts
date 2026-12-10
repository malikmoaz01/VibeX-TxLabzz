import { ApiError, requireAdmin } from "@/lib/auth";
import { apiError, parseJson } from "@/lib/api";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { z } from "zod";
import { adminPasswordResetSchema } from "@/lib/validation";

const actionSchema = z.object({
  action: z.enum(["COMPLETE", "DISMISS"]),
  password: adminPasswordResetSchema.shape.password.optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const result = actionSchema.safeParse(await parseJson(request));
    if (!result.success) throw new ApiError(400, "Choose a valid review action.");
    if (result.data.action === "COMPLETE" && !result.data.password) {
      throw new ApiError(400, "Enter a new password before completing this request.");
    }
    const { id } = await params;

    const resetRequest = await db.passwordResetRequest.findUnique({
      where: { id },
      select: { userId: true, status: true },
    });
    if (!resetRequest) throw new ApiError(404, "Password reset request not found.");
    if (resetRequest.status !== "PENDING") {
      throw new ApiError(409, "This password reset request has already been reviewed.");
    }

    const updated = await db.$transaction(async (tx) => {
      if (result.data.action === "COMPLETE" && result.data.password) {
        await tx.user.update({
          where: { id: resetRequest.userId },
          data: { passwordHash: await hashPassword(result.data.password) },
        });
        await tx.session.deleteMany({ where: { userId: resetRequest.userId } });
        await tx.passwordResetRequest.updateMany({
          where: { userId: resetRequest.userId, status: "PENDING", id: { not: id } },
          data: { status: "COMPLETED", reviewedAt: new Date() },
        });
      }
      return tx.passwordResetRequest.update({
        where: { id },
        data: {
          status: result.data.action === "COMPLETE" ? "COMPLETED" : "DISMISSED",
          reviewedAt: new Date(),
        },
        select: { id: true, status: true, reviewedAt: true },
      });
    });
    return Response.json({ request: updated });
  } catch (error) {
    return apiError(error);
  }
}
