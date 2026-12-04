import path from 'path';
import { fileURLToPath } from 'url';
import { generateLicenseKey, LicenseTier } from '../server/licensing';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');

function readArg(flag: string, fallback = ''): string {
  const args = process.argv.slice(2);
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1]) {
    return args[idx + 1];
  }
  const prefixed = args.find((a) => a.startsWith(`${flag}=`));
  if (prefixed) {
    return prefixed.slice(flag.length + 1);
  }
  return fallback;
}

const domain = readArg('--domain', '*');
const tierRaw = readArg('--tier', 'enterprise').toLowerCase();
const tier: LicenseTier = ['standard', 'agency', 'enterprise'].includes(tierRaw)
  ? (tierRaw as LicenseTier)
  : 'enterprise';
const email = readArg('--email', 'admin@workshop-it.com');
const holder = readArg('--holder', 'Workshop iT Licensed Owner');
const daysRaw = readArg('--days', '0');
const validityDays = Number.isFinite(Number(daysRaw)) ? Math.max(0, Number(daysRaw)) : 0;

const { licenseKey, record } = generateLicenseKey(
  {
    domain,
    tier,
    holderName: holder,
    holderEmail: email,
    validityDays
  },
  DATA_DIR
);

console.log('\n=== Workshop iT Activation Key Generated ===');
console.log(`License ID   : ${record.id}`);
console.log(`Tier         : ${record.tier.toUpperCase()}`);
console.log(`Bound Domain : ${record.domain}`);
console.log(`Holder       : ${record.holderName} <${record.holderEmail}>`);
console.log(`Expires      : ${record.expiresAt || 'Lifetime (No Expiry)'}`);
console.log(`Activation   : ${licenseKey}`);
console.log('============================================\n');
