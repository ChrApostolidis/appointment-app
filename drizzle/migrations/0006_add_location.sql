-- Existing rows get Thessaloniki, the city the app showed before location was stored.
ALTER TABLE "customers" ADD COLUMN "location" varchar(100) DEFAULT 'Thessaloniki' NOT NULL;--> statement-breakpoint
ALTER TABLE "customers" ALTER COLUMN "location" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "providers" ADD COLUMN "location" varchar(100) DEFAULT 'Thessaloniki' NOT NULL;--> statement-breakpoint
ALTER TABLE "providers" ALTER COLUMN "location" DROP DEFAULT;
