CREATE OR REPLACE FUNCTION prevent_audit_event_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'audit_event is append-only'
    USING ERRCODE = '55000';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER audit_event_update_guard
BEFORE UPDATE ON "audit_event"
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_event_mutation();
--> statement-breakpoint
CREATE TRIGGER audit_event_delete_guard
BEFORE DELETE ON "audit_event"
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_event_mutation();
--> statement-breakpoint
CREATE TRIGGER audit_event_truncate_guard
BEFORE TRUNCATE ON "audit_event"
FOR EACH STATEMENT
EXECUTE FUNCTION prevent_audit_event_mutation();
