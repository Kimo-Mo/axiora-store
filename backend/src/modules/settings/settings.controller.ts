import type { Request, Response } from "express";
import * as settingsService from "./settings.service.js";

export async function list(_req: Request, res: Response): Promise<void> {
  const result = await settingsService.listSettings();
  res.status(200).json({ success: true, data: result });
}

export async function update(req: Request, res: Response): Promise<void> {
  const { key } = req.params;
  const { value } = req.body as { value: unknown };
  const setting = await settingsService.updateSetting(key, value);
  res.status(200).json({ success: true, data: setting });
}

/**
 * Public storefront projection. Unauthenticated by design and limited to the
 * registry's public keys — never a serialization of the Setting table, and
 * never a secret.
 */
export async function publicSettings(_req: Request, res: Response): Promise<void> {
  const result = await settingsService.getPublicSettings();
  res.status(200).json({ success: true, data: result });
}
