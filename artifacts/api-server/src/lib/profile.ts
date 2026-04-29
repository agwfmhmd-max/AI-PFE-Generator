import { db, profilesTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function getOrCreateProfile(userId: string) {
  const [existing] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.userId, userId));
  if (existing) {
    return existing;
  }
  const [user] = await db
    .select({
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
    })
    .from(usersTable)
    .where(eq(usersTable.id, userId));
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const [created] = await db
    .insert(profilesTable)
    .values({
      userId,
      fullName,
      registrationNumber: "",
      whatsappNumber: "",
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
