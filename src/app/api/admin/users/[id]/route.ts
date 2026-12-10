import { ApiError, apiAdmin } from "@/lib/auth";
import { apiError, isPrismaError } from "@/lib/api";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { userAdminUpdateSchema, validationError } from "@/lib/validation";

const updatedUserSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  mobileNumber: true,
  cnic: true,
  cnicFrontImage: true,
  cnicBackImage: true,
  role: true,
  preferredStartDate: true,
  preferredEndDate: true,
  membershipTerm: true,
  accessRequested: true,
  standardHours: true,
  startTime: true,
  endTime: true,
  createdAt: true,
  updatedAt: true,
  serviceAssignments: {
    select: {
      serviceId: true,
      enabled: true,
      service: { select: { id: true, name: true, imageUrl: true } },
    },
  },
} as const;

export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  try {
    await apiAdmin();
    const { id } = await ctx.params;
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ApiError(400, "Request body must be valid JSON.");
    }

    const result = userAdminUpdateSchema.safeParse(body);
    if (!result.success) return Response.json(validationError(result.error), { status: 400 });
    if (result.data.password !== undefined && result.data.password.length < 8) {
      return Response.json({ status: "error", errors: { password: ["Use at least 8 characters."] } }, { status: 400 });
    }

    const { password, preferredStartDate, preferredEndDate, ...data } = result.data;
    const update = {
      ...data,
      ...(preferredStartDate !== undefined
        ? { preferredStartDate: preferredStartDate ? new Date(`${preferredStartDate}T00:00:00Z`) : null }
        : {}),
      ...(preferredEndDate !== undefined
        ? { preferredEndDate: preferredEndDate ? new Date(`${preferredEndDate}T00:00:00Z`) : null }
        : {}),
      ...(password ? { passwordHash: await hashPassword(password) } : {}),
    };

    try {
      const user = await db.user.update({
        where: { id },
        data: update,
        select: updatedUserSelect,
      });
      if (password) {
        await Promise.all([
          db.session.deleteMany({ where: { userId: id } }),
          db.passwordResetRequest.updateMany({
            where: { userId: id, status: "PENDING" },
            data: { status: "COMPLETED", reviewedAt: new Date() },
          }),
        ]);
      }
      return Response.json({ user });
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        return Response.json({ status: "error", message: "A user with that email or CNIC already exists." }, { status: 409 });
      }
      if (isPrismaError(error, "P2025")) throw new ApiError(404, "User not found.");
      throw error;
    }
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  try {
    const admin = await apiAdmin();
    const { id } = await ctx.params;
    if (admin.id === id) throw new ApiError(400, "You cannot delete your own account.");
    try {
      await db.user.delete({ where: { id } });
      return new Response(null, { status: 204 });
    } catch (error) {
      if (isPrismaError(error, "P2025")) throw new ApiError(404, "User not found.");
      throw error;
    }
  } catch (error) {
    return apiError(error);
  }
}
