-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Exercise" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "stageId" TEXT,
    "interestSlug" TEXT NOT NULL,
    "templateKey" TEXT,
    "source" TEXT NOT NULL DEFAULT 'template',
    "title" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "learn" TEXT NOT NULL DEFAULT '',
    "steps" TEXT NOT NULL DEFAULT '[]',
    "createPrompt" TEXT NOT NULL DEFAULT '',
    "reflectPrompt" TEXT NOT NULL DEFAULT '',
    "hints" TEXT NOT NULL DEFAULT '[]',
    "durationMin" INTEGER NOT NULL DEFAULT 20,
    "phase" TEXT NOT NULL DEFAULT 'learn',
    "reflection" TEXT,
    "resultNote" TEXT,
    "resultUploadId" TEXT,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" DATETIME,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Exercise_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Exercise_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "RoadmapStage" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Exercise_resultUploadId_fkey" FOREIGN KEY ("resultUploadId") REFERENCES "Upload" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Exercise" ("completedAt", "createPrompt", "durationMin", "hints", "id", "interestSlug", "learn", "objective", "phase", "reflectPrompt", "reflection", "source", "stageId", "startedAt", "steps", "templateKey", "title", "updatedAt", "userId") SELECT "completedAt", "createPrompt", "durationMin", "hints", "id", "interestSlug", "learn", "objective", "phase", "reflectPrompt", "reflection", "source", "stageId", "startedAt", "steps", "templateKey", "title", "updatedAt", "userId" FROM "Exercise";
DROP TABLE "Exercise";
ALTER TABLE "new_Exercise" RENAME TO "Exercise";
CREATE INDEX "Exercise_userId_completedAt_idx" ON "Exercise"("userId", "completedAt");
CREATE INDEX "Exercise_templateKey_idx" ON "Exercise"("templateKey");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
