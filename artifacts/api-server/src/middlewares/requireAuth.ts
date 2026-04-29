import type { Request, Response, NextFunction } from "express";
import { findAdminById } from "../lib/adminAuth";
import { getAdminSession } from "../lib/adminSession";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Non authentifié" });
    return;
  }
  next();
}

declare global {
  namespace Express {
    interface Request {
      admin?: { id: number; email: string; fullName: string };
    }
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = await getAdminSession(req);
  if (!session) {
    res.status(401).json({ error: "Connexion administrateur requise" });
    return;
  }
  const admin = await findAdminById(session.adminId);
  if (!admin) {
    res.status(401).json({ error: "Session administrateur invalide" });
    return;
  }
  req.admin = {
    id: admin.id,
    email: admin.email,
    fullName: admin.fullName,
  };
  next();
}
