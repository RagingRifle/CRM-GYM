ALTER TABLE "CommunicationMessage" ADD COLUMN "branchId" TEXT;
UPDATE "CommunicationAutomationRule" SET "enabled" = false, "channel" = 'in_app' WHERE "channel" <> 'in_app';
