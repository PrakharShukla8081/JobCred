# Task 1.2b Auth Verification

Database: `jobcred_migration_test` (throwaway local database)

## 1. Sign in before email verification

Result: A sign-in attempt by a dummy unverified user was rejected.

- HTTP status: `403 Forbidden`
- Error code: `EMAIL_NOT_VERIFIED`
- Result message: `Email not verified`

## 2. Dummy sign-up USER_CREATED audit row

A dummy sign-up created the following audit event:

- action: `USER_CREATED`
- actor_user_id: `zyXnUDc7Mgw4KwVZB3LWFiXr67mufFFJ`
- entity_type: `user`
- entity_id: `zyXnUDc7Mgw4KwVZB3LWFiXr67mufFFJ`
- subject_user_id: `zyXnUDc7Mgw4KwVZB3LWFiXr67mufFFJ`
- result: `SUCCESS`
- metadata: `{}`

## 3. Server-only promote-admin script

### Verified dummy user

Script output:

```text
Promoted dummy-candidate@example.invalid to ADMIN.
```

The user `dummy-candidate@example.invalid` was promoted successfully. This result was written as `USER_ROLE_CHANGED`.

### Unverified dummy user

Script output:

```text
Error: User email is not verified.
```

The unverified user's database role afterwards was:

- email: `dummy-unverified-final@example.invalid`
- role: `CANDIDATE`

The script did not create a `USER_ROLE_CHANGED` audit row for the unverified user because promotion was rejected.

## 4. USER_ROLE_CHANGED audit row

The audit row belongs to verified dummy user `dummy-candidate@example.invalid`.

- action: `USER_ROLE_CHANGED`
- actor_role: `ADMIN`
- entity_type: `user`
- entity_id: `r9iD1QDtDkruvceEIEi8r9r6a8OTFmxB`
- subject_user_id: `r9iD1QDtDkruvceEIEi8r9r6a8OTFmxB`
- result: `SUCCESS`
- metadata:
  - method: `server-only-script`
  - previousRole: `CANDIDATE`
  - newRole: `ADMIN`
