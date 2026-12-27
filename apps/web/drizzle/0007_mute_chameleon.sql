CREATE TYPE "public"."data_request_status" AS ENUM('OPEN', 'IN_PROGRESS', 'COMPLETED', 'REJECTED');--> statement-breakpoint
CREATE TABLE "data_request" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"details" varchar(2000) NOT NULL,
	"status" "data_request_status" DEFAULT 'OPEN' NOT NULL,
	"resolution_note" varchar(1000) DEFAULT '' NOT NULL,
	"handled_by_user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "data_request" ADD CONSTRAINT "data_request_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_request" ADD CONSTRAINT "data_request_handled_by_user_id_user_id_fk" FOREIGN KEY ("handled_by_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "data_request_unfinished_uidx" ON "data_request" USING btree ("user_id","type") WHERE "data_request"."status" in ('OPEN', 'IN_PROGRESS');--> statement-breakpoint
CREATE INDEX "data_request_status_created_idx" ON "data_request" USING btree ("status","created_at");