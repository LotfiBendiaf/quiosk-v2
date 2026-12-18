-- A PostgreSQL CHECK accepts UNKNOWN; explicitly exclude nullable paid prices/currencies.
ALTER TABLE "PublicationIssue" DROP CONSTRAINT "PublicationIssue_price_check";
ALTER TABLE "PublicationIssue" ADD CONSTRAINT "PublicationIssue_price_check" CHECK (
  ("accessClass" = 'FREE' AND "priceMinor" IS NULL AND "currency" IS NULL)
  OR ("accessClass" = 'PAID' AND "priceMinor" IS NOT NULL AND "priceMinor" > 0 AND "currency" IS NOT NULL AND "currency" = 'DZD')
);
