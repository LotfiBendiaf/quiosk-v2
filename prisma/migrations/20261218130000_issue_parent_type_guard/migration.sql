CREATE OR REPLACE FUNCTION quiosk_publication_issue_type_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.type = 'BOOK' AND EXISTS (SELECT 1 FROM "PublicationIssue" WHERE "publicationId" = NEW.id) THEN
    RAISE EXCEPTION 'A publication with editions cannot become a standalone book';
  END IF;
  IF NEW.type = 'PRESS' AND EXISTS (SELECT 1 FROM "PublicationIssue" WHERE "publicationId" = NEW.id AND "accessClass" = 'PAID') THEN
    RAISE EXCEPTION 'Press titles cannot have paid editions';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER "Publication_issue_type_guard" BEFORE UPDATE OF type ON "Publication" FOR EACH ROW EXECUTE FUNCTION quiosk_publication_issue_type_guard();
