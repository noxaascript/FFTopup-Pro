import { Router, type IRouter, type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb, findById, paginate } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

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

router.get("/products", (_req: Request, res: Response) => {
  const page = parseInt(String(_req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(_req.query["limit"] ?? "20"), 10);
  const categoryId = String(_req.query["categoryId"] ?? "");
  const search = String(_req.query["search"] ?? "").toLowerCase();
  const featured = _req.query["featured"];
  const status = String(_req.query["status"] ?? "");

  let products = readDb<Product>("products.json");

  if (categoryId) products = products.filter((p) => p.categoryId === categoryId);
  if (search) products = products.filter((p) => p.name.toLowerCase().includes(search));
  if (featured === "true") products = products.filter((p) => p.featured);
  if (status) products = products.filter((p) => p.status === status);
  else products = products.filter((p) => p.status === "active");

  res.json({ success: true, data: paginate(products, page, limit) });
});

router.post("/products", authenticate, requireAdmin, (req: Request, res: Response) => {
  const now = new Date().toISOString();
  const p = req.body as Partial<Product>;
  const product: Product = {
    id: uuidv4(),
    name: p.name ?? "",
    diamonds: p.diamonds ?? 0,
    bonusDiamonds: p.bonusDiamonds ?? 0,
    price: p.price ?? 0,
    originalPrice: p.originalPrice ?? null,
    discount: p.discount ?? null,
    categoryId: p.categoryId ?? "",
    categoryName: p.categoryName ?? null,
    badge: p.badge ?? null,
    featured: p.featured ?? false,
    popular: p.popular ?? false,
    status: p.status ?? "active",
    imageUrl: p.imageUrl ?? null,
    description: p.description ?? null,
    totalSales: 0,
    createdAt: now,
    updatedAt: now,
  };
  const products = readDb<Product>("products.json");
  products.push(product);
  writeDb("products.json", products);
  res.status(201).json({ success: true, data: product });
});

router.get("/products/featured/list", (_req: Request, res: Response) => {
  const products = readDb<Product>("products.json").filter(
    (p) => (p.featured || p.popular) && p.status === "active"
  );
  res.json({ success: true, data: products.slice(0, 8) });
});

router.get("/products/:id", (req: Request, res: Response) => {
  const product = findById<Product>("products.json", String(req.params["id"])!);
  if (!product) {
    res.status(404).json({ success: false, message: "Product not found" });
    return;
  }
  res.json({ success: true, data: product });
});

router.patch("/products/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const products = readDb<Product>("products.json");
  const idx = products.findIndex((p) => p.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Product not found" });
    return;
  }
  Object.assign(products[idx]!, req.body, { updatedAt: new Date().toISOString() });
  writeDb("products.json", products);
  res.json({ success: true, data: products[idx]! });
});

router.delete("/products/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const products = readDb<Product>("products.json");
  const idx = products.findIndex((p) => p.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Product not found" });
    return;
  }
  products.splice(idx, 1);
  writeDb("products.json", products);
  res.json({ success: true, message: "Product deleted" });
});

interface Review {
  id: string;
  productId: string;
  userId: string;
  username: string;
  avatar: string | null;
  rating: number;
  comment: string | null;
  createdAt: string;
}

router.get("/products/:id/reviews", (req: Request, res: Response) => {
  const reviews = readDb<Review>("reviews.json").filter(
    (r) => r.productId === String(req.params["id"])
  );
  res.json({ success: true, data: reviews });
});

export default router;
