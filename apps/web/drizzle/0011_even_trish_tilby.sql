CREATE TABLE "shortlist" (
	"id" text PRIMARY KEY NOT NULL,
	"job_requirement_id" text NOT NULL,
	"organization_id" text NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"approved_by_user_id" text,
	"approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shortlist_item" (
	"id" text PRIMARY KEY NOT NULL,
	"shortlist_id" text NOT NULL,
	"role_candidate_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "shortlist" ADD CONSTRAINT "shortlist_job_requirement_id_job_requirement_id_fk" FOREIGN KEY ("job_requirement_id") REFERENCES "public"."job_requirement"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortlist" ADD CONSTRAINT "shortlist_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortlist" ADD CONSTRAINT "shortlist_approved_by_user_id_user_id_fk" FOREIGN KEY ("approved_by_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortlist_item" ADD CONSTRAINT "shortlist_item_shortlist_id_shortlist_id_fk" FOREIGN KEY ("shortlist_id") REFERENCES "public"."shortlist"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shortlist_item" ADD CONSTRAINT "shortlist_item_role_candidate_id_role_candidate_id_fk" FOREIGN KEY ("role_candidate_id") REFERENCES "public"."role_candidate"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "shortlist_role_uidx" ON "shortlist" USING btree ("job_requirement_id");--> statement-breakpoint
CREATE UNIQUE INDEX "shortlist_item_uidx" ON "shortlist_item" USING btree ("shortlist_id","role_candidate_id");