import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export type LicenseTier = 'standard' | 'agency' | 'enterprise';

export interface IssuedLicenseRecord {
  id: string;
  keyPreview: string;
  domain: string;
  tier: LicenseTier;
  holderName: string;
  holderEmail: string;
  issuedAt: string;
  expiresAt: string | null;
  status: 'active' | 'revoked';
}

interface LicensePayloadV1 {
  v: 1;
  id: string;
  d: string;
  t: LicenseTier;
  e: number; // unix seconds, 0 = lifetime
  h: string; // sha256(email).slice(0, 8)
}

export interface VerifyLicenseResult {
  valid: boolean;
  reason?: string;
  licenseId?: string;
  tier?: LicenseTier;
  boundDomain?: string;
  expiresAt?: string | null;
}

const TIER_CODE_MAP: Record<LicenseTier, string> = {
  standard: 'STD',
  agency: 'AGN',
  enterprise: 'ENT'
};

const CODE_TIER_MAP: Record<string, LicenseTier> = {
  STD: 'standard',
  AGN: 'agency',
  ENT: 'enterprise'
};

export function normalizeDomain(input: string): string {
  const raw = String(input || '').trim().toLowerCase();
  if (!raw) return '';
  if (raw === '*') return '*';
  let cleaned = raw
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .split('?')[0]
    .split('#')[0];
  // Strip port if not IPv6 bracket
  if (!cleaned.startsWith('[')) {
    cleaned = cleaned.split(':')[0];
  }
  if (cleaned.startsWith('www.')) {
    cleaned = cleaned.slice(4);
  }
  return cleaned;
}

export function matchDomain(boundDomain: string, currentDomain: string): boolean {
  const bound = normalizeDomain(boundDomain);
  const current = normalizeDomain(currentDomain);
  if (!bound) return false;
  if (bound === '*') return true;
  if (!current) return false;
  if (bound.startsWith('*.')) {
    const suffix = bound.slice(2);
    return current === suffix || current.endsWith(`.${suffix}`);
  }
  return bound === current;
}

const VENDOR_PUBLIC_FILE = path.resolve(process.cwd(), 'server', 'vendor-public.pem');

export function hasVendorSigningCapability(dataDir: string): boolean {
  if ((process.env.WORKSHOP_VENDOR_PRIVATE_KEY || '').trim().includes('BEGIN PRIVATE KEY')) {
    return true;
  }
  return fs.existsSync(path.join(dataDir, '.vendor-private.pem'));
}

export function ensureVendorKeyPair(dataDir: string): { hasPrivateKey: boolean; publicKeyPem: string | null } {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const privFile = path.join(dataDir, '.vendor-private.pem');
  const serverDir = path.dirname(VENDOR_PUBLIC_FILE);
  if (!fs.existsSync(serverDir)) {
    fs.mkdirSync(serverDir, { recursive: true });
  }

  // Never overwrite an existing buyer public key if private key is absent (buyer deployment!)
  if (fs.existsSync(VENDOR_PUBLIC_FILE) && !fs.existsSync(privFile)) {
    return {
      hasPrivateKey: hasVendorSigningCapability(dataDir),
      publicKeyPem: fs.readFileSync(VENDOR_PUBLIC_FILE, 'utf8')
    };
  }

  // Generate fresh Ed25519 keypair for the platform owner on first run
  if (!fs.existsSync(privFile)) {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519', {
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
    });
    fs.writeFileSync(privFile, privateKey, { encoding: 'utf8', mode: 0o600 });
    try {
      fs.chmodSync(privFile, 0o600);
    } catch {
      // ignore on non-POSIX filesystems
    }
    fs.writeFileSync(VENDOR_PUBLIC_FILE, publicKey, 'utf8');
    return { hasPrivateKey: true, publicKeyPem: publicKey };
  }

  // Private key exists; ensure public key matches and is written to server/vendor-public.pem
  const privPem = fs.readFileSync(privFile, 'utf8');
  let pubPem = fs.existsSync(VENDOR_PUBLIC_FILE) ? fs.readFileSync(VENDOR_PUBLIC_FILE, 'utf8') : '';
  if (!pubPem) {
    const derivedPub = crypto.createPublicKey(privPem).export({ type: 'spki', format: 'pem' }) as string;
    fs.writeFileSync(VENDOR_PUBLIC_FILE, derivedPub, 'utf8');
    pubPem = derivedPub;
  }
  return { hasPrivateKey: true, publicKeyPem: pubPem };
}

function getVendorPrivateKey(dataDir: string): string {
  const fromEnv = (process.env.WORKSHOP_VENDOR_PRIVATE_KEY || '').trim();
  if (fromEnv.includes('BEGIN PRIVATE KEY')) {
    return fromEnv;
  }
  ensureVendorKeyPair(dataDir);
  const privFile = path.join(dataDir, '.vendor-private.pem');
  if (!fs.existsSync(privFile)) {
    throw new Error('Vendor signing private key is not present on this installation.');
  }
  return fs.readFileSync(privFile, 'utf8');
}

function getVendorPublicKey(): string | null {
  const fromEnv = (process.env.WORKSHOP_PUBLIC_KEY || '').trim();
  if (fromEnv.includes('BEGIN PUBLIC KEY')) {
    return fromEnv;
  }
  if (fs.existsSync(VENDOR_PUBLIC_FILE)) {
    return fs.readFileSync(VENDOR_PUBLIC_FILE, 'utf8');
  }
  return null;
}

export function getVendorSecret(dataDir: string): string | null {
  const fromEnv = (process.env.WORKSHOP_VENDOR_KEY || '').trim();
  if (fromEnv.length >= 16) return fromEnv;
  const keyFile = path.join(dataDir, '.vendor-master.key');
  if (fs.existsSync(keyFile)) {
    const existing = fs.readFileSync(keyFile, 'utf8').trim();
    if (existing.length >= 32) return existing;
  }
  return null;
}

function signLegacyHmac(payloadB64U: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(payloadB64U)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
}

export function generateLicenseKey(
  params: {
    domain: string;
    tier: LicenseTier;
    holderName: string;
    holderEmail: string;
    validityDays?: number;
  },
  dataDir: string
): { licenseKey: string; record: IssuedLicenseRecord } {
  const normalized = normalizeDomain(params.domain || '*');
  if (!normalized) {
    throw new Error('A valid domain or wildcard (*) is required.');
  }
  const tier: LicenseTier = ['standard', 'agency', 'enterprise'].includes(params.tier)
    ? params.tier
    : 'enterprise';
  const holderEmail = String(params.holderEmail || 'owner@workshop-it.com').trim().toLowerCase();
  const holderName = String(params.holderName || 'Licensed Owner').trim();
  const licenseId = `LIC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  const days = Number(params.validityDays || 0);
  const expiresEpoch = days > 0 ? Math.floor(Date.now() / 1000) + Math.round(days * 86400) : 0;

  const payload: LicensePayloadV1 = {
    v: 1,
    id: licenseId,
    d: normalized,
    t: tier,
    e: expiresEpoch,
    h: crypto.createHash('sha256').update(holderEmail).digest('hex').slice(0, 8)
  };

  const payloadB64U = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const privateKeyPem = getVendorPrivateKey(dataDir);
  const sigHex = crypto.sign(null, Buffer.from(payloadB64U, 'utf8'), privateKeyPem).toString('hex').toUpperCase();
  const tierCode = TIER_CODE_MAP[tier];
  const licenseKey = `WSIT-${tierCode}-${payloadB64U}-${sigHex}`;

  const keyPreview = `${licenseKey.slice(0, 14)}••••${licenseKey.slice(-6)}`;
  const record: IssuedLicenseRecord = {
    id: licenseId,
    keyPreview,
    domain: normalized,
    tier,
    holderName,
    holderEmail,
    issuedAt: new Date().toISOString(),
    expiresAt: expiresEpoch > 0 ? new Date(expiresEpoch * 1000).toISOString() : null,
    status: 'active'
  };

  return { licenseKey, record };
}

export function verifyLicenseKey(
  rawKey: string,
  currentDomain: string,
  dataDir: string,
  revokedIds: string[] = []
): VerifyLicenseResult {
  const trimmed = String(rawKey || '').trim();
  if (!trimmed) {
    return { valid: false, reason: 'Activation key is required.' };
  }

  const parts = trimmed.split('-');
  if (parts.length < 4 || parts[0] !== 'WSIT') {
    return { valid: false, reason: 'Malformed activation key format. Expected WSIT-<TIER>-<PAYLOAD>-<SIG>.' };
  }

  const tierCode = parts[1];
  const providedSig = parts[parts.length - 1];
  const payloadB64U = parts.slice(2, -1).join('-');
  const expectedTier = CODE_TIER_MAP[tierCode];
  if (!expectedTier || !payloadB64U || !providedSig) {
    return { valid: false, reason: 'Invalid activation key structure or tier signature.' };
  }

  let signatureVerified = false;
  if (/^[A-F0-9]{128}$/i.test(providedSig)) {
    const publicKeyPem = getVendorPublicKey() || ensureVendorKeyPair(dataDir).publicKeyPem;
    if (publicKeyPem) {
      try {
        signatureVerified = crypto.verify(
          null,
          Buffer.from(payloadB64U, 'utf8'),
          publicKeyPem,
          Buffer.from(providedSig, 'hex')
        );
      } catch {
        signatureVerified = false;
      }
    }
  } else if (/^[A-F0-9]{16}$/i.test(providedSig)) {
    const legacySecret = getVendorSecret(dataDir);
    if (legacySecret) {
      const expectedSig = signLegacyHmac(payloadB64U, legacySecret);
      const providedBuf = Buffer.from(providedSig.toUpperCase(), 'utf8');
      const expectedBuf = Buffer.from(expectedSig, 'utf8');
      signatureVerified =
        providedBuf.length === expectedBuf.length && crypto.timingSafeEqual(providedBuf, expectedBuf);
    }
  }

  if (!signatureVerified) {
    return { valid: false, reason: 'Activation key signature check failed. Key is invalid or forged.' };
  }

  let payload: LicensePayloadV1;
  try {
    payload = JSON.parse(Buffer.from(payloadB64U, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, reason: 'Corrupted activation key payload.' };
  }

  if (payload.v !== 1 || !payload.id || !payload.d || payload.t !== expectedTier) {
    return { valid: false, reason: 'Unsupported or mismatched license payload.' };
  }

  if (revokedIds.includes(payload.id)) {
    return { valid: false, reason: `License ${payload.id} has been revoked by the vendor.` };
  }

  if (payload.e > 0 && Math.floor(Date.now() / 1000) > payload.e) {
    return {
      valid: false,
      reason: `License ${payload.id} expired on ${new Date(payload.e * 1000).toISOString().slice(0, 10)}.`
    };
  }

  if (!matchDomain(payload.d, currentDomain)) {
    return {
      valid: false,
      reason: `License ${payload.id} is bound to "${payload.d}" and cannot be activated on "${normalizeDomain(currentDomain)}".`
    };
  }

  return {
    valid: true,
    licenseId: payload.id,
    tier: payload.t,
    boundDomain: payload.d,
    expiresAt: payload.e > 0 ? new Date(payload.e * 1000).toISOString() : null
  };
}

export function sanitizeTablePrefix(raw: string): string {
  const cleaned = String(raw || 'wsit_').replace(/[^a-zA-Z0-9_]/g, '');
  if (!cleaned) return 'wsit_';
  return /^[0-9]/.test(cleaned) ? `t_${cleaned}` : cleaned;
}

export function buildSqlSchema(engine: 'postgres' | 'mysql', rawPrefix: string): string {
  const p = sanitizeTablePrefix(rawPrefix);
  const autoInc = engine === 'postgres' ? 'SERIAL PRIMARY KEY' : 'INT AUTO_INCREMENT PRIMARY KEY';
  const jsonType = engine === 'postgres' ? 'JSONB' : 'JSON';
  const tsDefault = engine === 'postgres' ? 'TIMESTAMPTZ NOT NULL DEFAULT NOW()' : 'TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP';
  const boolType = engine === 'postgres' ? 'BOOLEAN' : 'TINYINT(1)';

  return `-- Workshop iT ERP & CMS Database Schema (${engine.toUpperCase()})
-- Generated cleanly by Workshop iT Installer
-- Table Prefix: ${p}

CREATE TABLE IF NOT EXISTS ${p}install_meta (
  id ${autoInc},
  license_id VARCHAR(64) NOT NULL,
  license_tier VARCHAR(32) NOT NULL,
  bound_domain VARCHAR(255) NOT NULL,
  installed_domain VARCHAR(255) NOT NULL,
  installed_at ${tsDefault}
);

CREATE TABLE IF NOT EXISTS ${p}admin_users (
  id ${autoInc},
  first_name VARCHAR(120) NOT NULL,
  last_name VARCHAR(120) NOT NULL DEFAULT '',
  username VARCHAR(120) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(80) NOT NULL DEFAULT 'Administrator',
  super_user ${boolType} NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'activated',
  last_login ${tsDefault}
);

CREATE TABLE IF NOT EXISTS ${p}site_settings (
  setting_key VARCHAR(120) PRIMARY KEY,
  setting_value ${jsonType} NOT NULL,
  updated_at ${tsDefault}
);

CREATE TABLE IF NOT EXISTS ${p}cms_records (
  id VARCHAR(80) PRIMARY KEY,
  collection_name VARCHAR(80) NOT NULL,
  payload ${jsonType} NOT NULL,
  enabled ${boolType} NOT NULL DEFAULT 1,
  updated_at ${tsDefault}
);

CREATE TABLE IF NOT EXISTS ${p}erp_ledger (
  id VARCHAR(80) PRIMARY KEY,
  entry_date VARCHAR(32) NOT NULL,
  entry_type VARCHAR(32) NOT NULL,
  category VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  account_name VARCHAR(120) NOT NULL,
  amount DECIMAL(14,2) NOT NULL DEFAULT 0,
  reference_code VARCHAR(80) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'cleared'
);

CREATE TABLE IF NOT EXISTS ${p}erp_orders (
  id VARCHAR(80) PRIMARY KEY,
  order_number VARCHAR(80) NOT NULL UNIQUE,
  customer_name VARCHAR(180) NOT NULL,
  channel VARCHAR(40) NOT NULL,
  payment_method VARCHAR(40) NOT NULL,
  total_amount DECIMAL(14,2) NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'completed',
  line_items ${jsonType} NOT NULL,
  created_at ${tsDefault}
);

CREATE TABLE IF NOT EXISTS ${p}issued_licenses (
  id VARCHAR(64) PRIMARY KEY,
  key_preview VARCHAR(120) NOT NULL,
  bound_domain VARCHAR(255) NOT NULL,
  tier VARCHAR(32) NOT NULL,
  holder_name VARCHAR(180) NOT NULL,
  holder_email VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  issued_at ${tsDefault},
  expires_at VARCHAR(64) NULL
);

CREATE TABLE IF NOT EXISTS ${p}audit_logs (
  id VARCHAR(80) PRIMARY KEY,
  actor VARCHAR(180) NOT NULL,
  action VARCHAR(255) NOT NULL,
  target VARCHAR(255) NOT NULL,
  created_at ${tsDefault}
);
`;
}
