CREATE TYPE "public"."lead_type" AS ENUM('employer_pilot', 'contact', 'partnership');--> statement-breakpoint
CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "lead_type" NOT NULL,
	"name" varchar(120) NOT NULL,
	"email" varchar(254) NOT NULL,
	"company" varchar(160) NOT NULL,
	"organization" varchar(160) NOT NULL,
	"role_to_hire" varchar(160),
	"partnership_type" varchar(80),
	"message" text DEFAULT '' NOT NULL,
	"consent_to_contact" boolean DEFAULT false NOT NULL,
	"consent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$
BEGIN
	IF to_regclass('public.pilot_requests') IS NOT NULL THEN
		INSERT INTO "leads" (
			"id",
			"type",
			"name",
			"email",
			"company",
			"organization",
			"role_to_hire",
			"partnership_type",
			"message",
			"consent_to_contact",
			"consent_at",
			"created_at"
		)
		SELECT
			"id",
			'employer_pilot'::"lead_type",
			"name",
			"work_email",
			"company",
			'',
			"role_to_hire",
			NULL,
			"message",
			false,
			NULL,
			"created_at"
		FROM "pilot_requests"
		ON CONFLICT ("id") DO NOTHING;

		DROP TABLE "pilot_requests";
	END IF;
END $$;
