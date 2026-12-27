CREATE TABLE "cv_parse" (
	"id" text PRIMARY KEY NOT NULL,
	"document_id" text NOT NULL,
	"candidate_id" text NOT NULL,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"parser_version" varchar(40) NOT NULL,
	"result" jsonb,
	"confirmed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cv_parse" ADD CONSTRAINT "cv_parse_document_id_candidate_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."candidate_document"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cv_parse" ADD CONSTRAINT "cv_parse_candidate_id_candidate_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."candidate"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cv_parse_document_uidx" ON "cv_parse" USING btree ("document_id");