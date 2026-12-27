CREATE TABLE "candidate_document" (
	"id" text PRIMARY KEY NOT NULL,
	"candidate_id" text NOT NULL,
	"storage_key" text NOT NULL,
	"original_name" varchar(200) NOT NULL,
	"mime_type" varchar(120) NOT NULL,
	"size_bytes" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "candidate_document" ADD CONSTRAINT "candidate_document_candidate_id_candidate_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "public"."candidate"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "candidate_document_candidate_idx" ON "candidate_document" USING btree ("candidate_id","created_at");