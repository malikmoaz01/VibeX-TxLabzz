import "dotenv/config";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const scryptAsync = promisify(scrypt);
const connectionString = process.env.DATABASE_URL;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const fullName = process.env.ADMIN_FULL_NAME?.trim() || "Vibex Administrator";

if (!connectionString || !email || !password || password.length < 8) {
  throw new Error("Set DATABASE_URL, ADMIN_EMAIL and a password of at least 8 characters in ADMIN_PASSWORD.");
}

const salt = randomBytes(16).toString("hex");
const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
const passwordHash = `scrypt$${salt}$${derivedKey.toString("hex")}`;
const [firstName, ...lastNameParts] = fullName.split(/\s+/);
const lastName = lastNameParts.join(" ") || "Administrator";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { role: "ADMIN", passwordHash },
    });
    console.log(`Updated administrator account: ${email}`);
  } else {
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: "ADMIN",
        firstName,
        lastName,
        mobileNumber: "0000000000",
        cnic: "0000000000000",
      },
    });
    console.log(`Created administrator account: ${email}`);
  }
} finally {
  await prisma.$disconnect();
}
