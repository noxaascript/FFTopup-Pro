import { Router, type IRouter, type Request, type Response } from "express";
import { readDb, writeDb, paginate } from "../db/index.js";
import { authenticate } from "../middleware/auth.js";

const router: IRouter = Router();

interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  link: string | null;
  createdAt: string;
}

router.get("/notifications/unread-count", authenticate, (req: Request, res: Response) => {
  const count = readDb<Notification>("notifications.json").filter(
    (n) => n.userId === req.user!.id && !n.read
  ).length;
  res.json({ success: true, data: { count } });
});

router.patch("/notifications/read-all", authenticate, (req: Request, res: Response) => {
  const notifications = readDb<Notification>("notifications.json");
  notifications.forEach((n) => {
    if (n.userId === req.user!.id) n.read = true;
  });
  writeDb("notifications.json", notifications);
  res.json({ success: true, message: "All notifications marked as read" });
});

router.get("/notifications", authenticate, (req: Request, res: Response) => {
  const page = parseInt(String(req.query["page"] ?? "1"), 10);
  const limit = parseInt(String(req.query["limit"] ?? "20"), 10);
  const unread = req.query["unread"] === "true";

  let notifications = readDb<Notification>("notifications.json").filter(
    (n) => n.userId === req.user!.id
  );
  if (unread) notifications = notifications.filter((n) => !n.read);
  notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ success: true, data: paginate(notifications, page, limit) });
});

router.patch("/notifications/:id/read", authenticate, (req: Request, res: Response) => {
  const notifications = readDb<Notification>("notifications.json");
  const idx = notifications.findIndex(
    (n) => n.id === String(req.params["id"]) && n.userId === req.user!.id
  );
  if (idx === -1) {
    res.status(404).json({ success: false, message: "Notification not found" });
    return;
  }
  notifications[idx]!.read = true;
  writeDb("notifications.json", notifications);
  res.json({ success: true, message: "Marked as read" });
});

export default router;
