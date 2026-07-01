import { Router, type IRouter, type Request, type Response } from "express";
import { readDb, findById, paginate } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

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

router.get("/invoices/my/list", authenticate, (_req: Request, res: Response) => {
  const invoices = readDb<Invoice>("invoices.json")
    .filter((i) => i.userId === _req.user!.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ success: true, data: invoices });
});

router.get("/invoices", authenticate, requireAdmin, (req: Request, res: Response) => {
  const page = parseInt(String(req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(req.query["limit"] ?? "20"), 10);
  const status = String(req.query["status"] ?? "");

  let invoices = readDb<Invoice>("invoices.json");
  if (status) invoices = invoices.filter((i) => i.status === status);
  invoices.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ success: true, data: paginate(invoices, page, limit) });
});

router.get("/invoices/:id", authenticate, (req: Request, res: Response) => {
  const invoice = findById<Invoice>("invoices.json", String(req.params["id"])!);
  if (!invoice) {
    res.status(404).json({ success: false, message: "Invoice not found" });
    return;
  }
  if (req.user!.role === "user" && invoice.userId !== req.user!.id) {
    res.status(403).json({ success: false, message: "Access denied" });
    return;
  }
  res.json({ success: true, data: invoice });
});

export default router;
