-- CreateEnum
CREATE TYPE "ExecutionStatus" AS ENUM ('Successful', 'Failed', 'Needs review', 'Running');

-- CreateEnum
CREATE TYPE "ExecutionStepStatus" AS ENUM ('Successful', 'Failed', 'Needs review', 'Running', 'Skipped');

-- CreateEnum
CREATE TYPE "ExceptionSeverity" AS ENUM ('Critical', 'High', 'Medium', 'Low');

-- CreateEnum
CREATE TYPE "ExceptionStatus" AS ENUM ('Open', 'In Review', 'Resolved', 'Rejected');

-- CreateEnum
CREATE TYPE "ReviewDecisionType" AS ENUM ('Approved', 'Rejected');

-- CreateTable
CREATE TABLE "workspaces" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "workspaces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workflows" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "publicId" VARCHAR(100) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "description" TEXT NOT NULL,
    "monitoringEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "workflows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "executions" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "workflowId" UUID NOT NULL,
    "publicId" VARCHAR(100) NOT NULL,
    "status" "ExecutionStatus" NOT NULL,
    "startedAt" TIMESTAMPTZ(3) NOT NULL,
    "completedAt" TIMESTAMPTZ(3),
    "durationMs" INTEGER,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "executions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "execution_steps" (
    "id" UUID NOT NULL,
    "executionId" UUID NOT NULL,
    "stepKey" VARCHAR(100) NOT NULL,
    "position" INTEGER NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "description" TEXT NOT NULL,
    "status" "ExecutionStepStatus" NOT NULL,
    "durationMs" INTEGER,
    "output" TEXT,

    CONSTRAINT "execution_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exceptions" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "workflowId" UUID NOT NULL,
    "executionId" UUID NOT NULL,
    "publicId" VARCHAR(100) NOT NULL,
    "title" VARCHAR(240) NOT NULL,
    "description" TEXT NOT NULL,
    "severity" "ExceptionSeverity" NOT NULL,
    "status" "ExceptionStatus" NOT NULL DEFAULT 'Open',
    "assignedReviewer" VARCHAR(160),
    "detectedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMPTZ(3),
    "confidenceScore" DECIMAL(3,2) NOT NULL,
    "originalCustomerMessage" TEXT NOT NULL,
    "originalAiResponse" TEXT NOT NULL,

    CONSTRAINT "exceptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_decisions" (
    "id" UUID NOT NULL,
    "exceptionId" UUID NOT NULL,
    "decision" "ReviewDecisionType" NOT NULL,
    "correctedResponse" TEXT NOT NULL,
    "reviewerNotes" TEXT NOT NULL,
    "reviewerName" VARCHAR(160) NOT NULL,
    "reviewedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_decisions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workspace_preferences" (
    "id" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "timeZone" VARCHAR(100) NOT NULL DEFAULT 'UTC',
    "dateFormat" VARCHAR(20) NOT NULL DEFAULT 'MM/DD/YYYY',
    "defaultPriority" "ExceptionSeverity" NOT NULL DEFAULT 'High',
    "requireReviewerNotes" BOOLEAN NOT NULL DEFAULT false,
    "showCompletedExceptions" BOOLEAN NOT NULL DEFAULT true,
    "notifyNewExceptions" BOOLEAN NOT NULL DEFAULT true,
    "notifyFailedExecutions" BOOLEAN NOT NULL DEFAULT true,
    "notifyReviewCompleted" BOOLEAN NOT NULL DEFAULT true,
    "notifyDailySummary" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "workspace_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "workspaces_slug_key" ON "workspaces"("slug");

-- CreateIndex
CREATE INDEX "workflows_workspaceId_name_idx" ON "workflows"("workspaceId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "workflows_workspaceId_publicId_key" ON "workflows"("workspaceId", "publicId");

-- CreateIndex
CREATE UNIQUE INDEX "workflows_id_workspaceId_key" ON "workflows"("id", "workspaceId");

-- CreateIndex
CREATE INDEX "executions_workflowId_startedAt_idx" ON "executions"("workflowId", "startedAt");

-- CreateIndex
CREATE INDEX "executions_workspaceId_startedAt_idx" ON "executions"("workspaceId", "startedAt");

-- CreateIndex
CREATE INDEX "executions_status_startedAt_idx" ON "executions"("status", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "executions_workspaceId_publicId_key" ON "executions"("workspaceId", "publicId");

-- CreateIndex
CREATE UNIQUE INDEX "executions_id_workflowId_workspaceId_key" ON "executions"("id", "workflowId", "workspaceId");

-- CreateIndex
CREATE UNIQUE INDEX "execution_steps_executionId_position_key" ON "execution_steps"("executionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "execution_steps_executionId_stepKey_key" ON "execution_steps"("executionId", "stepKey");

-- CreateIndex
CREATE INDEX "exceptions_workflowId_detectedAt_idx" ON "exceptions"("workflowId", "detectedAt");

-- CreateIndex
CREATE INDEX "exceptions_workspaceId_status_severity_idx" ON "exceptions"("workspaceId", "status", "severity");

-- CreateIndex
CREATE INDEX "exceptions_detectedAt_idx" ON "exceptions"("detectedAt");

-- CreateIndex
CREATE UNIQUE INDEX "exceptions_workspaceId_publicId_key" ON "exceptions"("workspaceId", "publicId");

-- CreateIndex
CREATE UNIQUE INDEX "exceptions_executionId_workflowId_workspaceId_key" ON "exceptions"("executionId", "workflowId", "workspaceId");

-- CreateIndex
CREATE UNIQUE INDEX "review_decisions_exceptionId_key" ON "review_decisions"("exceptionId");

-- CreateIndex
CREATE UNIQUE INDEX "workspace_preferences_workspaceId_key" ON "workspace_preferences"("workspaceId");

-- AddForeignKey
ALTER TABLE "workflows" ADD CONSTRAINT "workflows_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "executions" ADD CONSTRAINT "executions_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "executions" ADD CONSTRAINT "executions_workflowId_workspaceId_fkey" FOREIGN KEY ("workflowId", "workspaceId") REFERENCES "workflows"("id", "workspaceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "execution_steps" ADD CONSTRAINT "execution_steps_executionId_fkey" FOREIGN KEY ("executionId") REFERENCES "executions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exceptions" ADD CONSTRAINT "exceptions_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exceptions" ADD CONSTRAINT "exceptions_workflowId_workspaceId_fkey" FOREIGN KEY ("workflowId", "workspaceId") REFERENCES "workflows"("id", "workspaceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exceptions" ADD CONSTRAINT "exceptions_executionId_workflowId_workspaceId_fkey" FOREIGN KEY ("executionId", "workflowId", "workspaceId") REFERENCES "executions"("id", "workflowId", "workspaceId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_decisions" ADD CONSTRAINT "review_decisions_exceptionId_fkey" FOREIGN KEY ("exceptionId") REFERENCES "exceptions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workspace_preferences" ADD CONSTRAINT "workspace_preferences_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
