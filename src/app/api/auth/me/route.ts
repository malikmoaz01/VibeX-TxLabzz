import { apiError } from "@/lib/api";
import { apiUser } from "@/lib/auth";

export async function GET() {
  try {
    return Response.json({ user: await apiUser() });
  } catch (error) {
    return apiError(error);
  }
}
