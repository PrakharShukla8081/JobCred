-- Read-only checks. Run daily: psql "$DATABASE_URL" -f docs/ops/health-checks.sql
\echo 'Failed or stuck emails (last 24 hours)'
SELECT template, status, error, count(*) FROM notification
  WHERE status IN ('FAILED', 'PENDING') AND created_at > now() - interval '24 hours'
  GROUP BY template, status, error;

\echo 'CV parsing: failed, or pending for over 10 minutes (last 24 hours)'
SELECT status, count(*) FROM cv_parse
  WHERE created_at > now() - interval '24 hours'
    AND (status = 'FAILED' OR (status = 'PENDING' AND updated_at < now() - interval '10 minutes'))
  GROUP BY status;

\echo 'Unfinished data requests (oldest first)'
SELECT id, type, status, created_at FROM data_request
  WHERE status IN ('OPEN', 'IN_PROGRESS') ORDER BY created_at;

\echo 'Denied or failed audit events (last 24 hours)'
SELECT action, result, count(*) FROM audit_event
  WHERE result <> 'SUCCESS' AND created_at > now() - interval '24 hours'
  GROUP BY action, result;

\echo 'Account and data changes worth a look (last 24 hours)'
SELECT action, count(*) FROM audit_event
  WHERE action IN ('USER_ROLE_CHANGED', 'CV_DOWNLOADED', 'REPORT_EXPORTED', 'DATA_DELETED')
    AND created_at > now() - interval '24 hours'
  GROUP BY action;

\echo 'New leads (last 24 hours). An alert is sent only when LEADS_NOTIFY_EMAIL is set.'
SELECT type, count(*) FROM leads WHERE created_at > now() - interval '24 hours' GROUP BY type;

\echo 'Staff accounts without two-step sign-in'
SELECT role, email FROM "user" WHERE role IN ('ADMIN', 'REVIEWER') AND two_factor_enabled = false;
