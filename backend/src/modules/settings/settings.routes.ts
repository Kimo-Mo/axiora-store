import { Router } from "express";
import { asyncHandler } from "../../shared/middleware/asyncHandler.js";
import { validate } from "../../shared/middleware/validate.js";
import * as controller from "./settings.controller.js";
import { settingKeyParamSchema, updateSettingBodySchema } from "./settings.schemas.js";

/**
 * Admin settings API (mounted at `/api/v1/admin/settings` inside the admin
 * router, so `requireAuth` + `requireAdmin` already apply).
 *
 * The keys are fixed by the settings registry: there is deliberately no POST
 * (PATCH upserts a registered key that has no row yet) and no DELETE (a
 * setting is neutralized by editing its value, never removed).
 */
export const adminSettingsRouter = Router();

adminSettingsRouter.get("/", asyncHandler(controller.list));

adminSettingsRouter.patch(
  "/:key",
  validate({ params: settingKeyParamSchema, body: updateSettingBodySchema }),
  asyncHandler(controller.update),
);

/**
 * Public storefront settings (mounted at `/api/v1/settings`). Allow-list only —
 * the registry's public keys — and no session required.
 */
export const publicSettingsRouter = Router();

publicSettingsRouter.get("/public", asyncHandler(controller.publicSettings));
