import { apiUser } from "@/lib/auth";
import { apiError } from "@/lib/api";
import { getEnabledServiceForUser } from "@/lib/service-access";

export async function GET(_request: Request, ctx: RouteContext<"/api/user/services/[id]">) {
  try {
    const user = await apiUser();
    const { id } = await ctx.params;
    return Response.json({ service: await getEnabledServiceForUser(user.id, id) });
  } catch (error) {
    return apiError(error);
  }
}
