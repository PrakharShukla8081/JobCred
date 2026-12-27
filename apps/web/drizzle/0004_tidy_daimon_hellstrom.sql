CREATE TYPE "public"."job_requirement_status" AS ENUM('DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'PAUSED', 'CLOSED');--> statement-breakpoint
CREATE TYPE "public"."role_rubric_source" AS ENUM('AI_PROPOSED', 'MANUAL', 'REVIEWER_EDITED');--> statement-breakpoint
CREATE TYPE "public"."role_rubric_status" AS ENUM('DRAFT', 'APPROVED', 'SUPERSEDED');--> statement-breakpoint
CREATE TABLE "job_requirement" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"created_by_user_id" text NOT NULL,
	"title" varchar(160) NOT NULL,
	"role_family" varchar(160) NOT NULL,
	"location_mode" varchar(80),
	"location" varchar(160),
	"experience_min" integer,
	"experience_max" integer,
	"employment_type" varchar(80),
	"description" text DEFAULT '' NOT NULL,
	"role_brief" text DEFAULT '' NOT NULL,
	"mandatory_requirements" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"status" "job_requirement_status" DEFAULT 'DRAFT' NOT NULL,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "role_rubric" (
	"id" text PRIMARY KEY NOT NULL,
	"job_requirement_id" text NOT NULL,
	"organization_id" text NOT NULL,
	"version" integer NOT NULL,
	"status" "role_rubric_status" DEFAULT 'DRAFT' NOT NULL,
	"skills" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"source" "role_rubric_source" NOT NULL,
	"ai_model" varchar(160),
	"prompt_version" varchar(80),
	"input_hash" varchar(128),
	"created_by_user_id" text NOT NULL,
	"approved_by_user_id" text,
	"approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "job_requirement" ADD CONSTRAINT "job_requirement_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_requirement" ADD CONSTRAINT "job_requirement_created_by_user_id_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_rubric" ADD CONSTRAINT "role_rubric_job_requirement_id_job_requirement_id_fk" FOREIGN KEY ("job_requirement_id") REFERENCES "public"."job_requirement"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_rubric" ADD CONSTRAINT "role_rubric_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_rubric" ADD CONSTRAINT "role_rubric_created_by_user_id_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_rubric" ADD CONSTRAINT "role_rubric_approved_by_user_id_user_id_fk" FOREIGN KEY ("approved_by_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "job_requirement_organization_status_idx" ON "job_requirement" USING btree ("organization_id","status");--> statement-breakpoint
CREATE INDEX "job_requirement_organization_created_idx" ON "job_requirement" USING btree ("organization_id","created_at");--> statement-breakpoint
CREATE INDEX "job_requirement_status_idx" ON "job_requirement" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "role_rubric_job_requirement_version_uidx" ON "role_rubric" USING btree ("job_requirement_id","version");--> statement-breakpoint
CREATE INDEX "role_rubric_organization_job_requirement_idx" ON "role_rubric" USING btree ("organization_id","job_requirement_id");--> statement-breakpoint
CREATE INDEX "role_rubric_status_idx" ON "role_rubric" USING btree ("status");