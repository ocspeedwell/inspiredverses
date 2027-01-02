BEGIN;
ALTER TABLE ministry_enquiries ADD COLUMN IF NOT EXISTS staff_mail_status text NOT NULL DEFAULT 'not_configured' CHECK (staff_mail_status IN ('not_configured','pending','accepted','failed','rate_limited'));
ALTER TABLE ministry_enquiries ADD COLUMN IF NOT EXISTS visitor_mail_status text NOT NULL DEFAULT 'not_configured' CHECK (visitor_mail_status IN ('not_configured','pending','accepted','failed','rate_limited'));
ALTER TABLE ministry_enquiries ADD COLUMN IF NOT EXISTS mail_attempted_at timestamptz;
COMMIT;
