import { Router, type IRouter, type Request, type Response } from "express";
import {
  db,
  adminUsersTable,
  paymentRequestsTable,
  profilesTable,
  projectsTable,
  usersTable,
} from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  AdminApprovePaymentRequestBody,
  AdminRejectPaymentRequestBody,
  AdminLoginBody,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/requireAuth";
import { createNotification } from "../lib/notifications";
import { findAdminByEmail, verifyAdminPassword } from "../lib/adminAuth";
import {
  createAdminSession,
  clearAdminSession,
} from "../lib/adminSession";

const router: IRouter = Router();

router.post("/admin/login", async (req: Request, res: Response) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(401).json({ error: "Identifiants invalides" });
    return;
  }
  const admin = await findAdminByEmail(parsed.data.email);
  if (!admin) {
    res.status(401).json({ error: "Identifiants invalides" });
    return;
  }
  const ok = await verifyAdminPassword(parsed.data.password, admin.passwordHash);
  if (!ok) {
    res.status(401).json({ error: "Identifiants invalides" });
    return;
  }
  await db
    .update(adminUsersTable)
    .set({ lastLoginAt: new Date() })
    .where(eq(adminUsersTable.id, admin.id));
  await createAdminSession(res, admin.id);
  res.json({ id: admin.id, email: admin.email, fullName: admin.fullName });
});

router.post("/admin/logout", async (req: Request, res: Response) => {
  await clearAdminSession(req, res);
  res.json({ ok: true });
});

router.get("/admin/me", requireAdmin, async (req: Request, res: Response) => {
  const admin = req.admin!;
  res.json({ id: admin.id, email: admin.email, fullName: admin.fullName });
});

router.get(
  "/admin/payment-requests",
  requireAdmin,
  async (req: Request, res: Response) => {
    const status = req.query.status as string | undefined;
    const baseQuery = db
      .select({
        id: paymentRequestsTable.id,
        userId: paymentRequestsTable.userId,
        specialty: paymentRequestsTable.specialty,
        ideaDescription: paymentRequestsTable.ideaDescription,
        amount: paymentRequestsTable.amount,
        paymentMethod: paymentRequestsTable.paymentMethod,
        proofPath: paymentRequestsTable.proofPath,
        status: paymentRequestsTable.status,
        adminNotes: paymentRequestsTable.adminNotes,
        consumed: paymentRequestsTable.consumed,
        institutionName: paymentRequestsTable.institutionName,
        academicYear: paymentRequestsTable.academicYear,
        supervisorName: paymentRequestsTable.supervisorName,
        targetAudience: paymentRequestsTable.targetAudience,
        objectives: paymentRequestsTable.objectives,
        preferredTechnologies: paymentRequestsTable.preferredTechnologies,
        durationMonths: paymentRequestsTable.durationMonths,
        createdAt: paymentRequestsTable.createdAt,
        reviewedAt: paymentRequestsTable.reviewedAt,
        userEmail: usersTable.email,
        userFirstName: usersTable.firstName,
        userLastName: usersTable.lastName,
        userFullName: profilesTable.fullName,
        userRegNum: profilesTable.registrationNumber,
        userWhatsapp: profilesTable.whatsappNumber,
      })
      .from(paymentRequestsTable)
      .leftJoin(usersTable, eq(usersTable.id, paymentRequestsTable.userId))
      .leftJoin(profilesTable, eq(profilesTable.userId, paymentRequestsTable.userId))
      .orderBy(desc(paymentRequestsTable.createdAt));

    const rows = status
      ? await baseQuery.where(eq(paymentRequestsTable.status, status))
      : await baseQuery;

    const result = rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      specialty: r.specialty,
      ideaDescription: r.ideaDescription,
      amount: r.amount,
      paymentMethod: r.paymentMethod,
      proofPath: r.proofPath,
      status: r.status,
      adminNotes: r.adminNotes,
      consumed: r.consumed,
      institutionName: r.institutionName,
      academicYear: r.academicYear,
      supervisorName: r.supervisorName,
      targetAudience: r.targetAudience,
      objectives: r.objectives,
      preferredTechnologies: r.preferredTechnologies,
      durationMonths: r.durationMonths,
      createdAt: r.createdAt,
      reviewedAt: r.reviewedAt,
      user: {
        id: r.userId,
        fullName:
          r.userFullName ||
          [r.userFirstName, r.userLastName].filter(Boolean).join(" ") ||
          "Étudiant",
        email: r.userEmail,
        registrationNumber: r.userRegNum || "",
        whatsappNumber: r.userWhatsapp || "",
      },
    }));
    res.json(result);
  },
);

router.post(
  "/admin/payment-requests/:id/approve",
  requireAdmin,
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Identifiant invalide" });
      return;
    }
    const parsed = AdminApprovePaymentRequestBody.safeParse(req.body || {});
    const notes = parsed.success ? parsed.data.notes ?? "" : "";
    const [pr] = await db
      .update(paymentRequestsTable)
      .set({
        status: "approved",
        adminNotes: notes,
        reviewedAt: new Date(),
      })
      .where(eq(paymentRequestsTable.id, id))
      .returning();
    if (!pr) {
      res.status(404).json({ error: "Demande introuvable" });
      return;
    }
    await createNotification(
      pr.userId,
      "payment_approved",
      "Paiement validé",
      "Votre paiement a été validé. Vous pouvez maintenant générer votre PFE.",
    );
    res.json(pr);
  },
);

router.post(
  "/admin/payment-requests/:id/reject",
  requireAdmin,
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Identifiant invalide" });
      return;
    }
    const parsed = AdminRejectPaymentRequestBody.safeParse(req.body || {});
    const notes = parsed.success ? parsed.data.notes ?? "" : "";
    const [pr] = await db
      .update(paymentRequestsTable)
      .set({
        status: "rejected",
        adminNotes: notes,
        reviewedAt: new Date(),
      })
      .where(eq(paymentRequestsTable.id, id))
      .returning();
    if (!pr) {
      res.status(404).json({ error: "Demande introuvable" });
      return;
    }
    await createNotification(
      pr.userId,
      "payment_rejected",
      "Paiement refusé",
      notes
        ? `Votre paiement a été refusé. Raison : ${notes}`
        : "Votre paiement a été refusé. Veuillez contacter le support.",
    );
    res.json(pr);
  },
);

router.get(
  "/admin/stats",
  requireAdmin,
  async (_req: Request, res: Response) => {
    const [pendingRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(paymentRequestsTable)
      .where(eq(paymentRequestsTable.status, "pending"));
    const [approvedRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(paymentRequestsTable)
      .where(eq(paymentRequestsTable.status, "approved"));
    const [rejectedRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(paymentRequestsTable)
      .where(eq(paymentRequestsTable.status, "rejected"));
    const [usersRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(usersTable);
    const [projectsRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(projectsTable);
    res.json({
      pending: pendingRow?.count ?? 0,
      approved: approvedRow?.count ?? 0,
      rejected: rejectedRow?.count ?? 0,
      totalUsers: usersRow?.count ?? 0,
      totalProjects: projectsRow?.count ?? 0,
    });
  },
);

export default router;
