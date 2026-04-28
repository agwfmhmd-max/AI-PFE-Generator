import { Router, type IRouter, type Request, type Response } from "express";
import { db, profilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateMyProfileBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { getOrCreateProfile, isProfileComplete } from "../lib/profile";

const router: IRouter = Router();

router.get("/me", requireAuth, async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: "Non authentifié" });
    return;
  }
  const profile = await getOrCreateProfile(req.user.id);
  res.json({
    user: req.user,
    profile,
    profileComplete: isProfileComplete(profile),
  });
});

router.put("/me/profile", requireAuth, async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: "Non authentifié" });
    return;
  }
  const parsed = UpdateMyProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: "Champs requis: nom complet, matricule, WhatsApp" });
    return;
  }
  await getOrCreateProfile(req.user.id);
  const [updated] = await db
    .update(profilesTable)
    .set({
      fullName: parsed.data.fullName,
      registrationNumber: parsed.data.registrationNumber,
      whatsappNumber: parsed.data.whatsappNumber,
    })
    .where(eq(profilesTable.userId, req.user.id))
    .returning();
  res.json(updated);
});

export default router;
