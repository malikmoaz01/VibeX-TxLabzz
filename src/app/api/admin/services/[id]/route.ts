import { ApiError, apiAdmin } from "@/lib/auth";
import { apiError, isPrismaError } from "@/lib/api";
import { db } from "@/lib/db";
import { serviceUpdateSchema, validationError } from "@/lib/validation";

export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/services/[id]">) {
  try {
    await apiAdmin();
    const { id } = await ctx.params;
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ApiError(400, "Request body must be valid JSON.");
    }
    const result = serviceUpdateSchema.safeParse(body);
    if (!result.success) return Response.json(validationError(result.error), { status: 400 });

    try {
      const service = await db.service.update({
        where: { id },
        data: result.data,
        include: { _count: { select: { assignments: { where: { enabled: true } } } } },
      });
      const { _count, ...details } = service;
      return Response.json({ service: { ...details, enabledUserCount: _count.assignments } });
    } catch (error) {
      if (isPrismaError(error, "P2025")) throw new ApiError(404, "Service not found.");
      throw error;
    }
  } catch (error) {
    return apiError(error);
  }
}

export async function GET(_request: Request, ctx: RouteContext<"/api/admin/services/[id]">) {
  try {
    await apiAdmin();
    const { id } = await ctx.params;
    const service = await db.service.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        imageUrl: true,
        createdAt: true,
        updatedAt: true,
        assignments: {
          where: { enabled: true },
          select: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
        },
      },
    });
    if (!service) throw new ApiError(404, "Service not found.");
    const { assignments, ...details } = service;
    return Response.json({
      service: { ...details, assignedUsers: assignments.map(({ user }) => user) },
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/admin/services/[id]">) {
  try {
    await apiAdmin();
    const { id } = await ctx.params;
    try {
      await db.service.delete({ where: { id } });
      return new Response(null, { status: 204 });
    } catch (error) {
      if (isPrismaError(error, "P2025")) throw new ApiError(404, "Service not found.");
      throw error;
    }
  } catch (error) {
    return apiError(error);
  }
}
