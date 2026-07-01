import { Router, type IRouter, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb, findById } from "../db/index.js";
import { authenticate, generateToken } from "../middleware/auth.js";

const router: IRouter = Router();

interface UserRecord {
  id: string;
  username: string;
  email: string;
  password: string;
  role: string;
  status: string;
  phone: string | null;
  avatar: string | null;
  totalSpent: number;
  totalTransactions: number;
  createdAt: string;
  updatedAt: string;
}

function sanitizeUser(user: UserRecord) {
  const { password: _p, ...rest } = user;
  return rest;
}

router.post("/auth/register", async (req: Request, res: Response) => {
  const { username, email, password, phone } = req.body as {
    username?: string;
    email?: string;
    password?: string;
    phone?: string;
  };

  if (!username || !email || !password) {
    res.status(400).json({ success: false, message: "username, email, and password are required" });
    return;
  }

  const users = readDb<UserRecord>("users.json");
  if (users.some((u) => u.email === email)) {
    res.status(409).json({ success: false, message: "Email already in use" });
    return;
  }
  if (users.some((u) => u.username === username)) {
    res.status(409).json({ success: false, message: "Username already taken" });
    return;
  }

  const hashed = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();
  const user: UserRecord = {
    id: uuidv4(),
    username,
    email,
    password: hashed,
    role: "user",
    status: "active",
    phone: phone ?? null,
    avatar: null,
    totalSpent: 0,
    totalTransactions: 0,
    createdAt: now,
    updatedAt: now,
  };

  users.push(user);
  writeDb("users.json", users);

  const token = generateToken({ id: user.id, role: user.role, email: user.email });
  res.status(201).json({ success: true, data: { token, user: sanitizeUser(user) } });
});

router.post("/auth/login", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ success: false, message: "Email and password are required" });
    return;
  }

  const users = readDb<UserRecord>("users.json");
  const user = users.find((u) => u.email === email);

  if (!user) {
    res.status(401).json({ success: false, message: "Invalid credentials" });
    return;
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    res.status(401).json({ success: false, message: "Invalid credentials" });
    return;
  }

  if (user.status === "banned") {
    res.status(403).json({ success: false, message: "Account has been banned" });
    return;
  }

  const token = generateToken({ id: user.id, role: user.role, email: user.email });
  res.json({ success: true, data: { token, user: sanitizeUser(user) } });
});

router.post("/auth/logout", authenticate, (req: Request, res: Response) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (token) {
    const blacklist = readDb<{ token: string }>("token_blacklist.json");
    blacklist.push({ token });
    writeDb("token_blacklist.json", blacklist);
  }
  res.json({ success: true, message: "Logged out successfully" });
});

router.get("/auth/me", authenticate, (req: Request, res: Response) => {
  const user = findById<UserRecord>("users.json", req.user!.id);
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  res.json({ success: true, data: sanitizeUser(user) });
});

router.post("/auth/forgot-password", (req: Request, res: Response) => {
  const { email } = req.body as { email?: string };
  if (!email) {
    res.status(400).json({ success: false, message: "Email is required" });
    return;
  }
  // Simulation — always succeed
  res.json({ success: true, message: "If that email is registered, a reset link has been sent." });
});

router.post("/auth/reset-password", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Password reset successfully (simulation)" });
});

router.post("/auth/change-password", authenticate, async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (!currentPassword || !newPassword) {
    res.status(400).json({ success: false, message: "Both currentPassword and newPassword are required" });
    return;
  }

  const users = readDb<UserRecord>("users.json");
  const idx = users.findIndex((u) => u.id === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }

  const match = await bcrypt.compare(currentPassword, users[idx]!.password);
  if (!match) {
    res.status(400).json({ success: false, message: "Current password is incorrect" });
    return;
  }

  users[idx]!.password = await bcrypt.hash(newPassword, 10);
  users[idx]!.updatedAt = new Date().toISOString();
  writeDb("users.json", users);

  res.json({ success: true, message: "Password changed successfully" });
});

// Simulated UID validation — generates fake player data for any valid-looking UID
router.post("/auth/validate-uid", (_req: Request, res: Response) => {
  const { uid, server } = _req.body as { uid?: string; server?: string };

  if (!uid || uid.length < 4) {
    res.json({ success: true, data: { valid: false, uid: uid ?? "", username: null, level: null, avatar: null, server: null } });
    return;
  }

  const fakeNames = ["Rampage_FF", "NightHunter", "ShadowSniper", "BlazeMaster", "IronWolf", "StormBreaker", "PhantomX", "AceKiller"];
  const nameIdx = parseInt(uid.slice(-2), 10) % fakeNames.length;
  const level = 20 + (parseInt(uid.slice(-3), 10) % 60);

  res.json({
    success: true,
    data: {
      valid: true,
      uid,
      username: fakeNames[nameIdx],
      level,
      avatar: null,
      server: server ?? "MY",
    },
  });
});

export default router;
