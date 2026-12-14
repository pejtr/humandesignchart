-- Cloudflare D1: Partner Lifetime VIP entitlement (Human Design Mapa).
-- Additive only. NEVER drop, rename, truncate or migrate existing tables.
-- Apply manually to the existing bound D1 database.
-- HUMAN GATE: confirm the production D1 binding and backup/checkpoint first.
--
-- Partner VIP is granted by email (PARTNER_VIP_EMAIL env var), never hardcoded.
-- The email is stored as a SHA-256 hash to avoid keeping PII in plaintext.
-- Idempotent: re-running is safe (INSERT OR IGNORE / INSERT OR REPLACE).

CREATE TABLE IF NOT EXISTS hd_partner_vip (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email_hash TEXT NOT NULL UNIQUE,
  email_domain TEXT NOT NULL,
  granted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  granted_by TEXT NOT NULL DEFAULT 'manual_partner_config',
  notes TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1))
);

CREATE INDEX IF NOT EXISTS idx_hd_partner_vip_email_hash ON hd_partner_vip(email_hash);
CREATE INDEX IF NOT EXISTS idx_hd_partner_vip_active ON hd_partner_vip(is_active);

-- Optional audit log for partner VIP grants (read-only for operators).
CREATE TABLE IF NOT EXISTS hd_partner_vip_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email_hash TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('GRANT','REVOKE','VERIFY')),
  actor TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  details TEXT
);

CREATE INDEX IF NOT EXISTS idx_hd_partner_vip_audit_hash ON hd_partner_vip_audit(email_hash);
