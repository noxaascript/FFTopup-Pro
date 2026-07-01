import { Router, type IRouter, type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb, findById } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  iconUrl: string | null;
  status: string;
  sortOrder: number;
  productCount: number;
  createdAt: string;
  updatedAt: string;
}

router.get("/categories", (_req: Request, res: Response) => {
  const categories = readDb<Category>("categories.json").sort(
    (a, b) => a.sortOrder - b.sortOrder
  );
  res.json({ success: true, data: categories });
});

router.post("/categories", authenticate, requireAdmin, (req: Request, res: Response) => {
  const now = new Date().toISOString();
  const b = req.body as Partial<Category>;
  const category: Category = {
    id: uuidv4(),
    name: b.name ?? "",
    slug: b.slug ?? "",
    description: b.description ?? null,
    iconUrl: b.iconUrl ?? null,
    status: b.status ?? "active",
    sortOrder: b.sortOrder ?? 0,
    productCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  const categories = readDb<Category>("categories.json");
  categories.push(category);
  writeDb("categories.json", categories);
  res.status(201).json({ success: true, data: category });
});

router.get("/categories/:id", (req: Request, res: Response) => {
  const cat = findById<Category>("categories.json", String(req.params["id"])!);
  if (!cat) {
    res.status(404).json({ success: false, message: "Category not found" });
    return;
  }
  res.json({ success: true, data: cat });
});

router.patch("/categories/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const categories = readDb<Category>("categories.json");
  const idx = categories.findIndex((c) => c.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Category not found" });
    return;
  }
  Object.assign(categories[idx]!, req.body, { updatedAt: new Date().toISOString() });
  writeDb("categories.json", categories);
  res.json({ success: true, data: categories[idx]! });
});

router.delete("/categories/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const categories = readDb<Category>("categories.json");
  const idx = categories.findIndex((c) => c.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Category not found" });
    return;
  }
  categories.splice(idx, 1);
  writeDb("categories.json", categories);
  res.json({ success: true, message: "Category deleted" });
});

export default router;
