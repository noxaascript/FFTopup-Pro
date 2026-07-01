import { Router, type IRouter, type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb, findById } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  buttonText: string | null;
  position: string;
  sortOrder: number;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
}

router.get("/banners", (_req: Request, res: Response) => {
  const banners = readDb<Banner>("banners.json")
    .filter((b) => b.status === "active")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  res.json({ success: true, data: banners });
});

router.post("/banners", authenticate, requireAdmin, (req: Request, res: Response) => {
  const now = new Date().toISOString();
  const b = req.body as Partial<Banner>;
  const banner: Banner = {
    id: uuidv4(),
    title: b.title ?? "",
    subtitle: b.subtitle ?? null,
    imageUrl: b.imageUrl ?? "",
    linkUrl: b.linkUrl ?? null,
    buttonText: b.buttonText ?? null,
    position: b.position ?? "hero",
    sortOrder: b.sortOrder ?? 0,
    status: b.status ?? "active",
    startsAt: b.startsAt ?? null,
    endsAt: b.endsAt ?? null,
    createdAt: now,
    updatedAt: now,
  };
  const banners = readDb<Banner>("banners.json");
  banners.push(banner);
  writeDb("banners.json", banners);
  res.status(201).json({ success: true, data: banner });
});

router.get("/banners/:id", (req: Request, res: Response) => {
  const banner = findById<Banner>("banners.json", String(req.params["id"])!);
  if (!banner) {
    res.status(404).json({ success: false, message: "Banner not found" });
    return;
  }
  res.json({ success: true, data: banner });
});

router.patch("/banners/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const banners = readDb<Banner>("banners.json");
  const idx = banners.findIndex((b) => b.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Banner not found" });
    return;
  }
  Object.assign(banners[idx]!, req.body, { updatedAt: new Date().toISOString() });
  writeDb("banners.json", banners);
  res.json({ success: true, data: banners[idx]! });
});

router.delete("/banners/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const banners = readDb<Banner>("banners.json");
  const idx = banners.findIndex((b) => b.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Banner not found" });
    return;
  }
  banners.splice(idx, 1);
  writeDb("banners.json", banners);
  res.json({ success: true, message: "Banner deleted" });
});

export default router;
