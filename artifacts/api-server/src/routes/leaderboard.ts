import { Router, type IRouter, type Request, type Response } from "express";
import { readDb } from "../db/index.js";
import { authenticate, optionalAuth } from "../middleware/auth.js";

const router: IRouter = Router();

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  avatar: string | null;
  totalSpent: number;
  totalDiamonds: number;
  totalTransactions: number;
  badge: string | null;
}

interface Transaction {
  userId: string;
  username: string;
  diamonds: number;
  bonusDiamonds: number;
  total: number;
  status: string;
  createdAt: string;
}

interface UserRecord {
  id: string;
  username: string;
  avatar: string | null;
  totalSpent: number;
  totalTransactions: number;
}

function buildLeaderboard(
  txs: Transaction[],
  users: UserRecord[],
  limit: number
): LeaderboardEntry[] {
  const map = new Map<string, { totalSpent: number; totalDiamonds: number; totalTransactions: number }>();

  txs
    .filter((t) => t.status === "completed")
    .forEach((t) => {
      const existing = map.get(t.userId) ?? { totalSpent: 0, totalDiamonds: 0, totalTransactions: 0 };
      map.set(t.userId, {
        totalSpent: existing.totalSpent + t.total,
        totalDiamonds: existing.totalDiamonds + t.diamonds + t.bonusDiamonds,
        totalTransactions: existing.totalTransactions + 1,
      });
    });

  const badges = ["Diamond Legend", "Elite Player", "Gold Player", "Silver Warrior", "Bronze Soldier"];

  const entries: LeaderboardEntry[] = [];
  let rank = 1;
  for (const [userId, stats] of [...map.entries()].sort((a, b) => b[1].totalSpent - a[1].totalSpent)) {
    if (rank > limit) break;
    const user = users.find((u) => u.id === userId);
    entries.push({
      rank,
      userId,
      username: user?.username ?? "Unknown",
      avatar: user?.avatar ?? null,
      totalSpent: parseFloat(stats.totalSpent.toFixed(2)),
      totalDiamonds: stats.totalDiamonds,
      totalTransactions: stats.totalTransactions,
      badge: rank <= badges.length ? (badges[rank - 1] ?? null) : null,
    });
    rank++;
  }
  return entries;
}

router.get("/leaderboard", optionalAuth, (req: Request, res: Response) => {
  const period = String(req.query["period"] ?? "monthly");
  const limit = parseInt(String(req.query["limit"] ?? "50"), 10);

  const allTxs = readDb<Transaction>("transactions.json");
  const users = readDb<UserRecord>("users.json");

  const now = Date.now();
  let cutoff = 0;
  if (period === "daily") cutoff = now - 86400000;
  else if (period === "weekly") cutoff = now - 7 * 86400000;
  else if (period === "monthly") cutoff = now - 30 * 86400000;

  const filtered = period === "alltime" ? allTxs : allTxs.filter((t) => new Date(t.createdAt).getTime() >= cutoff);
  const entries = buildLeaderboard(filtered, users, limit);

  res.json({ success: true, data: entries });
});

router.get("/leaderboard/my-rank", authenticate, (req: Request, res: Response) => {
  const allTxs = readDb<Transaction>("transactions.json");
  const users = readDb<UserRecord>("users.json");
  const entries = buildLeaderboard(allTxs, users, 1000);
  const myEntry = entries.find((e) => e.userId === req.user!.id);

  if (!myEntry) {
    const user = users.find((u) => u.id === req.user!.id);
    res.json({
      success: true,
      data: {
        rank: entries.length + 1,
        userId: req.user!.id,
        username: user?.username ?? "Unknown",
        avatar: user?.avatar ?? null,
        totalSpent: 0,
        totalDiamonds: 0,
        totalTransactions: 0,
        badge: null,
      },
    });
    return;
  }

  res.json({ success: true, data: myEntry });
});

export default router;
