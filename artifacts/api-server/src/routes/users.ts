import { Router, type IRouter, type Request, type Response } from "express";
import { readDb, writeDb, findById, paginate } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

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

// Admin: list all users
router.get("/users", authenticate, requireAdmin, (req: Request, res: Response) => {
  const page = parseInt(String(req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(req.query["limit"] ?? "20"), 10);
  const search = String(req.query["search"] ?? "").toLowerCase();
  const status = String(req.query["status"] ?? "");

  let users = readDb<UserRecord>("users.json").map(sanitizeUser);

  if (search) {
    users = users.filter(
      (u) =>
        u.username.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search)
    );
  }
  if (status) {
    users = users.filter((u) => u.status === status);
  }

  res.json({ success: true, data: paginate(users, page, limit) });
});

// Admin: get user by ID
router.get("/users/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const user = findById<UserRecord>("users.json", String(req.params["id"])!);
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  res.json({ success: true, data: sanitizeUser(user) });
});

// Admin: update user
router.patch("/users/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const users = readDb<UserRecord>("users.json");
  const idx = users.findIndex((u) => u.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  const { username, email, role, status, phone } = req.body as Partial<UserRecord>;
  if (username) users[idx]!.username = username;
  if (email) users[idx]!.email = email;
  if (role) users[idx]!.role = role;
  if (status) users[idx]!.status = status;
  if (phone !== undefined) users[idx]!.phone = phone;
  users[idx]!.updatedAt = new Date().toISOString();
  writeDb("users.json", users);
  res.json({ success: true, data: sanitizeUser(users[idx]!) });
});

// Admin: delete user
router.delete("/users/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const users = readDb<UserRecord>("users.json");
  const idx = users.findIndex((u) => u.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  users.splice(idx, 1);
  writeDb("users.json", users);
  res.json({ success: true, message: "User deleted" });
});

// Admin: ban/unban user
router.patch("/users/:id/ban", authenticate, requireAdmin, (req: Request, res: Response) => {
  const { banned } = req.body as { banned?: boolean };
  const users = readDb<UserRecord>("users.json");
  const idx = users.findIndex((u) => u.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  users[idx]!.status = banned ? "banned" : "active";
  users[idx]!.updatedAt = new Date().toISOString();
  writeDb("users.json", users);
  res.json({ success: true, data: sanitizeUser(users[idx]!) });
});

// Admin: user stats
router.get("/users/stats/summary", authenticate, requireAdmin, (_req: Request, res: Response) => {
  const users = readDb<UserRecord>("users.json");
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekStart = todayStart - 6 * 86400000;
  const monthStart = todayStart - 29 * 86400000;

  res.json({
    success: true,
    data: {
      total: users.length,
      active: users.filter((u) => u.status === "active").length,
      banned: users.filter((u) => u.status === "banned").length,
      newToday: users.filter((u) => new Date(u.createdAt).getTime() >= todayStart).length,
      newThisWeek: users.filter((u) => new Date(u.createdAt).getTime() >= weekStart).length,
      newThisMonth: users.filter((u) => new Date(u.createdAt).getTime() >= monthStart).length,
    },
  });
});

// Own profile
router.get("/profile", authenticate, (req: Request, res: Response) => {
  const user = findById<UserRecord>("users.json", req.user!.id);
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  res.json({ success: true, data: sanitizeUser(user) });
});

// Update own profile
router.patch("/profile", authenticate, (req: Request, res: Response) => {
  const users = readDb<UserRecord>("users.json");
  const idx = users.findIndex((u) => u.id === req.user!.id);
  if (idx === -1) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }
  const { username, phone, avatar } = req.body as Partial<UserRecord>;
  if (username) users[idx]!.username = username;
  if (phone !== undefined) users[idx]!.phone = phone;
  if (avatar !== undefined) users[idx]!.avatar = avatar;
  users[idx]!.updatedAt = new Date().toISOString();
  writeDb("users.json", users);
  res.json({ success: true, data: sanitizeUser(users[idx]!) });
});

export default router;
