import type { Request, Response, NextFunction } from "express";
import { getOrCreateProfile } from "../lib/profile";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Non authentifié" });
    return;
  }
  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Non authentifié" });
    return;
  }
  const profile = await getOrCreateProfile(req.user.id);
  if (!profile.isAdmin) {
    res.status(403).json({ error: "Accès réservé aux administrateurs" });
    return;
  }
  next();
}
