import { Router, type IRouter, type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb, findById } from "../db/index.js";
import { authenticate } from "../middleware/auth.js";

const router: IRouter = Router();

interface Product {
  id: string;
  name: string;
  diamonds: number;
  bonusDiamonds: number;
  price: number;
  originalPrice: number | null;
  discount: number | null;
  categoryId: string;
  categoryName: string | null;
  badge: string | null;
  featured: boolean;
  popular: boolean;
  status: string;
  imageUrl: string | null;
  description: string | null;
  totalSales: number;
  createdAt: string;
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
}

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

interface Invoice {
  id: string;
  invoiceNumber: string;
  transactionId: string;
  userId: string;
  username: string;
  userEmail: string;
  productName: string;
  diamonds: number;
  uid: string;
  amount: number;
  discount: number;
  total: number;
  paymentMethod: string;
  status: string;
  issuedAt: string;
  paidAt: string | null;
  createdAt: string;
}

interface UserRecord {
  id: string;
  username: string;
  email: string;
  totalSpent: number;
  totalTransactions: number;
  updatedAt: string;
}

function calcProcessingFee(method: PaymentMethod, amount: number): number {
  if (method.processingFeeType === "percentage") {
    return parseFloat(((amount * method.processingFeeValue) / 100).toFixed(2));
  }
  return method.processingFeeValue;
}

function calcDiscount(voucher: Voucher, amount: number): number {
  if (!voucher) return 0;
  let d = voucher.type === "percentage" ? (amount * voucher.value) / 100 : voucher.value;
  if (voucher.maxDiscount !== null && d > voucher.maxDiscount) d = voucher.maxDiscount;
  return parseFloat(d.toFixed(2));
}

router.post("/checkout/summary", (req: Request, res: Response) => {
  const { productId, paymentMethodId, voucherCode } = req.body as {
    productId?: string;
    paymentMethodId?: string;
    voucherCode?: string;
  };

  const product = findById<Product>("products.json", productId ?? "");
  if (!product) {
    res.status(404).json({ success: false, message: "Product not found" });
    return;
  }

  const method = findById<PaymentMethod>("payment_methods.json", paymentMethodId ?? "");
  if (!method) {
    res.status(404).json({ success: false, message: "Payment method not found" });
    return;
  }

  const subtotal = product.price;
  let discount = 0;
  let voucherResult = null;

  if (voucherCode) {
    const vouchers = readDb<Voucher>("vouchers.json");
    const v = vouchers.find((vr) => vr.code === voucherCode.toUpperCase() && vr.status === "active");
    if (v) {
      discount = calcDiscount(v, subtotal);
      voucherResult = {
        valid: true,
        voucherId: v.id,
        code: v.code,
        discountType: v.type,
        discountValue: v.value,
        discountAmount: discount,
        finalAmount: subtotal - discount,
        message: `Voucher applied!`,
      };
    }
  }

  const afterDiscount = subtotal - discount;
  const processingFee = calcProcessingFee(method, afterDiscount);
  const grandTotal = parseFloat((afterDiscount + processingFee).toFixed(2));

  res.json({
    success: true,
    data: {
      product,
      paymentMethod: method,
      subtotal,
      discount,
      voucher: voucherResult,
      total: afterDiscount,
      processingFee,
      grandTotal,
    },
  });
});

router.post("/checkout/process", authenticate, (req: Request, res: Response) => {
  const { productId, paymentMethodId, voucherCode, uid, server, notes } = req.body as {
    productId?: string;
    paymentMethodId?: string;
    voucherCode?: string;
    uid?: string;
    server?: string;
    notes?: string;
  };

  if (!productId || !paymentMethodId || !uid) {
    res.status(400).json({ success: false, message: "productId, paymentMethodId, and uid are required" });
    return;
  }

  const product = findById<Product>("products.json", productId);
  if (!product) {
    res.status(404).json({ success: false, message: "Product not found" });
    return;
  }

  const method = findById<PaymentMethod>("payment_methods.json", paymentMethodId);
  if (!method) {
    res.status(404).json({ success: false, message: "Payment method not found" });
    return;
  }

  const users = readDb<UserRecord>("users.json");
  const userIdx = users.findIndex((u) => u.id === req.user!.id);
  const user = users[userIdx];
  if (!user) {
    res.status(404).json({ success: false, message: "User not found" });
    return;
  }

  let discount = 0;
  let voucherId: string | null = null;
  let appliedCode: string | null = null;

  if (voucherCode) {
    const vouchers = readDb<Voucher>("vouchers.json");
    const vIdx = vouchers.findIndex(
      (vr) => vr.code === voucherCode.toUpperCase() && vr.status === "active"
    );
    if (vIdx !== -1) {
      const v = vouchers[vIdx]!;
      discount = calcDiscount(v, product.price);
      voucherId = v.id;
      appliedCode = v.code;
      vouchers[vIdx]!.usageCount += 1;
      writeDb("vouchers.json", vouchers);
    }
  }

  const afterDiscount = product.price - discount;
  const processingFee = calcProcessingFee(method, afterDiscount);
  const grandTotal = parseFloat((afterDiscount + processingFee).toFixed(2));

  const now = new Date().toISOString();
  const transactions = readDb<Transaction>("transactions.json");
  const txCount = transactions.length + 1;
  const invoiceNumber = `INV-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}${String(new Date().getDate()).padStart(2, "0")}-${String(txCount).padStart(3, "0")}`;

  const tx: Transaction = {
    id: uuidv4(),
    invoiceNumber,
    userId: req.user!.id,
    username: user.username,
    userEmail: (user as unknown as { email: string }).email,
    productId,
    productName: product.name,
    diamonds: product.diamonds,
    bonusDiamonds: product.bonusDiamonds,
    uid,
    server: server ?? "MY",
    status: "pending",
    amount: product.price,
    discount,
    total: grandTotal,
    paymentMethodId,
    paymentMethodName: method.name,
    voucherId,
    voucherCode: appliedCode,
    notes: notes ?? null,
    createdAt: now,
    updatedAt: now,
  };
  transactions.push(tx);
  writeDb("transactions.json", transactions);

  const payments = readDb<Payment>("payments.json");
  const payment: Payment = {
    id: uuidv4(),
    transactionId: tx.id,
    amount: grandTotal,
    status: "pending",
    methodId: paymentMethodId,
    methodName: method.name,
    referenceNumber: null,
    paidAt: null,
    expiresAt: new Date(Date.now() + 30 * 60000).toISOString(),
    createdAt: now,
    updatedAt: now,
  };
  payments.push(payment);
  writeDb("payments.json", payments);

  const invoices = readDb<Invoice>("invoices.json");
  const invoice: Invoice = {
    id: uuidv4(),
    invoiceNumber,
    transactionId: tx.id,
    userId: req.user!.id,
    username: user.username,
    userEmail: (user as unknown as { email: string }).email,
    productName: product.name,
    diamonds: product.diamonds + product.bonusDiamonds,
    uid,
    amount: product.price,
    discount,
    total: grandTotal,
    paymentMethod: method.name,
    status: "pending",
    issuedAt: now,
    paidAt: null,
    createdAt: now,
  };
  invoices.push(invoice);
  writeDb("invoices.json", invoices);

  // Update product sales
  const products = readDb<Product>("products.json");
  const pIdx = products.findIndex((p) => p.id === productId);
  if (pIdx !== -1) {
    products[pIdx]!.totalSales += 1;
    writeDb("products.json", products);
  }

  res.status(201).json({ success: true, data: tx });
});

export default router;
