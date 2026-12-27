-- Removes one candidate's personal data for a deletion request. This cannot be undone.
-- Read docs/runbook.md (section "Deletion request") first. Take a backup before running it.
-- Usage:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -v email=candidate@example.com \
--        -v admin_email=admin@example.com -f docs/ops/anonymise-candidate.sql
-- It prints the CV storage keys. Delete those files after it succeeds.

BEGIN;

CREATE TEMP TABLE target ON COMMIT DROP AS
  SELECT id, email FROM "user" WHERE lower(email) = lower(:'email') AND role = 'CANDIDATE';
CREATE TEMP TABLE actor ON COMMIT DROP AS
  SELECT id FROM "user" WHERE lower(email) = lower(:'admin_email') AND role = 'ADMIN';

-- Each line stops the script with "division by zero" unless exactly one account matches.
\echo 'Checking the candidate account'
SELECT 1 / (count(*) = 1)::int AS candidate_found FROM target;
\echo 'Checking the admin account'
SELECT 1 / (count(*) = 1)::int AS admin_found FROM actor;

\echo 'CV files to delete from storage:'
SELECT d.storage_key FROM candidate_document d
  JOIN candidate c ON c.id = d.candidate_id
  JOIN target t ON t.id = c.user_id;

-- Cascades to profile versions, skills, evidence, documents, CV parse results,
-- role pipeline entries, reviews, shortlist items and employer feedback.
DELETE FROM candidate WHERE user_id IN (SELECT id FROM target);

DELETE FROM session WHERE user_id IN (SELECT id FROM target);
DELETE FROM two_factor WHERE user_id IN (SELECT id FROM target);
DELETE FROM account WHERE user_id IN (SELECT id FROM target);
DELETE FROM verification
  WHERE value IN (SELECT id FROM target)
     OR lower(identifier) IN (SELECT lower(email) FROM target);
DELETE FROM invitation WHERE lower(email) IN (SELECT lower(email) FROM target);
DELETE FROM leads WHERE lower(email) IN (SELECT lower(email) FROM target);

-- Consent history and data requests are kept as records, without free text.
UPDATE consent_record SET withdrawn_at = now()
  WHERE user_id IN (SELECT id FROM target) AND withdrawn_at IS NULL;
UPDATE data_request SET details = '[removed]', resolution_note = '', updated_at = now()
  WHERE user_id IN (SELECT id FROM target);

-- The user row stays because audit events point to it.
UPDATE "user" SET
  name = 'Deleted user',
  email = 'deleted+' || id || '@invalid.example',
  email_verified = false,
  image = NULL,
  two_factor_enabled = false,
  updated_at = now()
  WHERE id IN (SELECT id FROM target);

INSERT INTO audit_event (id, actor_user_id, actor_role, action, entity_type, entity_id, subject_user_id, result, metadata)
  SELECT gen_random_uuid()::text, actor.id, 'ADMIN', 'DATA_DELETED', 'user', target.id, target.id, 'SUCCESS',
         '{"method": "anonymise-candidate.sql"}'::jsonb
  FROM actor, target;

COMMIT;
