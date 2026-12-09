import { ApiError, apiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/api";
import { db } from "@/lib/db";
import { serviceAssignmentSchema, validationError } from "@/lib/validation";

export async function GET(_request: Request, ctx: RouteContext<"/api/admin/users/[id]/services">) {
  try {
    await apiAdmin();
    const { id } = await ctx.params;
    const user = await db.user.findUnique({ where: { id }, select: { id: true, role: true } });
    if (!user) throw new ApiError(404, "User not found.");
    const userServices = await db.userService.findMany({
      where: { userId: id },
      select: {
        serviceId: true,
        enabled: true,
        service: { select: { id: true, name: true, imageUrl: true } },
      },
    });
    return Response.json({ userServices });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: Request, ctx: RouteContext<"/api/admin/users/[id]/services">) {
  try {
    await apiAdmin();
    const { id } = await ctx.params;
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ApiError(400, "Request body must be valid JSON.");
    }

    const result = serviceAssignmentSchema.safeParse(body);
    if (!result.success) return Response.json(validationError(result.error), { status: 400 });

    const requestedIds = [...new Set("toggle" in result.data ? [result.data.toggle.serviceId] : result.data.serviceIds)];
    const [user, services] = await Promise.all([
      db.user.findUnique({ where: { id }, select: { id: true, role: true } }),
      db.service.findMany({ where: { id: { in: requestedIds } }, select: { id: true } }),
    ]);
    if (!user) throw new ApiError(404, "User not found.");
    if (user.role === "ADMIN") {
      throw new ApiError(400, "Administrators do not have member service assignments.");
    }
    const toggle = "toggle" in result.data ? result.data.toggle : null;
    if (services.length !== requestedIds.length) throw new ApiError(400, "One or more services do not exist.");
    if (toggle) {
      await db.userService.upsert({
        where: { userId_serviceId: { userId: id, serviceId: toggle.serviceId } },
        create: { userId: id, serviceId: toggle.serviceId, enabled: toggle.enabled },
        update: { enabled: toggle.enabled },
      });
    } else {
      await db.$transaction(async (tx) => {
        await tx.userService.deleteMany({ where: { userId: id, serviceId: { notIn: requestedIds } } });
        for (const serviceId of requestedIds) {
          await tx.userService.upsert({
            where: { userId_serviceId: { userId: id, serviceId } },
            create: { userId: id, serviceId, enabled: true },
            update: { enabled: true },
          });
        }
      });
    }

    const userServices = await db.userService.findMany({
      where: { userId: id },
      select: {
        serviceId: true,
        enabled: true,
        service: { select: { id: true, name: true, imageUrl: true } },
      },
    });
    return Response.json({ userServices });
  } catch (error) {
    return apiError(error);
  }
}
