CREATE TABLE "role_candidate" (
	"id" text PRIMARY KEY NOT NULL,
	"job_requirement_id" text NOT NULL,
	"candidate_id" text NOT NULL,
	"stage" text DEFAULT 'ADDED' NOT NULL,
	"added_by_user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "role_candidate" ADD CONSTRAINT "role_candidate_job_requirement_id_job_requirement_id_fk" FOREIGN KEY ("job_requirement_id") REFERENCES "public"."job_requirement"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_candidate" ADD CONSTRAINT "role_candidate_candidate_id_candidate_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."candidate"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_candidate" ADD CONSTRAINT "role_candidate_added_by_user_id_user_id_fk" FOREIGN KEY ("added_by_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "role_candidate_uidx" ON "role_candidate" USING btree ("job_requirement_id","candidate_id");