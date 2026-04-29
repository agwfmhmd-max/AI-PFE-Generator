import bcrypt from "bcryptjs";
import { db, adminUsersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

const SALT_ROUNDS = 10;

export async function findAdminByEmail(email: string) {
  const [admin] = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.email, email.toLowerCase()));
  return admin || null;
}

export async function findAdminById(id: number) {
  const [admin] = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.id, id));
  return admin || null;
}

export async function verifyAdminPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export async function createAdmin(email: string, password: string, fullName: string) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const [created] = await db
    .insert(adminUsersTable)
    .values({
      email: email.toLowerCase(),
      passwordHash,
      fullName,
    })
    .returning();
  return created;
}

export async function bootstrapAdminFromEnv() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL;
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  const fullName = process.env.ADMIN_BOOTSTRAP_NAME || "Administrateur";
  if (!email || !password) {
    logger.warn(
      "ADMIN_BOOTSTRAP_EMAIL/PASSWORD not set — no admin will be created automatically. Set them and restart to bootstrap an admin.",
    );
    return;
  }
  const existing = await findAdminByEmail(email);
  if (existing) {
    logger.info({ email }, "Admin already exists, skipping bootstrap");
    return;
  }
  await createAdmin(email, password, fullName);
  logger.info({ email }, "Bootstrapped initial admin from env vars");
}
