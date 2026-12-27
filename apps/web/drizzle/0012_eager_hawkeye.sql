CREATE TABLE "employer_feedback" (
	"id" text PRIMARY KEY NOT NULL,
	"shortlist_item_id" text NOT NULL,
	"organization_id" text NOT NULL,
	"author_user_id" text NOT NULL,
	"stage" text NOT NULL,
	"comment" varchar(1000) DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "employer_feedback" ADD CONSTRAINT "employer_feedback_shortlist_item_id_shortlist_item_id_fk" FOREIGN KEY ("shortlist_item_id") REFERENCES "public"."shortlist_item"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employer_feedback" ADD CONSTRAINT "employer_feedback_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "employer_feedback" ADD CONSTRAINT "employer_feedback_author_user_id_user_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "employer_feedback_item_idx" ON "employer_feedback" USING btree ("shortlist_item_id","created_at");