-- For a staff member who lost their authenticator and has no backup codes left.
-- First confirm who is asking through a channel other than that email account.
-- Usage:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -v email=staff@example.com \
--        -v admin_email=admin@example.com -f docs/ops/reset-mfa.sql
-- The person signs in with their password and sets up again at /account/security.

BEGIN;

CREATE TEMP TABLE target ON COMMIT DROP AS
  SELECT id FROM "user" WHERE lower(email) = lower(:'email') AND role IN ('ADMIN', 'REVIEWER');
CREATE TEMP TABLE actor ON COMMIT DROP AS
  SELECT id FROM "user" WHERE lower(email) = lower(:'admin_email') AND role = 'ADMIN';

-- Each line stops the script with "division by zero" unless exactly one account matches.
\echo 'Checking the staff account'
SELECT 1 / (count(*) = 1)::int AS staff_found FROM target;
\echo 'Checking the admin account'
SELECT 1 / (count(*) = 1)::int AS admin_found FROM actor;

DELETE FROM two_factor WHERE user_id IN (SELECT id FROM target);
DELETE FROM session WHERE user_id IN (SELECT id FROM target);
UPDATE "user" SET two_factor_enabled = false, updated_at = now() WHERE id IN (SELECT id FROM target);

INSERT INTO audit_event (id, actor_user_id, actor_role, action, entity_type, entity_id, subject_user_id, result, metadata)
  SELECT gen_random_uuid()::text, actor.id, 'ADMIN', 'MFA_DISABLED', 'user', target.id, target.id, 'SUCCESS',
         '{"method": "reset-mfa.sql"}'::jsonb
  FROM actor, target;

COMMIT;
