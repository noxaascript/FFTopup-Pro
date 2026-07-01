import { Router, type IRouter, type Request, type Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { readDb, writeDb } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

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

interface UserRecord {
  id: string;
  username: string;
  avatar: string | null;
}

router.post("/reviews", authenticate, (req: Request, res: Response) => {
  const { productId, rating, comment } = req.body as {
    productId?: string;
    rating?: number;
    comment?: string;
  };

  if (!productId || !rating) {
    res.status(400).json({ success: false, message: "productId and rating are required" });
    return;
  }

  if (rating < 1 || rating > 5) {
    res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    return;
  }

  const users = readDb<UserRecord>("users.json");
  const user = users.find((u) => u.id === req.user!.id);

  const review: Review = {
    id: uuidv4(),
    productId,
    userId: req.user!.id,
    username: user?.username ?? "User",
    avatar: user?.avatar ?? null,
    rating,
    comment: comment ?? null,
    createdAt: new Date().toISOString(),
  };

  const reviews = readDb<Review>("reviews.json");
  reviews.push(review);
  writeDb("reviews.json", reviews);

  res.status(201).json({ success: true, data: review });
});

router.delete("/reviews/:id", authenticate, requireAdmin, (req: Request, res: Response) => {
  const reviews = readDb<Review>("reviews.json");
  const idx = reviews.findIndex((r) => r.id === req.params["id"]);
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Review not found" });
    return;
  }
  reviews.splice(idx, 1);
  writeDb("reviews.json", reviews);
  res.json({ success: true, message: "Review deleted" });
});

export default router;
