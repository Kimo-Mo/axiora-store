/**
 * Input-level counterparts of the backend settings registry schemas
 * (`backend/src/modules/settings/settings.registry.ts`). Form fields hold
 * strings; these predicates enforce the exact same rules the server applies:
 * money values are finite, non-negative amounts with at most 2 decimals, and
 * the low-stock threshold is a non-negative integer.
 */

/** Digits only, with at most 2 decimals — no sign, no exponent, no separators. */
export const MONEY_INPUT_PATTERN = /^\d+(?:\.\d{1,2})?$/;

/** Non-negative integer digits only. */
export const INTEGER_INPUT_PATTERN = /^\d+$/;

export function isValidMoneyInput(value: string): boolean {
  return MONEY_INPUT_PATTERN.test(value.trim());
}

export function isValidIntegerCountInput(value: string): boolean {
  return INTEGER_INPUT_PATTERN.test(value.trim());
}
