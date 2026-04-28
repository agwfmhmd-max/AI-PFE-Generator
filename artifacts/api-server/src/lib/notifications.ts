import { db, notificationsTable } from "@workspace/db";

export async function createNotification(
  userId: string,
  type: string,
  title: string,
  message: string,
) {
  const [n] = await db
    .insert(notificationsTable)
    .values({ userId, type, title, message })
    .returning();
  return n;
}
