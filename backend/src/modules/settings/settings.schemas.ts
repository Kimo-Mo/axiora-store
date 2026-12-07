import { z } from "zod";

/**
 * Route-level schemas for the settings API. The value itself is validated
 * against the registry's per-key Zod schema inside the settings service,
 * because which schema applies depends on the `:key` parameter.
 */

/** URL key parameter: letters, digits or underscores, 2–64 characters. */
export const settingKeyParamSchema = z.object({
  key: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z][A-Za-z0-9_]{1,63}$/,
      "Setting key must be 2–64 characters: letters, digits or underscores only",
    ),
});

/**
 * PATCH body envelope. `.strict()` so a typo'd field is a 400 rather than a
 * silently ignored one; the `value` is validated against the key's registry
 * schema (unknown keys never reach validation — they are a 404).
 */
export const updateSettingBodySchema = z
  .object({
    value: z.unknown(),
  })
  .strict();
