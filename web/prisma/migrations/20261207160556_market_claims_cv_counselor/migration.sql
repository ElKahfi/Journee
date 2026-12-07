-- CreateEnum
CREATE TYPE "Importance" AS ENUM ('required', 'plus');

-- CreateEnum
CREATE TYPE "RequirementBasis" AS ENUM ('market', 'assumption');

-- CreateEnum
CREATE TYPE "ClaimSource" AS ENUM ('cv', 'self', 'counselor');

-- CreateEnum
CREATE TYPE "CvStatus" AS ENUM ('review', 'confirmed', 'failed');

-- CreateEnum
CREATE TYPE "ChatRole" AS ENUM ('user', 'assistant');

-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN     "alsoHelps" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "UserCareer" ADD COLUMN     "roleLevelId" TEXT;

-- CreateTable
CREATE TABLE "RoleLevel" (
    "id" TEXT NOT NULL,
    "careerId" TEXT NOT NULL,
    "market" TEXT NOT NULL DEFAULT 'ID',
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "dataVersion" TEXT NOT NULL,
    "salary" JSONB,

    CONSTRAINT "RoleLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkillRequirement" (
    "roleLevelId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "importance" "Importance" NOT NULL,
    "basis" "RequirementBasis" NOT NULL,
    "sources" JSONB NOT NULL,

    CONSTRAINT "SkillRequirement_pkey" PRIMARY KEY ("roleLevelId","skillId")
);

-- CreateTable
CREATE TABLE "SkillClaim" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "source" "ClaimSource" NOT NULL,
    "note" TEXT,
    "cvUploadId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SkillClaim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CvUpload" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "storageKey" TEXT,
    "textSource" TEXT NOT NULL,
    "status" "CvStatus" NOT NULL,
    "provider" TEXT,
    "extracted" JSONB,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmedAt" TIMESTAMP(3),

    CONSTRAINT "CvUpload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CounselorMemory" (
    "userId" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "facts" JSONB NOT NULL DEFAULT '[]',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CounselorMemory_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "ChatRole" NOT NULL,
    "content" TEXT NOT NULL,
    "suggestedClaims" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RoleLevel_careerId_market_slug_key" ON "RoleLevel"("careerId", "market", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "SkillClaim_userId_skillId_source_key" ON "SkillClaim"("userId", "skillId", "source");

-- CreateIndex
CREATE INDEX "CvUpload_userId_idx" ON "CvUpload"("userId");

-- CreateIndex
CREATE INDEX "ChatMessage_userId_createdAt_idx" ON "ChatMessage"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "UserCareer" ADD CONSTRAINT "UserCareer_roleLevelId_fkey" FOREIGN KEY ("roleLevelId") REFERENCES "RoleLevel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoleLevel" ADD CONSTRAINT "RoleLevel_careerId_fkey" FOREIGN KEY ("careerId") REFERENCES "Career"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillRequirement" ADD CONSTRAINT "SkillRequirement_roleLevelId_fkey" FOREIGN KEY ("roleLevelId") REFERENCES "RoleLevel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillRequirement" ADD CONSTRAINT "SkillRequirement_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillClaim" ADD CONSTRAINT "SkillClaim_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillClaim" ADD CONSTRAINT "SkillClaim_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillClaim" ADD CONSTRAINT "SkillClaim_cvUploadId_fkey" FOREIGN KEY ("cvUploadId") REFERENCES "CvUpload"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CvUpload" ADD CONSTRAINT "CvUpload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CounselorMemory" ADD CONSTRAINT "CounselorMemory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
