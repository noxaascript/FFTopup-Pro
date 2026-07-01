import { Router, type IRouter, type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb, findById, paginate } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface NewsArticle {
  id: string;
  title: string;
  excerpt: string | null;
  content: string;
  imageUrl: string | null;
  category: string;
  authorId: string;
  authorName: string;
  status: string;
  views: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

router.get("/news", (req: Request, res: Response) => {
  const page = parseInt(String(req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(req.query["limit"] ?? "10"), 10);
  const category = String(req.query["category"] ?? "");

  let articles = readDb<NewsArticle>("news.json").filter(
    (a) => a.status === "published"
  );
  if (category) articles = articles.filter((a) => a.category === category);
  articles.sort((a, b) => {
    const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return dateB - dateA;
  });

  res.json({ success: true, data: paginate(articles, page, limit) });
});

router.post("/news", authenticate, requireAdmin, (req: Request, res: Response) => {
  const now = new Date().toISOString();
  const b = req.body as Partial<NewsArticle>;
  const article: NewsArticle = {
    id: uuidv4(),
    title: b.title ?? "",
    excerpt: b.excerpt ?? null,
    content: b.content ?? "",
    imageUrl: b.imageUrl ?? null,
    category: b.category ?? "news",
    authorId: req.user!.id,
    authorName: "Admin",
    status: b.status ?? "published",
    views: 0,
    publishedAt: b.status === "published" ? now : (b.publishedAt ?? null),
    createdAt: now,
    updatedAt: now,
  };
  const articles = readDb<NewsArticle>("news.json");
  articles.push(article);
  writeDb("news.json", articles);
  res.status(201).json({ success: true, data: article });
});

router.get("/news/:id", (req: Request, res: Response) => {
  const articles = readDb<NewsArticle>("news.json");
  const idx = articles.findIndex((a) => a.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Article not found" });
    return;
  }
  articles[idx]!.views += 1;
  writeDb("news.json", articles);
  res.json({ success: true, data: articles[idx]! });
});

router.patch("/news/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const articles = readDb<NewsArticle>("news.json");
  const idx = articles.findIndex((a) => a.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Article not found" });
    return;
  }
  Object.assign(articles[idx]!, req.body, { updatedAt: new Date().toISOString() });
  writeDb("news.json", articles);
  res.json({ success: true, data: articles[idx]! });
});

router.delete("/news/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const articles = readDb<NewsArticle>("news.json");
  const idx = articles.findIndex((a) => a.id === String(req.params["id"]));
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Article not found" });
    return;
  }
  articles.splice(idx, 1);
  writeDb("news.json", articles);
  res.json({ success: true, message: "Article deleted" });
});

export default router;
