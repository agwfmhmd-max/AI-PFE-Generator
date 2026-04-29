import { Router, type IRouter, type Request, type Response } from "express";
import { db, paymentRequestsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreatePaymentRequestBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { getOrCreateProfile, isProfileComplete } from "../lib/profile";
import { createNotification } from "../lib/notifications";

const router: IRouter = Router();

const PFE_PRICE_MRO = 10000;

router.post(
  "/payment-requests",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const parsed = CreatePaymentRequestBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error:
          "Veuillez répondre à toutes les questions du sondage avant de soumettre.",
      });
      return;
    }
    const profile = await getOrCreateProfile(req.user.id);
    if (!isProfileComplete(profile)) {
      res
        .status(400)
        .json({ error: "Veuillez compléter votre profil avant de payer" });
      return;
    }
    const [pr] = await db
      .insert(paymentRequestsTable)
      .values({
        userId: req.user.id,
        specialty: parsed.data.specialty,
        ideaDescription: parsed.data.ideaDescription || "",
        amount: PFE_PRICE_MRO,
        paymentMethod: parsed.data.paymentMethod,
        proofPath: parsed.data.proofPath,
        institutionName: parsed.data.institutionName,
        academicYear: parsed.data.academicYear,
        supervisorName: parsed.data.supervisorName,
        targetAudience: parsed.data.targetAudience,
        objectives: parsed.data.objectives,
        preferredTechnologies: parsed.data.preferredTechnologies || "",
        durationMonths: parsed.data.durationMonths,
      })
      .returning();
    await createNotification(
      req.user.id,
      "payment_submitted",
      "Demande de paiement reçue",
      "Votre preuve de paiement a été reçue. Un administrateur va la vérifier dans les plus brefs délais.",
    );
    res.status(201).json(pr);
  },
);

router.get(
  "/me/payment-requests",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const list = await db
      .select()
      .from(paymentRequestsTable)
      .where(eq(paymentRequestsTable.userId, req.user.id))
      .orderBy(desc(paymentRequestsTable.createdAt));
    res.json(list);
  },
);

export default router;
