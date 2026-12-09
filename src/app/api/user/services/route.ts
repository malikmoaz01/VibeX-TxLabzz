import { NextResponse } from "next/server";
import { apiUser } from "@/lib/auth";
import { apiError } from "@/lib/api";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const user = await apiUser();
    const assignments = await db.userService.findMany({
      where: { userId: user.id, enabled: true },
      orderBy: { service: { createdAt: "desc" } },
      select: { service: { select: { id: true, name: true, imageUrl: true, createdAt: true } } },
    });
    return NextResponse.json({ services: assignments.map((assignment) => assignment.service) });
  } catch (error) {
    return apiError(error);
  }
}
