-- Makes the first ADMIN on a hosted database (for example Neon). Later reviewers are added at /admin/team.
-- 1. Sign up on the site as a candidate, verify the email, leave the profile empty.
-- 2. Replace EMAIL_HERE, check that the right branch and database are selected, then run this once.
-- It must report 1 row. 0 rows: wrong email, email not verified, or not a plain candidate account.
WITH promoted AS (
  UPDATE "user" SET role = 'ADMIN', updated_at = now()
  WHERE email = lower('EMAIL_HERE') AND email_verified AND role = 'CANDIDATE'
    AND NOT EXISTS (SELECT 1 FROM candidate WHERE candidate.user_id = "user".id)
  RETURNING id
)
INSERT INTO audit_event (id, actor_user_id, actor_role, action, entity_type, entity_id, subject_user_id, result, metadata)
SELECT gen_random_uuid()::text, id, 'ADMIN', 'USER_ROLE_CHANGED', 'user', id, id, 'SUCCESS', '{"newRole":"ADMIN","method":"manual-sql"}'::jsonb
FROM promoted;
