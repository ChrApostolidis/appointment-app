ALTER TABLE "appointments" ADD COLUMN "cancelled_by" varchar(20);--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "cancel_reason" varchar(200);