BEGIN;
-- Schema for the pinned Better Auth 1.7.32 release with the two-factor and database rate-limit settings.
CREATE TABLE IF NOT EXISTS "user" (
 id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE,
 "emailVerified" boolean NOT NULL DEFAULT false, image text,
 "createdAt" timestamptz NOT NULL, "updatedAt" timestamptz NOT NULL,
 "twoFactorEnabled" boolean DEFAULT false
);
CREATE TABLE IF NOT EXISTS "session" (
 id text PRIMARY KEY, "expiresAt" timestamptz NOT NULL, token text NOT NULL UNIQUE,
 "createdAt" timestamptz NOT NULL, "updatedAt" timestamptz NOT NULL,
 "ipAddress" text, "userAgent" text, "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS ivi_session_user_idx ON "session"("userId");
CREATE TABLE IF NOT EXISTS "account" (
 id text PRIMARY KEY, "accountId" text NOT NULL, "providerId" text NOT NULL,
 "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
 "accessToken" text, "refreshToken" text, "idToken" text,
 "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz,
 scope text, password text, "createdAt" timestamptz NOT NULL, "updatedAt" timestamptz NOT NULL,
 UNIQUE("providerId","accountId")
);
CREATE INDEX IF NOT EXISTS ivi_account_user_idx ON "account"("userId");
CREATE TABLE IF NOT EXISTS "verification" (
 id text PRIMARY KEY, identifier text NOT NULL, value text NOT NULL,
 "expiresAt" timestamptz NOT NULL, "createdAt" timestamptz NOT NULL, "updatedAt" timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS ivi_verification_identifier_idx ON "verification"(identifier);
CREATE TABLE IF NOT EXISTS "twoFactor" (
 id text PRIMARY KEY, secret text NOT NULL, "backupCodes" text NOT NULL,
 "userId" text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
 verified boolean DEFAULT true, "failedVerificationCount" integer DEFAULT 0, "lockedUntil" timestamptz
);
CREATE INDEX IF NOT EXISTS ivi_factor_user_idx ON "twoFactor"("userId");
CREATE INDEX IF NOT EXISTS ivi_factor_secret_idx ON "twoFactor"(secret);
CREATE TABLE IF NOT EXISTS "rateLimit" (
 id text PRIMARY KEY, key text NOT NULL UNIQUE, count integer NOT NULL, "lastRequest" bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS staff_access (
 user_id text PRIMARY KEY REFERENCES "user"(id),
 email text NOT NULL UNIQUE, display_name text NOT NULL,
 role text NOT NULL CHECK(role IN ('owner','finance','programmes','reviewer')),
 active boolean NOT NULL DEFAULT true,
 mfa_activated_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS ivi_single_owner_idx ON staff_access(role) WHERE role='owner';
CREATE TABLE IF NOT EXISTS staff_invitations (
 email text PRIMARY KEY, role text NOT NULL CHECK(role IN ('finance','programmes','reviewer')),
 token_hash text NOT NULL UNIQUE, invited_by text NOT NULL REFERENCES staff_access(user_id),
 created_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL,
 claimed_at timestamptz
);
CREATE TABLE IF NOT EXISTS staff_audit (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor_id text NOT NULL REFERENCES staff_access(user_id),
 action text NOT NULL, target text NOT NULL, detail text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ivi_staff_audit_date_idx ON staff_audit(created_at DESC);
CREATE OR REPLACE FUNCTION record_staff_mfa_activation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW."twoFactorEnabled" IS DISTINCT FROM OLD."twoFactorEnabled" THEN
  UPDATE staff_access SET mfa_activated_at=CASE WHEN NEW."twoFactorEnabled" THEN clock_timestamp() ELSE NULL END
    WHERE user_id=NEW.id;
 END IF;
 RETURN NEW;
END;
$$;
CREATE OR REPLACE TRIGGER ivi_staff_mfa_activation AFTER UPDATE OF "twoFactorEnabled" ON "user"
 FOR EACH ROW EXECUTE FUNCTION record_staff_mfa_activation();
COMMIT;
