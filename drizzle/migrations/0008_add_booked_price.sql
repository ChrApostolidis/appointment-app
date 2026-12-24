ALTER TABLE "appointments" ADD COLUMN "service_price" integer;--> statement-breakpoint
UPDATE "appointments" SET "service_price" = "services"."price"
FROM "services"
WHERE "appointments"."service_id" = "services"."id" AND "appointments"."service_price" IS NULL;
