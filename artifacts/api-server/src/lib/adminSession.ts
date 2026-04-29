import crypto from "crypto";
import { type Request, type Response } from "express";
import { db, sessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const ADMIN_COOKIE = "admin_sid";
const ADMIN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface AdminSessionData {
  adminId: number;
}

function isAdminSession(s: unknown): s is AdminSessionData {
  return !!s && typeof (s as AdminSessionData).adminId === "number";
}

export async function createAdminSession(
  res: Response,
  adminId: number,
): Promise<string> {
  const sid = crypto.randomBytes(32).toString("hex");
  await db.insert(sessionsTable).values({
    sid,
    sess: { adminId } as unknown as Record<string, unknown>,
    expire: new Date(Date.now() + ADMIN_TTL_MS),
  });
  res.cookie(ADMIN_COOKIE, sid, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: ADMIN_TTL_MS,
    path: "/",
  });
  return sid;
}

export async function getAdminSession(
  req: Request,
): Promise<AdminSessionData | null> {
  const sid = req.cookies?.[ADMIN_COOKIE];
  if (!sid) return null;
  const [row] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.sid, sid));
  if (!row || row.expire < new Date()) {
    if (row) await db.delete(sessionsTable).where(eq(sessionsTable.sid, sid));
    return null;
  }
  return isAdminSession(row.sess) ? row.sess : null;
}

export async function clearAdminSession(
  req: Request,
  res: Response,
): Promise<void> {
  const sid = req.cookies?.[ADMIN_COOKIE];
  if (sid) {
    await db.delete(sessionsTable).where(eq(sessionsTable.sid, sid));
  }
  res.clearCookie(ADMIN_COOKIE, { path: "/" });
}
