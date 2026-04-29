import { Router, type IRouter, type Request, type Response } from "express";
import {
  db,
  paymentRequestsTable,
  profilesTable,
  projectsTable,
} from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { GenerateProjectBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";
import { generateProjectContent } from "../lib/projectGenerator";
import { buildProjectPdf, specialtyLabel } from "../lib/pdfExport";
import { buildProjectPptx } from "../lib/pptxExport";
import { createNotification } from "../lib/notifications";
import { getOrCreateProfile } from "../lib/profile";

const router: IRouter = Router();

router.post("/projects", requireAuth, async (req: Request, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: "Non authentifié" });
    return;
  }
  const parsed = GenerateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Identifiant de paiement requis" });
    return;
  }
  const [pr] = await db
    .select()
    .from(paymentRequestsTable)
    .where(
      and(
        eq(paymentRequestsTable.id, parsed.data.paymentRequestId),
        eq(paymentRequestsTable.userId, req.user.id),
      ),
    );
  if (!pr) {
    res.status(404).json({ error: "Demande de paiement introuvable" });
    return;
  }
  if (pr.status !== "approved") {
    res
      .status(400)
      .json({ error: "Ce paiement n'a pas encore été validé" });
    return;
  }
  if (pr.consumed >= 1) {
    res.status(400).json({
      error:
        "Ce paiement a déjà été utilisé pour générer un PFE. Vous pouvez le régénérer depuis l'historique.",
    });
    return;
  }

  let generated;
  try {
    generated = await generateProjectContent({
      specialty: pr.specialty,
      ideaDescription: pr.ideaDescription,
      institutionName: pr.institutionName,
      academicYear: pr.academicYear,
      supervisorName: pr.supervisorName,
      targetAudience: pr.targetAudience,
      objectives: pr.objectives,
      preferredTechnologies: pr.preferredTechnologies,
      durationMonths: pr.durationMonths,
    });
  } catch (err) {
    req.log.error({ err }, "AI generation failed");
    res
      .status(500)
      .json({ error: "Échec de la génération AI. Veuillez réessayer." });
    return;
  }

  const [project] = await db
    .insert(projectsTable)
    .values({
      userId: req.user.id,
      paymentRequestId: pr.id,
      specialty: pr.specialty,
      ideaDescription: pr.ideaDescription,
      title: generated.title,
      problematique: generated.problematique,
      plan: generated.plan,
      introduction: generated.introduction,
      conclusion: generated.conclusion,
      chapters: generated.chapters,
      implementationDetails: generated.implementationDetails,
      slides: generated.slides,
    })
    .returning();

  await db
    .update(paymentRequestsTable)
    .set({ consumed: 1 })
    .where(eq(paymentRequestsTable.id, pr.id));

  await createNotification(
    req.user.id,
    "project_generated",
    "PFE généré avec succès",
    `Votre PFE "${project.title}" est prêt à être téléchargé.`,
  );

  res.status(201).json(project);
});

router.get(
  "/me/projects",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const rows = await db
      .select({
        id: projectsTable.id,
        specialty: projectsTable.specialty,
        title: projectsTable.title,
        createdAt: projectsTable.createdAt,
      })
      .from(projectsTable)
      .where(eq(projectsTable.userId, req.user.id))
      .orderBy(desc(projectsTable.createdAt));
    res.json(rows);
  },
);

router.get(
  "/projects/:id",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const id = Number(req.params.id);
    const [project] = await db
      .select()
      .from(projectsTable)
      .where(
        and(eq(projectsTable.id, id), eq(projectsTable.userId, req.user.id)),
      );
    if (!project) {
      res.status(404).json({ error: "PFE introuvable" });
      return;
    }
    res.json(project);
  },
);

router.post(
  "/projects/:id/regenerate",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const id = Number(req.params.id);
    const [existing] = await db
      .select()
      .from(projectsTable)
      .where(
        and(eq(projectsTable.id, id), eq(projectsTable.userId, req.user.id)),
      );
    if (!existing) {
      res.status(404).json({ error: "PFE introuvable" });
      return;
    }
    const [pr] = await db
      .select()
      .from(paymentRequestsTable)
      .where(eq(paymentRequestsTable.id, existing.paymentRequestId));
    let generated;
    try {
      generated = await generateProjectContent({
        specialty: existing.specialty,
        ideaDescription: existing.ideaDescription,
        institutionName: pr?.institutionName ?? "",
        academicYear: pr?.academicYear ?? "",
        supervisorName: pr?.supervisorName ?? "",
        targetAudience: pr?.targetAudience ?? "",
        objectives: pr?.objectives ?? "",
        preferredTechnologies: pr?.preferredTechnologies ?? "",
        durationMonths: pr?.durationMonths ?? 3,
      });
    } catch (err) {
      req.log.error({ err }, "AI regeneration failed");
      res
        .status(500)
        .json({ error: "Échec de la régénération AI. Veuillez réessayer." });
      return;
    }
    const [updated] = await db
      .update(projectsTable)
      .set({
        title: generated.title,
        problematique: generated.problematique,
        plan: generated.plan,
        introduction: generated.introduction,
        conclusion: generated.conclusion,
        chapters: generated.chapters,
        implementationDetails: generated.implementationDetails,
        slides: generated.slides,
      })
      .where(eq(projectsTable.id, id))
      .returning();
    await createNotification(
      req.user.id,
      "project_regenerated",
      "PFE régénéré",
      `Votre PFE a été régénéré avec un nouveau contenu.`,
    );
    res.json(updated);
  },
);

router.get(
  "/projects/:id/download.pdf",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const id = Number(req.params.id);
    const [project] = await db
      .select()
      .from(projectsTable)
      .where(
        and(eq(projectsTable.id, id), eq(projectsTable.userId, req.user.id)),
      );
    if (!project) {
      res.status(404).json({ error: "PFE introuvable" });
      return;
    }
    const profile = await getOrCreateProfile(req.user.id);
    try {
      const pdf = await buildProjectPdf(project, {
        fullName: profile.fullName || "Étudiant",
        registrationNumber: profile.registrationNumber || "—",
        whatsappNumber: profile.whatsappNumber || "—",
        specialtyLabel: specialtyLabel(project.specialty),
      });
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="PFE-${project.id}.pdf"`,
      );
      res.send(pdf);
    } catch (err) {
      req.log.error({ err }, "PDF export failed");
      res.status(500).json({ error: "Échec de la génération du PDF" });
    }
  },
);

router.get(
  "/projects/:id/download.pptx",
  requireAuth,
  async (req: Request, res: Response) => {
    if (!req.user) {
      res.status(401).json({ error: "Non authentifié" });
      return;
    }
    const id = Number(req.params.id);
    const [project] = await db
      .select()
      .from(projectsTable)
      .where(
        and(eq(projectsTable.id, id), eq(projectsTable.userId, req.user.id)),
      );
    if (!project) {
      res.status(404).json({ error: "PFE introuvable" });
      return;
    }
    const profile = await getOrCreateProfile(req.user.id);
    try {
      const pptx = await buildProjectPptx(project, {
        fullName: profile.fullName || "Étudiant",
        whatsappNumber: profile.whatsappNumber || "",
        specialtyLabel: specialtyLabel(project.specialty),
      });
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="PFE-${project.id}.pptx"`,
      );
      res.send(pptx);
    } catch (err) {
      req.log.error({ err }, "PPTX export failed");
      res.status(500).json({ error: "Échec de la génération du PPTX" });
    }
  },
);

export default router;
