import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

const SESSION_COOKIE = "vibex_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7;
const SESSION_REMEMBERED_DURATION_MS = SESSION_DURATION_MS * 4;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string, rememberMe = false) {
  const token = randomBytes(32).toString("base64url");
  const duration = rememberMe ? SESSION_REMEMBERED_DURATION_MS : SESSION_DURATION_MS;
  const expiresAt = new Date(Date.now() + duration);

  await db.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(rememberMe ? { expires: expiresAt } : {}),
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }

  cookieStore.delete(SESSION_COOKIE);
}

export async function findUserForLogin(email: string) {
  return db.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, role: true },
  });
}

export type AuthUser = {
  id: string;
  email: string;
  role: "ADMIN" | "USER";
  firstName: string;
  lastName: string;
  mobileNumber: string;
  cnic: string;
  cnicFrontImage: string | null;
  cnicBackImage: string | null;
  preferredStartDate: Date | null;
  preferredEndDate: Date | null;
  membershipTerm: string | null;
  accessRequested: string | null;
  standardHours: string | null;
  startTime: string | null;
  endTime: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      expiresAt: true,
      user: {
        select: {
          id: true,
          email: true,
          role: true,
          firstName: true,
          lastName: true,
          mobileNumber: true,
          cnic: true,
          cnicFrontImage: true,
          cnicBackImage: true,
          preferredStartDate: true,
          preferredEndDate: true,
          membershipTerm: true,
          accessRequested: true,
          standardHours: true,
          startTime: true,
          endTime: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });

  if (!session || session.expiresAt <= new Date()) return null;
  return session.user;
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/portal");
  return user;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function apiUser() {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Authentication required.");
  return user;
}

export async function apiAdmin() {
  const user = await apiUser();
  if (user.role !== "ADMIN") throw new ApiError(403, "Administrator access required.");
  return user;
}
