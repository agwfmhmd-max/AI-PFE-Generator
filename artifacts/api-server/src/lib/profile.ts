import { db, profilesTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export async function getOrCreateProfile(userId: string) {
  const [existing] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.userId, userId));
  if (existing) {
    const [user] = await db
      .select({ email: usersTable.email })
      .from(usersTable)
      .where(eq(usersTable.id, userId));
    if (
      user?.email &&
      ADMIN_EMAILS.includes(user.email.toLowerCase()) &&
      !existing.isAdmin
    ) {
      const [updated] = await db
        .update(profilesTable)
        .set({ isAdmin: true })
        .where(eq(profilesTable.userId, userId))
        .returning();
      return updated;
    }
    return existing;
  }
  const [user] = await db
    .select({ email: usersTable.email, firstName: usersTable.firstName, lastName: usersTable.lastName })
    .from(usersTable)
    .where(eq(usersTable.id, userId));
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const isAdmin =
    !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  const [created] = await db
    .insert(profilesTable)
    .values({
      userId,
      fullName,
      registrationNumber: "",
      whatsappNumber: "",
      isAdmin,
    })
    .returning();
  return created;
}

export function isProfileComplete(p: {
  fullName: string;
  registrationNumber: string;
  whatsappNumber: string;
}) {
  return (
    p.fullName.trim().length >= 2 &&
    p.registrationNumber.trim().length >= 1 &&
    p.whatsappNumber.trim().length >= 6
  );
}
