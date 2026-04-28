import { Router, type IRouter, type Request, type Response } from "express";
import {
  db,
  paymentRequestsTable,
  profilesTable,
  projectsTable,
  usersTable,
} from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  AdminApprovePaymentRequestBody,
  AdminRejectPaymentRequestBody,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/requireAuth";
import { createNotification } from "../lib/notifications";

const router: IRouter = Router();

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
