import { Router, type IRouter, type Request, type Response } from "express";
import { readDb, findById, paginate } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface Transaction {
  id: string;
  invoiceNumber: string;
  userId: string;
  username: string;
  userEmail: string;
  productId: string;
  productName: string;
  diamonds: number;
  bonusDiamonds: number;
  uid: string;
  server: string | null;
  status: string;
  amount: number;
  discount: number;
  total: number;
  paymentMethodId: string;
  paymentMethodName: string;
  voucherId: string | null;
  voucherCode: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

router.get("/transactions/my/history", authenticate, (req: Request, res: Response) => {
  const page = parseInt(String(req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(req.query["limit"] ?? "20"), 10);
  const status = String(req.query["status"] ?? "");

  let txs = readDb<Transaction>("transactions.json").filter(
    (t) => t.userId === req.user!.id
  );
  if (status) txs = txs.filter((t) => t.status === status);
  txs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ success: true, data: paginate(txs, page, limit) });
});

router.get("/transactions/stats/summary", authenticate, requireAdmin, (_req: Request, res: Response) => {
  const txs = readDb<Transaction>("transactions.json");
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekStart = todayStart - 6 * 86400000;
  const monthStart = todayStart - 29 * 86400000;

  res.json({
    success: true,
    data: {
      total: txs.length,
      pending: txs.filter((t) => t.status === "pending").length,
      processing: txs.filter((t) => t.status === "processing").length,
      completed: txs.filter((t) => t.status === "completed").length,
      failed: txs.filter((t) => t.status === "failed").length,
      cancelled: txs.filter((t) => t.status === "cancelled").length,
      totalRevenue: txs.filter((t) => t.status === "completed").reduce((s, t) => s + t.total, 0),
      todayCount: txs.filter((t) => new Date(t.createdAt).getTime() >= todayStart).length,
      weekCount: txs.filter((t) => new Date(t.createdAt).getTime() >= weekStart).length,
      monthCount: txs.filter((t) => new Date(t.createdAt).getTime() >= monthStart).length,
    },
  });
});

router.get("/transactions", authenticate, requireAdmin, (req: Request, res: Response) => {
  const page = parseInt(String(req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(req.query["limit"] ?? "20"), 10);
  const status = String(req.query["status"] ?? "");
  const userId = String(req.query["userId"] ?? "");

  let txs = readDb<Transaction>("transactions.json");
  if (status) txs = txs.filter((t) => t.status === status);
  if (userId) txs = txs.filter((t) => t.userId === userId);
  txs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ success: true, data: paginate(txs, page, limit) });
});

router.get("/transactions/:id", authenticate, (req: Request, res: Response) => {
  const tx = findById<Transaction>("transactions.json", String(req.params["id"])!);
  if (!tx) {
    res.status(404).json({ success: false, message: "Transaction not found" });
    return;
  }
  // Non-admins can only see their own
  if (req.user!.role === "user" && tx.userId !== req.user!.id) {
    res.status(403).json({ success: false, message: "Access denied" });
    return;
  }
  res.json({ success: true, data: tx });
});

export default router;
