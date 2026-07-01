import { Router, type IRouter, type Request, type Response } from "express";
import { readDb, paginate } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface Transaction {
  id: string;
  invoiceNumber: string;
  userId: string;
  username: string;
  productName: string;
  diamonds: number;
  bonusDiamonds: number;
  uid: string;
  status: string;
  amount: number;
  discount: number;
  total: number;
  paymentMethodName: string;
  createdAt: string;
  updatedAt: string;
}

interface UserRecord {
  id: string;
  status: string;
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
  totalSales: number;
  price: number;
  diamonds: number;
  bonusDiamonds: number;
  imageUrl: string | null;
}

router.get("/dashboard/overview", authenticate, requireAdmin, (_req: Request, res: Response) => {
  const txs = readDb<Transaction>("transactions.json");
  const users = readDb<UserRecord>("users.json");

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekStart = todayStart - 6 * 86400000;
  const monthStart = todayStart - 29 * 86400000;

  const completed = txs.filter((t) => t.status === "completed");
  const todayTxs = txs.filter((t) => new Date(t.createdAt).getTime() >= todayStart);
  const weekTxs = txs.filter((t) => new Date(t.createdAt).getTime() >= weekStart);
  const monthTxs = txs.filter((t) => new Date(t.createdAt).getTime() >= monthStart);

  const completedToday = todayTxs.filter((t) => t.status === "completed");
  const completedWeek = weekTxs.filter((t) => t.status === "completed");
  const completedMonth = monthTxs.filter((t) => t.status === "completed");

  const newUsersToday = users.filter(
    (u) => new Date(u.createdAt).getTime() >= todayStart
  ).length;

  res.json({
    success: true,
    data: {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === "active").length,
      totalTransactions: txs.length,
      pendingTransactions: txs.filter((t) => t.status === "pending").length,
      totalRevenue: completed.reduce((s, t) => s + t.total, 0),
      todayRevenue: completedToday.reduce((s, t) => s + t.total, 0),
      todayTransactions: todayTxs.length,
      weekRevenue: completedWeek.reduce((s, t) => s + t.total, 0),
      weekTransactions: weekTxs.length,
      monthRevenue: completedMonth.reduce((s, t) => s + t.total, 0),
      monthTransactions: monthTxs.length,
      newUsersToday,
    },
  });
});

router.get("/dashboard/recent-transactions", authenticate, requireAdmin, (req: Request, res: Response) => {
  const limit = parseInt(String(req.query["limit"] ?? "10"), 10);
  const txs = readDb<Transaction>("transactions.json")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
  res.json({ success: true, data: txs });
});

router.get("/dashboard/top-products", authenticate, requireAdmin, (req: Request, res: Response) => {
  const limit = parseInt(String(req.query["limit"] ?? "5"), 10);
  const products = readDb<Product>("products.json")
    .sort((a, b) => b.totalSales - a.totalSales)
    .slice(0, limit);
  res.json({ success: true, data: products });
});

router.get("/dashboard/analytics/revenue", authenticate, requireAdmin, (req: Request, res: Response) => {
  const period = String(req.query["period"] ?? "monthly");
  const txs = readDb<Transaction>("transactions.json").filter(
    (t) => t.status === "completed"
  );

  const map = new Map<string, number>();

  txs.forEach((t) => {
    const date = new Date(t.createdAt);
    let key: string;
    if (period === "daily") {
      key = `${date.getHours()}:00`;
    } else if (period === "weekly") {
      key = date.toLocaleDateString("en-US", { weekday: "short" });
    } else if (period === "monthly") {
      key = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    } else {
      key = date.toLocaleDateString("en-US", { month: "short" });
    }
    map.set(key, (map.get(key) ?? 0) + t.total);
  });

  const data = [...map.entries()].map(([label, revenue]) => ({ label, revenue }));
  res.json({ success: true, data });
});

router.get("/dashboard/analytics/users", authenticate, requireAdmin, (req: Request, res: Response) => {
  const period = String(req.query["period"] ?? "monthly");
  const users = readDb<UserRecord>("users.json");

  const map = new Map<string, number>();
  users.forEach((u) => {
    const date = new Date(u.createdAt);
    let key: string;
    if (period === "weekly") {
      key = date.toLocaleDateString("en-US", { weekday: "short" });
    } else {
      key = date.toLocaleDateString("en-US", { month: "short" });
    }
    map.set(key, (map.get(key) ?? 0) + 1);
  });

  const data = [...map.entries()].map(([label, newUsers]) => ({ label, newUsers }));
  res.json({ success: true, data });
});

router.get("/dashboard/analytics/transactions", authenticate, requireAdmin, (req: Request, res: Response) => {
  const period = String(req.query["period"] ?? "monthly");
  const txs = readDb<Transaction>("transactions.json");

  const map = new Map<string, number>();
  txs.forEach((t) => {
    const date = new Date(t.createdAt);
    let key: string;
    if (period === "weekly") key = date.toLocaleDateString("en-US", { weekday: "short" });
    else key = date.toLocaleDateString("en-US", { month: "short" });
    map.set(key, (map.get(key) ?? 0) + 1);
  });

  const data = [...map.entries()].map(([label, count]) => ({ label, count }));
  res.json({ success: true, data });
});

router.get("/dashboard/analytics/payment-methods", authenticate, requireAdmin, (_req: Request, res: Response) => {
  interface PaymentRecord {
    methodName: string;
    amount: number;
    status: string;
  }
  const payments = readDb<PaymentRecord>("payments.json").filter(
    (p) => p.status === "completed"
  );

  const map = new Map<string, { count: number; amount: number }>();
  payments.forEach((p) => {
    const existing = map.get(p.methodName) ?? { count: 0, amount: 0 };
    map.set(p.methodName, {
      count: existing.count + 1,
      amount: existing.amount + p.amount,
    });
  });

  const data = [...map.entries()].map(([name, stats]) => ({
    name,
    count: stats.count,
    amount: parseFloat(stats.amount.toFixed(2)),
  }));

  res.json({ success: true, data });
});

export default router;
