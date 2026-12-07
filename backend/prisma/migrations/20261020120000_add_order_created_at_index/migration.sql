-- Admin order list sorts by createdAt DESC and filters an inclusive date range.
-- Without this index, both the page read and the count degrade to a full scan
-- once the store accumulates orders (FR-004, SC-002).
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");
