import { Router, type IRouter, type Request, type Response } from "express";
import { db, notificationsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get(
  "/notifications/me",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const list = await db
      .select()
      .from(notificationsTable)
      .where(eq(notificationsTable.userId, req.user.id))
      .orderBy(desc(notificationsTable.createdAt))
      .limit(50);
    res.json(list);
  },
);

router.post(
  "/notifications/:id/read",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const id = Number(req.params.id);
    const [n] = await db
      .update(notificationsTable)
      .set({ read: true })
      .where(
        and(
          eq(notificationsTable.id, id),
          eq(notificationsTable.userId, req.user.id),
        ),
      )
      .returning();
    if (!n) {
      res.status(404).json({ error: "Notification introuvable" });
      return;
    }
    res.json(n);
  },
);

router.post(
  "/notifications/me/read-all",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    await db
      .update(notificationsTable)
      .set({ read: true })
      .where(eq(notificationsTable.userId, req.user.id));
    res.json({ success: true as const });
  },
);

export default router;
