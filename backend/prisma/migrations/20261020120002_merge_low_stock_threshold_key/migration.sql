-- Merge the duplicate low-stock setting.
--
-- The inventory screen historically wrote `low_stock_threshold` while the seed
-- wrote `LOW_STOCK_THRESHOLD`. The canonical key is the seeded uppercase one;
-- carry any stray lowercase value over (normalizing the legacy
-- `{ threshold }` and bare-number shapes to the canonical bare integer the
-- settings registry stores) and retire the duplicate row. No other setting is
-- touched.

INSERT INTO "Setting" ("id", "key", "value", "updatedAt")
SELECT
  md5(random()::text || clock_timestamp()::text),
  'LOW_STOCK_THRESHOLD',
  CASE
    WHEN jsonb_typeof(s."value") = 'object'
      AND (s."value" ->> 'threshold') ~ '^[0-9]+(\.[0-9]+)?$'
      THEN to_jsonb(floor((s."value" ->> 'threshold')::numeric)::int)
    WHEN jsonb_typeof(s."value") = 'number'
      THEN to_jsonb(floor((s."value" #>> '{}')::numeric)::int)
    ELSE s."value"
  END,
  now()
FROM "Setting" s
WHERE s."key" = 'low_stock_threshold'
  AND NOT EXISTS (
    SELECT 1 FROM "Setting" c WHERE c."key" = 'LOW_STOCK_THRESHOLD'
  );

DELETE FROM "Setting" WHERE "key" = 'low_stock_threshold';
