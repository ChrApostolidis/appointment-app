-- Working hours moved from one row per day to one row per provider, but no
-- migration ever made that change. Databases that already have the new shape
-- are left as they are. Old rows are never deleted: the migration stops instead.
DO $$
BEGIN
	IF EXISTS (
		SELECT 1 FROM information_schema.columns
		WHERE table_schema = 'public'
			AND table_name = 'provider_working_hours'
			AND column_name IN ('id', 'day', 'start_time', 'end_time', 'enabled')
	) THEN
		IF EXISTS (SELECT 1 FROM "public"."provider_working_hours") THEN
			RAISE EXCEPTION 'provider_working_hours has rows in the old shape. Move or remove them, then run the migration again.';
		END IF;
		-- Dropping "id" also drops the old primary key.
		ALTER TABLE "public"."provider_working_hours"
			DROP COLUMN IF EXISTS "id",
			DROP COLUMN IF EXISTS "day",
			DROP COLUMN IF EXISTS "start_time",
			DROP COLUMN IF EXISTS "end_time",
			DROP COLUMN IF EXISTS "enabled";
	END IF;
END $$;
--> statement-breakpoint
ALTER TABLE "public"."provider_working_hours" ADD COLUMN IF NOT EXISTS "hours" jsonb NOT NULL;--> statement-breakpoint
DO $$
BEGIN
	IF NOT EXISTS (
		SELECT 1 FROM pg_constraint c
		JOIN pg_attribute a ON a.attrelid = c.conrelid AND c.conkey = ARRAY[a.attnum]
		WHERE c.conrelid = '"public"."provider_working_hours"'::regclass
			AND c.contype = 'p'
			AND a.attname = 'user_id'
	) THEN
		ALTER TABLE "public"."provider_working_hours" ADD PRIMARY KEY ("user_id");
	END IF;
END $$;
