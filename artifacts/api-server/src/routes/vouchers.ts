import { Router, type IRouter, type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb, findById, paginate } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface Voucher {
  id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  minPurchase: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usageCount: number;
  status: string;
  expiresAt: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

router.get("/vouchers", authenticate, requireAdmin, (req: Request, res: Response) => {
  const page = parseInt(String(req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(req.query["limit"] ?? "20"), 10);
  const status = String(req.query["status"] ?? "");

  let vouchers = readDb<Voucher>("vouchers.json");
  if (status) vouchers = vouchers.filter((v) => v.status === status);

  res.json({ success: true, data: paginate(vouchers, page, limit) });
});

router.post("/vouchers", authenticate, requireAdmin, (req: Request, res: Response) => {
  const now = new Date().toISOString();
  const b = req.body as Partial<Voucher>;
  const voucher: Voucher = {
    id: uuidv4(),
    code: (b.code ?? "").toUpperCase(),
    type: (b.type as Voucher["type"]) ?? "percentage",
    value: b.value ?? 0,
    minPurchase: b.minPurchase ?? 0,
    maxDiscount: b.maxDiscount ?? null,
    usageLimit: b.usageLimit ?? null,
    usageCount: 0,
    status: b.status ?? "active",
    expiresAt: b.expiresAt ?? null,
    description: b.description ?? null,
    createdAt: now,
    updatedAt: now,
  };
  const vouchers = readDb<Voucher>("vouchers.json");
  vouchers.push(voucher);
  writeDb("vouchers.json", vouchers);
  res.status(201).json({ success: true, data: voucher });
});

router.get("/vouchers/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const v = findById<Voucher>("vouchers.json", String(req.params["id"])!);
  if (!v) {
    res.status(404).json({ success: false, message: "Voucher not found" });
    return;
  }
  res.json({ success: true, data: v });
});

router.patch("/vouchers/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const vouchers = readDb<Voucher>("vouchers.json");
  const idx = vouchers.findIndex((v) => v.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Voucher not found" });
    return;
  }
  Object.assign(vouchers[idx]!, req.body, { updatedAt: new Date().toISOString() });
  writeDb("vouchers.json", vouchers);
  res.json({ success: true, data: vouchers[idx]! });
});

router.delete("/vouchers/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const vouchers = readDb<Voucher>("vouchers.json");
  const idx = vouchers.findIndex((v) => v.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Voucher not found" });
    return;
  }
  vouchers.splice(idx, 1);
  writeDb("vouchers.json", vouchers);
  res.json({ success: true, message: "Voucher deleted" });
});

router.post("/vouchers/apply", (req: Request, res: Response) => {
  const { code, amount } = req.body as { code?: string; amount?: number };

  if (!code || !amount) {
    res.status(400).json({ success: false, message: "code and amount are required" });
    return;
  }

  const vouchers = readDb<Voucher>("vouchers.json");
  const v = vouchers.find((vr) => vr.code === code.toUpperCase());

  if (!v) {
    res.status(400).json({ success: false, message: "Invalid voucher code" });
    return;
  }
  if (v.status !== "active") {
    res.status(400).json({ success: false, message: "Voucher is not active" });
    return;
  }
  if (v.expiresAt && new Date(v.expiresAt) < new Date()) {
    res.status(400).json({ success: false, message: "Voucher has expired" });
    return;
  }
  if (v.usageLimit !== null && v.usageCount >= v.usageLimit) {
    res.status(400).json({ success: false, message: "Voucher usage limit reached" });
    return;
  }
  if (amount < v.minPurchase) {
    res.status(400).json({
      success: false,
      message: `Minimum purchase of RM${v.minPurchase.toFixed(2)} required`,
    });
    return;
  }

  let discountAmount =
    v.type === "percentage" ? (amount * v.value) / 100 : v.value;

  if (v.maxDiscount !== null && discountAmount > v.maxDiscount) {
    discountAmount = v.maxDiscount;
  }

  const finalAmount = Math.max(0, amount - discountAmount);

  res.json({
    success: true,
    data: {
      valid: true,
      voucherId: v.id,
      code: v.code,
      discountType: v.type,
      discountValue: v.value,
      discountAmount: parseFloat(discountAmount.toFixed(2)),
      finalAmount: parseFloat(finalAmount.toFixed(2)),
      message: `Voucher applied! You saved RM${discountAmount.toFixed(2)}.`,
    },
  });
});

export default router;
