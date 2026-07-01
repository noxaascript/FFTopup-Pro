import { Router, type IRouter, type Request, type Response } from "express";
import { readSingle, writeSingle } from "../db/index.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router: IRouter = Router();

interface Settings {
  siteName: string;
  siteDescription: string;
  logoUrl: string | null;
  maintenanceMode: boolean;
  maintenanceMessage: string | null;
  maxTopupPerDay: number;
  supportEmail: string;
  supportWhatsapp: string | null;
  currency: string;
  currencySymbol: string;
  timezone: string;
  updatedAt: string;
}

const DEFAULT_SETTINGS: Settings = {
  siteName: "FFTopup Pro",
  siteDescription: "The fastest and safest Free Fire diamond top-up platform",
  logoUrl: null,
  maintenanceMode: false,
  maintenanceMessage: null,
  maxTopupPerDay: 10,
  supportEmail: "support@fftopup.pro",
  supportWhatsapp: null,
  currency: "MYR",
  currencySymbol: "RM",
  timezone: "Asia/Kuala_Lumpur",
  updatedAt: new Date().toISOString(),
};

router.get("/settings", (_req: Request, res: Response) => {
  const settings = readSingle<Settings>("settings.json", DEFAULT_SETTINGS);
  res.json({ success: true, data: settings });
});

router.patch("/settings", authenticate, requireAdmin, (req: Request, res: Response) => {
  const current = readSingle<Settings>("settings.json", DEFAULT_SETTINGS);
  const updated: Settings = {
    ...current,
    ...(req.body as Partial<Settings>),
    updatedAt: new Date().toISOString(),
  };
  writeSingle("settings.json", updated);
  res.json({ success: true, data: updated });
});

export default router;
