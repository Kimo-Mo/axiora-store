-- One delivery zone per governorate (FR-034).
--
-- Defensive dedupe first: seed data is already deduped, but an environment where
-- two zones were created for one governorate before this rule existed must not
-- fail the migration. Keep the lowest id (deterministic) and drop the extras.
DELETE FROM "ShippingZone" a
USING "ShippingZone" b
WHERE a."governorate" = b."governorate"
  AND a."id" > b."id";

CREATE UNIQUE INDEX "ShippingZone_governorate_key" ON "ShippingZone"("governorate");
