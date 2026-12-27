CREATE TABLE "reviewer_review" (
	"id" text PRIMARY KEY NOT NULL,
	"role_candidate_id" text NOT NULL,
	"reviewer_user_id" text NOT NULL,
	"rubric_version" integer NOT NULL,
	"ratings" jsonb NOT NULL,
	"summary" varchar(2000) NOT NULL,
	"match_snapshot" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "role_candidate" ADD COLUMN "assigned_reviewer_user_id" text;--> statement-breakpoint
ALTER TABLE "reviewer_review" ADD CONSTRAINT "reviewer_review_role_candidate_id_role_candidate_id_fk" FOREIGN KEY ("role_candidate_id") REFERENCES "public"."role_candidate"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviewer_review" ADD CONSTRAINT "reviewer_review_reviewer_user_id_user_id_fk" FOREIGN KEY ("reviewer_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reviewer_review_candidate_idx" ON "reviewer_review" USING btree ("role_candidate_id","created_at");--> statement-breakpoint
ALTER TABLE "role_candidate" ADD CONSTRAINT "role_candidate_assigned_reviewer_user_id_user_id_fk" FOREIGN KEY ("assigned_reviewer_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;