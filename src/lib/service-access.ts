import { ApiError } from "@/lib/auth";
import { db } from "@/lib/db";

export async function getEnabledServiceForUser(userId: string, serviceId: string) {
  const assignment = await db.userService.findUnique({
    where: { userId_serviceId: { userId, serviceId } },
    select: {
      enabled: true,
      service: { select: { id: true, name: true, imageUrl: true, createdAt: true } },
    },
  });

  if (!assignment?.enabled) {
    throw new ApiError(403, "You do not have access to this service.");
  }
  return assignment.service;
}
