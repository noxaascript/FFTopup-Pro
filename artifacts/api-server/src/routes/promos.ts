import { Router, type IRouter, type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb, findById } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface Promo {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  type: string;
  discountValue: number | null;
  discountType: string | null;
  badgeText: string | null;
  startsAt: string | null;
  endsAt: string | null;
  status: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

router.get("/promos", (_req: Request, res: Response) => {
  const now = new Date().toISOString();
  const promos = readDb<Promo>("promos.json")
    .filter((p) => {
      if (p.status !== "active") return false;
      if (p.endsAt && p.endsAt < now) return false;
      if (p.startsAt && p.startsAt > now) return false;
      return true;
    })
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  res.json({ success: true, data: promos });
});

router.post("/promos", authenticate, requireAdmin, (req: Request, res: Response) => {
  const now = new Date().toISOString();
  const b = req.body as Partial<Promo>;
  const promo: Promo = {
    id: uuidv4(),
    title: b.title ?? "",
    description: b.description ?? null,
    imageUrl: b.imageUrl ?? null,
    type: b.type ?? "promo",
    discountValue: b.discountValue ?? null,
    discountType: b.discountType ?? null,
    badgeText: b.badgeText ?? null,
    startsAt: b.startsAt ?? null,
    endsAt: b.endsAt ?? null,
    status: b.status ?? "active",
    featured: b.featured ?? false,
    createdAt: now,
    updatedAt: now,
  };
  const promos = readDb<Promo>("promos.json");
  promos.push(promo);
  writeDb("promos.json", promos);
  res.status(201).json({ success: true, data: promo });
});

router.get("/promos/:id", (req: Request, res: Response) => {
  const promo = findById<Promo>("promos.json", String(req.params["id"])!);
  if (!promo) {
    res.status(404).json({ success: false, message: "Promo not found" });
    return;
  }
  res.json({ success: true, data: promo });
});

router.patch("/promos/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const promos = readDb<Promo>("promos.json");
  const idx = promos.findIndex((p) => p.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Promo not found" });
    return;
  }
  Object.assign(promos[idx]!, req.body, { updatedAt: new Date().toISOString() });
  writeDb("promos.json", promos);
  res.json({ success: true, data: promos[idx]! });
});

router.delete("/promos/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const promos = readDb<Promo>("promos.json");
  const idx = promos.findIndex((p) => p.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Promo not found" });
    return;
  }
  promos.splice(idx, 1);
  writeDb("promos.json", promos);
  res.json({ success: true, message: "Promo deleted" });
});

export default router;
