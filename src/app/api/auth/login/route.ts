import { ApiError, createSession } from "@/lib/auth";
import { apiError } from "@/lib/api";
import { findUserForLogin } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { loginSchema, validationError } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ApiError(400, "Request body must be valid JSON.");
    }

    const result = loginSchema.safeParse(body);
    if (!result.success) return Response.json(validationError(result.error), { status: 400 });

    const user = await findUserForLogin(result.data.email);

    if (!user || !(await verifyPassword(result.data.password, user.passwordHash))) {
      throw new ApiError(401, "Email or password is incorrect.");
    }

    await createSession(user.id, result.data.rememberMe);
    return Response.json({ ok: true, role: user.role });
  } catch (error) {
    return apiError(error);
  }
}
