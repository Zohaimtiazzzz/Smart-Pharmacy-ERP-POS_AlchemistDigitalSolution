-- Adds a free-text note to the stock movement log (used by adjustments and seed data).
-- Kept as a migration so db/schema.sql from Phase 1 stays unchanged.
ALTER TABLE inventory_transactions ADD COLUMN IF NOT EXISTS note TEXT;
