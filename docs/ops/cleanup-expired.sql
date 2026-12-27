-- Deletes rows that are only useful for a short time. Safe to run weekly.
BEGIN;
DELETE FROM session WHERE expires_at < now();
DELETE FROM verification WHERE expires_at < now();
-- last_request is in milliseconds. Keys contain IP addresses, so old rows should not pile up.
DELETE FROM rate_limit WHERE last_request < (extract(epoch FROM now() - interval '1 day') * 1000)::bigint;
COMMIT;
