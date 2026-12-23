CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED');
ALTER TABLE "User" ADD COLUMN "accountStatus" "AccountStatus" NOT NULL DEFAULT 'ACTIVE', ADD COLUMN "suspendedAt" TIMESTAMP(3), ADD COLUMN "suspensionReason" TEXT;
ALTER TABLE "AuthorProfile" ADD COLUMN "reviewedAt" TIMESTAMP(3), ADD COLUMN "reviewedById" TEXT, ADD COLUMN "rejectionReason" TEXT;
CREATE INDEX "User_role_accountStatus_idx" ON "User"("role", "accountStatus");
CREATE INDEX "AuthorProfile_approvalStatus_createdAt_idx" ON "AuthorProfile"("approvalStatus", "createdAt");
