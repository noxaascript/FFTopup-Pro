import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { readDb } from "../db/index.js";

const JWT_SECRET = process.env["SESSION_SECRET"] ?? "fftopup_pro_secret_2026";

interface TokenPayload {
  id: string;
  role: string;
  email: string;
}

interface UserRecord {
  id: string;
  role: string;
  status: string;
  email: string;
  username: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    res.status(401).json({ success: false, message: "Authentication required" });
    return;
  }

  const blacklist = readDb<{ token: string }>("token_blacklist.json");
  if (blacklist.some((b) => b.token === token)) {
    res.status(401).json({ success: false, message: "Token has been invalidated" });
    return;
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
    const users = readDb<UserRecord>("users.json");
    const user = users.find((u) => u.id === payload.id);

    if (!user || user.status === "banned") {
      res.status(401).json({ success: false, message: "Account is not active" });
      return;
    }

    req.user = { id: payload.id, role: user.role, email: user.email };
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ success: false, message: "Authentication required" });
    return;
  }
  if (req.user.role !== "admin" && req.user.role !== "superadmin") {
    res.status(403).json({ success: false, message: "Admin access required" });
    return;
  }
  next();
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    next();
    return;
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as TokenPayload;
    req.user = payload;
  } catch {
    // ignore
  }
  next();
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}
