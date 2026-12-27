CREATE TABLE "pilot_billing" (
	"id" text PRIMARY KEY NOT NULL,
	"job_requirement_id" text NOT NULL,
	"organization_id" text NOT NULL,
	"fee_inr" integer NOT NULL,
	"invoice_reference" varchar(80) DEFAULT '' NOT NULL,
	"status" text DEFAULT 'NOT_INVOICED' NOT NULL,
	"updated_by_user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pilot_billing" ADD CONSTRAINT "pilot_billing_job_requirement_id_job_requirement_id_fk" FOREIGN KEY ("job_requirement_id") REFERENCES "public"."job_requirement"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pilot_billing" ADD CONSTRAINT "pilot_billing_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pilot_billing" ADD CONSTRAINT "pilot_billing_updated_by_user_id_user_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "pilot_billing_role_uidx" ON "pilot_billing" USING btree ("job_requirement_id");