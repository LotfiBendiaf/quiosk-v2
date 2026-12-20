-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "PassPlan" AS ENUM ('DECOUVERTE', 'ILLIMITE');

-- AlterTable
ALTER TABLE "AuthorProfile" ADD COLUMN     "imageAssetId" TEXT;

-- AlterTable
ALTER TABLE "Publication" ADD COLUMN     "coverAssetId" TEXT,
ADD COLUMN     "documentAssetId" TEXT,
ADD COLUMN     "previewAssetId" TEXT;

-- AlterTable
ALTER TABLE "PublicationIssue" ADD COLUMN     "coverAssetId" TEXT,
ADD COLUMN     "documentAssetId" TEXT,
ADD COLUMN     "previewAssetId" TEXT;

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "deliveryType" TEXT NOT NULL,
    "format" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PurchaseOrder" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "publicationId" TEXT,
    "issueId" TEXT,
    "plan" "PassPlan",
    "amountMinor" INTEGER NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmedAt" TIMESTAMP(3),
    "confirmedById" TEXT,

    CONSTRAINT "PurchaseOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReadingEntitlement" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "publicationId" TEXT,
    "issueId" TEXT,
    "orderId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReadingEntitlement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PassSubscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "plan" "PassPlan" NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PassSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReadingProgress" (
    "userId" TEXT NOT NULL,
    "publicationId" TEXT NOT NULL,
    "issueId" TEXT NOT NULL DEFAULT '',
    "page" INTEGER NOT NULL DEFAULT 1,
    "bookmarkPages" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReadingProgress_pkey" PRIMARY KEY ("userId","publicationId","issueId")
);

-- CreateIndex
CREATE UNIQUE INDEX "MediaAsset_publicId_key" ON "MediaAsset"("publicId");

-- CreateIndex
CREATE INDEX "PurchaseOrder_userId_createdAt_idx" ON "PurchaseOrder"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ReadingEntitlement_orderId_key" ON "ReadingEntitlement"("orderId");

-- CreateIndex
CREATE INDEX "ReadingEntitlement_userId_publicationId_issueId_idx" ON "ReadingEntitlement"("userId", "publicationId", "issueId");

-- CreateIndex
CREATE UNIQUE INDEX "PassSubscription_orderId_key" ON "PassSubscription"("orderId");

-- CreateIndex
CREATE INDEX "PassSubscription_userId_expiresAt_idx" ON "PassSubscription"("userId", "expiresAt");

-- CreateIndex
CREATE INDEX "ReadingProgress_updatedAt_idx" ON "ReadingProgress"("updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "AuthorProfile_imageAssetId_key" ON "AuthorProfile"("imageAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "Publication_coverAssetId_key" ON "Publication"("coverAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "Publication_documentAssetId_key" ON "Publication"("documentAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "Publication_previewAssetId_key" ON "Publication"("previewAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "PublicationIssue_coverAssetId_key" ON "PublicationIssue"("coverAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "PublicationIssue_documentAssetId_key" ON "PublicationIssue"("documentAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "PublicationIssue_previewAssetId_key" ON "PublicationIssue"("previewAssetId");

-- AddForeignKey
ALTER TABLE "AuthorProfile" ADD CONSTRAINT "AuthorProfile_imageAssetId_fkey" FOREIGN KEY ("imageAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_coverAssetId_fkey" FOREIGN KEY ("coverAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_documentAssetId_fkey" FOREIGN KEY ("documentAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_previewAssetId_fkey" FOREIGN KEY ("previewAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublicationIssue" ADD CONSTRAINT "PublicationIssue_coverAssetId_fkey" FOREIGN KEY ("coverAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublicationIssue" ADD CONSTRAINT "PublicationIssue_documentAssetId_fkey" FOREIGN KEY ("documentAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublicationIssue" ADD CONSTRAINT "PublicationIssue_previewAssetId_fkey" FOREIGN KEY ("previewAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "Publication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "PublicationIssue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReadingEntitlement" ADD CONSTRAINT "ReadingEntitlement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReadingEntitlement" ADD CONSTRAINT "ReadingEntitlement_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "Publication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReadingEntitlement" ADD CONSTRAINT "ReadingEntitlement_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "PublicationIssue"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReadingEntitlement" ADD CONSTRAINT "ReadingEntitlement_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "PurchaseOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassSubscription" ADD CONSTRAINT "PassSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PassSubscription" ADD CONSTRAINT "PassSubscription_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "PurchaseOrder"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReadingProgress" ADD CONSTRAINT "ReadingProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReadingProgress" ADD CONSTRAINT "ReadingProgress_publicationId_fkey" FOREIGN KEY ("publicationId") REFERENCES "Publication"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
