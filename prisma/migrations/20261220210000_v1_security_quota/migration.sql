ALTER TABLE "Publication" ADD COLUMN "subscriptionEligible" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "PublicationIssue" ADD COLUMN "subscriptionEligible" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "MediaAsset" ADD COLUMN "ownerId" TEXT, ADD COLUMN "purpose" TEXT;
ALTER TABLE "PurchaseOrder" ADD COLUMN "paymentVerification" TEXT;
CREATE TABLE "PassReading" ("subscriptionId" TEXT NOT NULL, "contentId" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "PassReading_pkey" PRIMARY KEY ("subscriptionId", "contentId"));
ALTER TABLE "PassReading" ADD CONSTRAINT "PassReading_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "PassSubscription"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
