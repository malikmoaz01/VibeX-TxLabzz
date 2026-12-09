import { ApiError, apiAdmin } from "@/lib/auth";
import { apiError, isPrismaError } from "@/lib/api";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { userAdminSchema, validationError } from "@/lib/validation";

const adminUserSelect = {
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

export async function GET() {
  try {
    await apiAdmin();
    const users = await db.user.findMany({
      select: adminUserSelect,
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    });
    return Response.json({ users });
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

    const result = userAdminSchema.safeParse(body);
    if (!result.success) return Response.json(validationError(result.error), { status: 400 });
    if (!result.data.password || result.data.password.length < 8) {
      return Response.json({ status: "error", errors: { password: ["Use at least 8 characters."] } }, { status: 400 });
    }

    const { password, preferredStartDate, preferredEndDate, ...data } = result.data;
    try {
      const user = await db.user.create({
        data: {
          ...data,
          preferredStartDate: preferredStartDate ? new Date(`${preferredStartDate}T00:00:00Z`) : null,
          preferredEndDate: preferredEndDate ? new Date(`${preferredEndDate}T00:00:00Z`) : null,
          passwordHash: await hashPassword(password),
        },
        select: adminUserSelect,
      });
      return Response.json({ user }, { status: 201 });
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        return Response.json({ status: "error", message: "A user with that email or CNIC already exists." }, { status: 409 });
      }
      throw error;
    }
  } catch (error) {
    return apiError(error);
  }
}
