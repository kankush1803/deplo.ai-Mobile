-- AlterTable
ALTER TABLE "Deployment" ADD COLUMN     "branch" TEXT,
ADD COLUMN     "commitMsg" TEXT,
ADD COLUMN     "commitSha" TEXT,
ADD COLUMN     "durationMs" INTEGER,
ADD COLUMN     "externalId" TEXT,
ADD COLUMN     "inspectorUrl" TEXT,
ADD COLUMN     "provider" TEXT;

-- AlterTable
ALTER TABLE "DeploymentLog" ADD COLUMN     "externalId" TEXT;

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "externalId" TEXT,
ADD COLUMN     "framework" TEXT,
ADD COLUMN     "provider" TEXT,
ADD COLUMN     "repoUrl" TEXT;

-- AlterTable
ALTER TABLE "ProviderConnection" DROP COLUMN "accessToken",
ADD COLUMN     "accountName" TEXT,
ADD COLUMN     "encryptedToken" TEXT NOT NULL,
ADD COLUMN     "lastError" TEXT,
ADD COLUMN     "lastSyncedAt" TIMESTAMP(3),
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'active',
ADD COLUMN     "teamId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Deployment_userId_provider_externalId_key" ON "Deployment"("userId", "provider", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "DeploymentLog_deploymentId_externalId_key" ON "DeploymentLog"("deploymentId", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "Project_userId_provider_externalId_key" ON "Project"("userId", "provider", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "ProviderConnection_userId_provider_key" ON "ProviderConnection"("userId", "provider");

