BEGIN;
CREATE TABLE IF NOT EXISTS giving_intents (
  reference text PRIMARY KEY,
  donor_name text NOT NULL CHECK (char_length(donor_name) BETWEEN 2 AND 160),
  donor_email text NOT NULL CHECK (char_length(donor_email) <= 254),
  anonymous boolean NOT NULL DEFAULT false,
  project text NOT NULL CHECK (project IN ('general','project-freeman','redemption-wings','harmony-shelters')),
  amount_minor bigint NOT NULL CHECK (amount_minor BETWEEN 100000 AND 1000000000),
  currency text NOT NULL DEFAULT 'NGN' CHECK (currency = 'NGN'),
  mode text NOT NULL CHECK (mode IN ('test','live')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified')),
  provider_transaction_id text UNIQUE,
  provider_fee_minor bigint CHECK (provider_fee_minor >= 0),
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'verified' OR (provider_transaction_id IS NOT NULL AND verified_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS giving_intents_status_created_idx ON giving_intents (mode,status,created_at DESC);
CREATE TABLE IF NOT EXISTS ministry_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  email text NOT NULL CHECK (char_length(email) <= 254),
  interest text NOT NULL CHECK (char_length(interest) BETWEEN 1 AND 100),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 3000),
  state text NOT NULL DEFAULT 'new' CHECK (state IN ('new','reviewed','closed')),
  consent_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ministry_enquiries_created_idx ON ministry_enquiries (created_at DESC);
CREATE TABLE IF NOT EXISTS request_limits (
  scope text NOT NULL,
  subject_hash text NOT NULL,
  window_start timestamptz NOT NULL,
  hits integer NOT NULL DEFAULT 1 CHECK (hits > 0),
  PRIMARY KEY (scope,subject_hash,window_start)
);
COMMIT;
