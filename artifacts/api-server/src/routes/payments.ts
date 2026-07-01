import { Router, type IRouter, type Request, type Response } from "express";
import { readDb, writeDb, findById, paginate } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface Payment {
  id: string;
  transactionId: string;
  amount: number;
  status: string;
  methodId: string;
  methodName: string;
  referenceNumber: string | null;
  paidAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Transaction {
  id: string;
  invoiceNumber: string;
  userId: string;
  status: string;
  total: number;
  productName: string;
  diamonds: number;
  uid: string;
  updatedAt: string;
}

interface Invoice {
  id: string;
  transactionId: string;
  status: string;
  paidAt: string | null;
  updatedAt?: string;
}

interface UserRecord {
  id: string;
  totalSpent: number;
  totalTransactions: number;
  updatedAt: string;
}

interface PaymentMethod {
  id: string;
  name: string;
  type: string;
  logoUrl: string | null;
  processingFeeType: string;
  processingFeeValue: number;
  minAmount: number | null;
  maxAmount: number | null;
  status: string;
  instructions: string | null;
}

router.get("/payments/methods", (_req: Request, res: Response) => {
  const methods = readDb<PaymentMethod>("payment_methods.json").filter(
    (m) => m.status === "active"
  );
  res.json({ success: true, data: methods });
});

router.get("/payments/stats/summary", authenticate, requireAdmin, (_req: Request, res: Response) => {
  const payments = readDb<Payment>("payments.json");
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekStart = todayStart - 6 * 86400000;
  const monthStart = todayStart - 29 * 86400000;

  const completed = payments.filter((p) => p.status === "completed");
  const todayPayments = completed.filter((p) => new Date(p.createdAt).getTime() >= todayStart);
  const weekPayments = completed.filter((p) => new Date(p.createdAt).getTime() >= weekStart);
  const monthPayments = completed.filter((p) => new Date(p.createdAt).getTime() >= monthStart);

  res.json({
    success: true,
    data: {
      totalRevenue: completed.reduce((s, p) => s + p.amount, 0),
      pendingAmount: payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0),
      completedAmount: completed.reduce((s, p) => s + p.amount, 0),
      failedAmount: payments.filter((p) => p.status === "failed").reduce((s, p) => s + p.amount, 0),
      todayRevenue: todayPayments.reduce((s, p) => s + p.amount, 0),
      weekRevenue: weekPayments.reduce((s, p) => s + p.amount, 0),
      monthRevenue: monthPayments.reduce((s, p) => s + p.amount, 0),
    },
  });
});

router.get("/payments", authenticate, requireAdmin, (req: Request, res: Response) => {
  const page = parseInt(String(req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(req.query["limit"] ?? "20"), 10);
  const status = String(req.query["status"] ?? "");

  let payments = readDb<Payment>("payments.json");
  if (status) payments = payments.filter((p) => p.status === status);
  payments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ success: true, data: paginate(payments, page, limit) });
});

router.get("/payments/:id", authenticate, (req: Request, res: Response) => {
  const payment = findById<Payment>("payments.json", String(req.params["id"])!);
  if (!payment) {
    res.status(404).json({ success: false, message: "Payment not found" });
    return;
  }
  res.json({ success: true, data: payment });
});

router.post("/payments/:id/confirm", authenticate, (req: Request, res: Response) => {
  const payments = readDb<Payment>("payments.json");
  const pIdx = payments.findIndex((p) => p.id === String(req.params["id"]));
  if (pIdx === -1) {
    res.status(404).json({ success: false, message: "Payment not found" });
    return;
  }

  const now = new Date().toISOString();
  const refNumber = `REF-${Date.now().toString(36).toUpperCase()}`;

  payments[pIdx]!.status = "completed";
  payments[pIdx]!.paidAt = now;
  payments[pIdx]!.referenceNumber = refNumber;
  payments[pIdx]!.updatedAt = now;
  writeDb("payments.json", payments);

  // Update transaction status
  const transactions = readDb<Transaction>("transactions.json");
  const tIdx = transactions.findIndex((t) => t.id === payments[pIdx]!.transactionId);
  if (tIdx !== -1) {
    transactions[tIdx]!.status = "completed";
    transactions[tIdx]!.updatedAt = now;
    writeDb("transactions.json", transactions);

    // Update user stats
    const users = readDb<UserRecord>("users.json");
    const uIdx = users.findIndex((u) => u.id === (transactions[tIdx] as unknown as { userId: string }).userId);
    if (uIdx !== -1) {
      users[uIdx]!.totalSpent += transactions[tIdx]!.total;
      users[uIdx]!.totalTransactions += 1;
      users[uIdx]!.updatedAt = now;
      writeDb("users.json", users);
    }
  }

  // Update invoice
  const invoices = readDb<Invoice>("invoices.json");
  const iIdx = invoices.findIndex((i) => i.transactionId === payments[pIdx]!.transactionId);
  if (iIdx !== -1) {
    invoices[iIdx]!.status = "paid";
    invoices[iIdx]!.paidAt = now;
    writeDb("invoices.json", invoices);
  }

  res.json({ success: true, data: payments[pIdx]! });
});

router.post("/payments/:id/cancel", authenticate, (req: Request, res: Response) => {
  const payments = readDb<Payment>("payments.json");
  const pIdx = payments.findIndex((p) => p.id === String(req.params["id"]));
  if (pIdx === -1) {
    res.status(404).json({ success: false, message: "Payment not found" });
    return;
  }

  const now = new Date().toISOString();
  payments[pIdx]!.status = "cancelled";
  payments[pIdx]!.updatedAt = now;
  writeDb("payments.json", payments);

  const transactions = readDb<Transaction>("transactions.json");
  const tIdx = transactions.findIndex((t) => t.id === payments[pIdx]!.transactionId);
  if (tIdx !== -1) {
    transactions[tIdx]!.status = "cancelled";
    transactions[tIdx]!.updatedAt = now;
    writeDb("transactions.json", transactions);
  }

  res.json({ success: true, message: "Payment cancelled" });
});

export default router;
