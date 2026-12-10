import { db } from "@/lib/db";
import { apiError } from "@/lib/api";
import { parseJson } from "@/lib/api";
import { passwordResetRequestSchema, validationError } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const result = passwordResetRequestSchema.safeParse(await parseJson(request));
    if (!result.success) return Response.json(validationError(result.error), { status: 400 });

    const user = await db.user.findUnique({
      where: { email: result.data.email },
      select: { id: true },
    });

    if (user) {
      await db.$transaction(async (tx) => {
        const pending = await tx.passwordResetRequest.findFirst({
          where: { userId: user.id, status: "PENDING" },
          select: { id: true },
        });
        if (!pending) {
          await tx.passwordResetRequest.create({
            data: { userId: user.id },
          });
        }
      });
    }

    return Response.json({
      ok: true,
      message:
        "Your request has been received. An administrator will review it and help you restore access.",
    });
  } catch (error) {
    return apiError(error);
  }
}
