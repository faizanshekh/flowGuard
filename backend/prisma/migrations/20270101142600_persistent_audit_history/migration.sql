-- CreateEnum
CREATE TYPE "AuditEventType" AS ENUM ('ReviewApproved', 'ReviewRejected');

-- CreateTable
CREATE TABLE "audit_events" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "exceptionId" UUID NOT NULL,
    "eventType" "AuditEventType" NOT NULL,
    "previousStatus" "ExceptionStatus" NOT NULL,
    "resultingStatus" "ExceptionStatus" NOT NULL,
    "reviewerName" VARCHAR(160) NOT NULL,
    "reviewerNotes" TEXT NOT NULL,
    "correctedResponse" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "audit_events_workspaceId_createdAt_idx" ON "audit_events"("workspaceId", "createdAt");

-- CreateIndex
CREATE INDEX "audit_events_workspaceId_eventType_createdAt_idx" ON "audit_events"("workspaceId", "eventType", "createdAt");

-- CreateIndex
CREATE INDEX "audit_events_exceptionId_createdAt_idx" ON "audit_events"("exceptionId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "exceptions_id_workspaceId_key" ON "exceptions"("id", "workspaceId");

-- AddForeignKey
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_exceptionId_workspaceId_fkey" FOREIGN KEY ("exceptionId", "workspaceId") REFERENCES "exceptions"("id", "workspaceId") ON DELETE RESTRICT ON UPDATE CASCADE;
