import { apiAdmin } from "@/lib/auth";
import { apiError } from "@/lib/api";
import { db, getAllServices } from "@/lib/db";
import { ApiError } from "@/lib/auth";
import { serviceSchema, validationError } from "@/lib/validation";

export async function GET() {
  try {
    await apiAdmin();
    const services = await getAllServices();
    return Response.json({ services });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await apiAdmin();
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ApiError(400, "Request body must be valid JSON.");
    }
    const result = serviceSchema.safeParse(body);
    if (!result.success) return Response.json(validationError(result.error), { status: 400 });
    const service = await db.service.create({ data: result.data });
    return Response.json({ service: { ...service, enabledUserCount: 0 } }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
