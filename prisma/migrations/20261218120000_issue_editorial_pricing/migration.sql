-- Existing issue rows are reviewed before migration; the verified development target has zero.
-- Refuse an unexpected data set rather than inventing slugs, classifications or prices.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM "PublicationIssue") THEN
    RAISE EXCEPTION 'PublicationIssue contains rows; classify and price them explicitly before this migration';
  END IF;
END $$;
ALTER TABLE "PublicationIssue" ADD COLUMN "slug" TEXT NOT NULL;
ALTER TABLE "PublicationIssue" ADD COLUMN "description" TEXT;
ALTER TABLE "PublicationIssue" ADD COLUMN "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT';
ALTER TABLE "PublicationIssue" ADD COLUMN "accessClass" "AccessClass" NOT NULL;
ALTER TABLE "PublicationIssue" ADD COLUMN "priceMinor" INTEGER;
ALTER TABLE "PublicationIssue" ADD COLUMN "currency" VARCHAR(3);
ALTER TABLE "PublicationIssue" ADD COLUMN "publishedAt" TIMESTAMP(3);
ALTER TABLE "PublicationIssue" ADD CONSTRAINT "PublicationIssue_publicationId_slug_key" UNIQUE ("publicationId", "slug");
CREATE INDEX "PublicationIssue_status_editionDate_idx" ON "PublicationIssue"("status", "editionDate");
CREATE INDEX "PublicationIssue_publicationId_status_editionDate_idx" ON "PublicationIssue"("publicationId", "status", "editionDate");
ALTER TABLE "PublicationIssue" ADD CONSTRAINT "PublicationIssue_price_check" CHECK (("accessClass" = 'FREE' AND "priceMinor" IS NULL AND "currency" IS NULL) OR ("accessClass" = 'PAID' AND "priceMinor" > 0 AND "currency" = 'DZD'));
CREATE OR REPLACE FUNCTION quiosk_issue_parent_check() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM "Publication" WHERE id = NEW."publicationId" AND type = 'BOOK') THEN
    RAISE EXCEPTION 'Standalone books cannot have editions';
  END IF;
  IF NEW."accessClass" = 'PAID' AND EXISTS (SELECT 1 FROM "Publication" WHERE id = NEW."publicationId" AND type = 'PRESS') THEN
    RAISE EXCEPTION 'Daily press editions must remain free';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER "PublicationIssue_parent_check" BEFORE INSERT OR UPDATE ON "PublicationIssue" FOR EACH ROW EXECUTE FUNCTION quiosk_issue_parent_check();
