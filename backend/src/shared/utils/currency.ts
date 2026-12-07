/**
 * Convert monetary decimal or floating-point values to standard 2-decimal
 * rounded numbers at DTO boundaries (research.md D-10).
 */
export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Fixed 2-decimal money string at DTO boundaries (review S3). Accepts
 * Prisma `Decimal`, numbers or numeric strings so every serializer in the
 * codebase shares one exact format: `round2`, then a fixed-point render.
 */
export function moneyString(value: number | string | { toString(): string }): string {
  return round2(Number(value)).toFixed(2);
}
