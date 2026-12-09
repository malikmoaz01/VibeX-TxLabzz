import { apiError } from "@/lib/api";
import { apiUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const user = await apiUser();
    const services = await db.service.findMany({
      where: { assignments: { some: { userId: user.id, enabled: true } } },
      select: { id: true, name: true, imageUrl: true, updatedAt: true },
      orderBy: { name: "asc" },
    });

    return Response.json({ services });
  } catch (error) {
    return apiError(error);
  }
}
