import React, { useState } from 'react';
import {
  ShieldCheck,
  Database,
  KeyRound,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Server,
  ArrowRight,
  ArrowLeft,
  Lock,
  Loader2,
  FileCode2,
  Sparkles,
  Check
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export interface InstallStatusPayload {
  installed: boolean;
  mode?: 'owner-workspace' | 'licensed-buyer';
  canOwnerBypass?: boolean;
  currentDomain: string;
  protocol: string;
  nodeVersion: string;
  writableDataDir: boolean;
  hasExistingData: boolean;
  license: {
    licenseId: string;
    tier: string;
    boundDomain: string;
    installedDomain: string;
    installedAt: string;
    expiresAt: string | null;
  } | null;
  database: {
    engine: 'local' | 'postgres' | 'mysql';
    host?: string;
    port?: number;
    dbName?: string;
    prefix?: string;
  } | null;
}

interface InstallerWizardProps {
  status: InstallStatusPayload;
  onInstallationComplete: (redirectPath?: string) => void;
}

type WizardStep = 1 | 2 | 3 | 4 | 5;

export const InstallerWizard: React.FC<InstallerWizardProps> = ({
  status,
  onInstallationComplete
}) => {
  const [step, setStep] = useState<WizardStep>(1);

  // Step 2: License Activation
  const [licenseKey, setLicenseKey] = useState('');
  const [verifyingLicense, setVerifyingLicense] = useState(false);
  const [licenseError, setLicenseError] = useState('');
  const [verifiedLicense, setVerifiedLicense] = useState<{
    licenseId: string;
    tier: string;
    boundDomain: string;
    expiresAt: string | null;
  } | null>(null);

  // Step 3: Database Setup
  const [dbEngine, setDbEngine] = useState<'local' | 'postgres' | 'mysql'>('local');
  const [dbHost, setDbHost] = useState('127.0.0.1');
  const [dbPort, setDbPort] = useState('5432');
  const [dbName, setDbName] = useState('workshop_it_erp');
  const [dbUser, setDbUser] = useState('workshop_user');
  const [dbPassword, setDbPassword] = useState('');
  const [dbPrefix, setDbPrefix] = useState('wsit_');
  const [dbSsl, setDbSsl] = useState(false);
  const [testingDb, setTestingDb] = useState(false);
  const [dbTestResult, setDbTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Step 4: Domain & Super Admin Setup
  const defaultOrigin = typeof window !== 'undefined' ? window.location.origin : `https://${status.currentDomain}`;
  const [brandName, setBrandName] = useState('Workshop iT');
  const [siteTitle, setSiteTitle] = useState('Workshop iT — Enterprise Consulting & ERP Platform');
  const [domainUrl, setDomainUrl] = useState(defaultOrigin);
  const [supportEmail, setSupportEmail] = useState(`contact@${status.currentDomain === 'localhost' ? 'workshop-it.com' : status.currentDomain}`);
  const [currencyCode, setCurrencyCode] = useState('USD');
  const [currencySymbol, setCurrencySymbol] = useState('$');
  const [seedMode, setSeedMode] = useState<'demo' | 'clean'>('demo');

  const [firstName, setFirstName] = useState('Primary');
  const [lastName, setLastName] = useState('Administrator');
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminEmail, setAdminEmail] = useState(`admin@${status.currentDomain === 'localhost' ? 'workshop-it.com' : status.currentDomain}`);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');

  const [installing, setInstalling] = useState(false);
  const [installError, setInstallError] = useState('');
  const [completedInfo, setCompletedInfo] = useState<{
    licenseId: string;
    installedDomain: string;
    dbEngine: string;
    sqlSchemaFile?: string;
  } | null>(null);

  const stepsMeta = [
    { num: 1, title: 'Environment Preflight', icon: Server },
    { num: 2, title: 'License Activation', icon: KeyRound },
    { num: 3, title: 'Database Setup', icon: Database },
    { num: 4, title: 'Domain & Admin', icon: Globe }
  ];

  const handleEngineSwitch = (next: 'local' | 'postgres' | 'mysql') => {
    setDbEngine(next);
    setDbTestResult(null);
    if (next === 'postgres') setDbPort('5432');
    if (next === 'mysql') setDbPort('3306');
  };

  const handleVerifyLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setLicenseError('');
    setVerifyingLicense(true);
    try {
      const res = await fetch('/api/install/verify-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ licenseKey: licenseKey.trim() })
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setVerifiedLicense(null);
        setLicenseError(data.error || 'License verification failed.');
        return;
      }
      setVerifiedLicense({
        licenseId: data.licenseId,
        tier: data.tier,
        boundDomain: data.boundDomain,
        expiresAt: data.expiresAt
      });
    } catch {
      setLicenseError('Unable to reach activation verification endpoint.');
    } finally {
      setVerifyingLicense(false);
    }
  };

  const handleTestDb = async () => {
    setTestingDb(true);
    setDbTestResult(null);
    try {
      const res = await fetch('/api/install/test-db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          engine: dbEngine,
          host: dbHost.trim(),
          port: Number(dbPort || (dbEngine === 'mysql' ? 3306 : 5432)),
          dbName: dbName.trim(),
          dbUser: dbUser.trim(),
          dbPassword,
          prefix: dbPrefix.trim(),
          ssl: dbSsl
        })
      });
      const data = await res.json();
      setDbTestResult({
        ok: Boolean(res.ok && data.ok),
        message: data.message || data.error || (res.ok ? 'Database reachable.' : 'Connection test failed.')
      });
    } catch {
      setDbTestResult({ ok: false, message: 'Network error while testing database connection.' });
    } finally {
      setTestingDb(false);
    }
  };

  const handleCompleteInstall = async (e: React.FormEvent) => {
    e.preventDefault();
    setInstallError('');

    if (!verifiedLicense) {
      setInstallError('Please verify your activation key in Step 2 first.');
      return;
    }
    if (adminUsername.trim().length < 3) {
      setInstallError('Administrator username must be at least 3 characters.');
      return;
    }
    if (adminPassword.length < 8) {
      setInstallError('Super Admin password must be at least 8 characters long.');
      return;
    }
    if (adminPassword !== adminConfirmPassword) {
      setInstallError('Passwords do not match.');
      return;
    }

    setInstalling(true);
    try {
      const res = await fetch('/api/install/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          licenseKey: licenseKey.trim(),
          database: {
            engine: dbEngine,
            host: dbHost.trim(),
            port: Number(dbPort || (dbEngine === 'mysql' ? 3306 : 5432)),
            dbName: dbName.trim(),
            dbUser: dbUser.trim(),
            dbPassword,
            prefix: dbPrefix.trim(),
            ssl: dbSsl
          },
          site: {
            brandName: brandName.trim() || 'Workshop iT',
            siteTitle: siteTitle.trim() || 'Workshop iT — Enterprise Platform',
            domainUrl: domainUrl.trim(),
            supportEmail: supportEmail.trim(),
            currencyCode,
            currencySymbol,
            seedMode
          },
          admin: {
            firstName: firstName.trim() || 'Primary',
            lastName: lastName.trim() || 'Admin',
            username: adminUsername.trim(),
            email: adminEmail.trim(),
            password: adminPassword
          }
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setInstallError(data.error || 'Installation failed.');
        return;
      }
      setCompletedInfo({
        licenseId: data.lock?.license?.licenseId || verifiedLicense.licenseId,
        installedDomain: data.lock?.license?.installedDomain || status.currentDomain,
        dbEngine: data.lock?.database?.engine || dbEngine,
        sqlSchemaFile: data.sqlSchemaFile
      });
      setStep(5);
    } catch {
      setInstallError('Server error during installation.');
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-900 flex flex-col justify-between py-8 px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-4xl w-full mx-auto space-y-6 relative z-10">
        {/* Installer Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <BrandLogo size="md" theme="dark" />
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">Workshop iT Domain Installer</h1>
              <p className="text-xs text-slate-400">
                Detected Hosting Domain:{' '}
                <span className="font-mono-tabular text-blue-400 font-semibold">{status.currentDomain}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {status.canOwnerBypass && (
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch('/api/install/owner-bypass', { method: 'POST' });
                  if (res.ok) {
                    onInstallationComplete('/');
                  }
                }}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                Return to Owner Workspace
              </button>
            )}
            <div className="flex items-center gap-2 text-xs text-slate-300 font-mono-tabular">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>v4.0 Setup Lock</span>
            </div>
          </div>
        </div>

        {/* Stepper Bar */}
        {step < 5 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {stepsMeta.map((s) => {
              const Icon = s.icon;
              const isCurrent = step === s.num;
              const isDone = step > s.num;
              return (
                <div
                  key={s.num}
                  className={`rounded-xl border px-3.5 py-3 flex items-center gap-2.5 transition-colors ${
                    isCurrent
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : isDone
                      ? 'bg-slate-900 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                      isCurrent
                        ? 'bg-white/20 text-white'
                        : isDone
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider opacity-75">Step 0{s.num}</div>
                    <div className="text-xs font-semibold truncate">{s.title}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
          {/* STEP 1: ENVIRONMENT PREFLIGHT */}
          {step === 1 && (
            <div className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-950">Welcome to Workshop iT Setup</h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  No active installation lock was detected on this domain. Complete this 4-step wizard to activate your
                  license key, connect your database, and initialize your Admin CMS &amp; ERP portal.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">Node.js Runtime</div>
                    <div className="text-slate-500 font-mono-tabular mt-0.5">{status.nodeVersion}</div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">Storage Directory (/data)</div>
                    <div className="text-slate-500 mt-0.5">
                      {status.writableDataDir ? 'Writable & Ready' : 'Permission Check Required'}
                    </div>
                  </div>
                  {status.writableDataDir ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                  )}
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">Target Hosting Domain</div>
                    <div className="text-slate-500 font-mono-tabular mt-0.5 truncate max-w-[200px]">
                      {status.currentDomain}
                    </div>
                  </div>
                  <Globe className="w-5 h-5 text-blue-600 shrink-0" />
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900">public_html Protection</div>
                    <div className="text-slate-500 mt-0.5">.htaccess &amp; API Lockdown Armed</div>
                  </div>
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-950 leading-relaxed">
                <strong>Fresh Domain Deployment:</strong> Once installation finishes, the installer routes lock
                automatically so visitors only see your live Workshop iT website. You can generate additional domain
                keys anytime inside <strong>Admin &rarr; Users, ACL &amp; Audit &rarr; Security &amp; Licensing</strong>.
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={!status.writableDataDir}
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>Begin Activation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: LICENSE ACTIVATION */}
          {step === 2 && (
            <form onSubmit={handleVerifyLicense} className="p-6 sm:p-8 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-950">Script Activation &amp; Domain License</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Enter the HMAC-signed activation key issued by the platform owner for{' '}
                  <span className="font-mono-tabular font-semibold text-slate-900">{status.currentDomain}</span> (or a
                  universal wildcard <code className="font-mono-tabular">*</code> key).
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Workshop iT Activation Key
                </label>
                <input
                  type="text"
                  required
                  value={licenseKey}
                  onChange={(e) => {
                    setLicenseKey(e.target.value);
                    setLicenseError('');
                    if (verifiedLicense) setVerifiedLicense(null);
                  }}
                  placeholder="WSIT-ENT-eyJ2IjoxLCJpZCI6IkxJQy0uLi4ifQ-A1B2C3D4E5F67890"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs font-mono-tabular focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Need a key from the server shell? Run{' '}
                  <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">
                    npm run license:generate -- --domain {status.currentDomain}
                  </code>
                </p>
              </div>

              {licenseError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{licenseError}</span>
                </div>
              )}

              {verifiedLicense && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
                  <div className="font-bold flex items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>License Verified Cryptographically</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono-tabular text-[11px]">
                    <div>
                      <span className="text-emerald-700 block">License ID</span>
                      <strong>{verifiedLicense.licenseId}</strong>
                    </div>
                    <div>
                      <span className="text-emerald-700 block">Tier</span>
                      <strong className="uppercase">{verifiedLicense.tier}</strong>
                    </div>
                    <div>
                      <span className="text-emerald-700 block">Bound Domain</span>
                      <strong>{verifiedLicense.boundDomain}</strong>
                    </div>
                    <div>
                      <span className="text-emerald-700 block">Validity</span>
                      <strong>{verifiedLicense.expiresAt ? verifiedLicense.expiresAt.slice(0, 10) : 'Lifetime'}</strong>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <div className="flex items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={verifyingLicense || !licenseKey.trim()}
                    className="px-4 py-2 rounded-lg border border-blue-600 text-blue-700 hover:bg-blue-50 disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {verifyingLicense && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Verify Activation Key</span>
                  </button>
                  <button
                    type="button"
                    disabled={!verifiedLicense}
                    onClick={() => setStep(3)}
                    className="px-5 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Continue to Database</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* STEP 3: DATABASE SETUP */}
          {step === 3 && (
            <div className="p-6 sm:p-8 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-950">Configure Your Database</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Choose the zero-config Local Persistent Store or connect your own PostgreSQL / MySQL / MariaDB
                  server for your domain hosting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'local' as const,
                    title: 'Local Persistent Store',
                    desc: 'Built-in disk storage in /data. Zero external DB credentials required.'
                  },
                  {
                    id: 'postgres' as const,
                    title: 'PostgreSQL',
                    desc: 'Connect your managed Postgres host & auto-generate SQL schema.'
                  },
                  {
                    id: 'mysql' as const,
                    title: 'MySQL / MariaDB',
                    desc: 'Ideal for cPanel / public_html shared or VPS database servers.'
                  }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleEngineSwitch(opt.id)}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      dbEngine === opt.id
                        ? 'border-blue-600 bg-blue-50/70'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-950">{opt.title}</span>
                      <Database className={`w-4 h-4 ${dbEngine === opt.id ? 'text-blue-600' : 'text-slate-400'}`} />
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">{opt.desc}</p>
                  </button>
                ))}
              </div>

              {dbEngine !== 'local' && (
                <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-700 mb-1">Database Host</label>
                      <input
                        type="text"
                        value={dbHost}
                        onChange={(e) => {
                          setDbHost(e.target.value);
                          setDbTestResult(null);
                        }}
                        placeholder="127.0.0.1 or db.yourdomain.com"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Port</label>
                      <input
                        type="number"
                        value={dbPort}
                        onChange={(e) => {
                          setDbPort(e.target.value);
                          setDbTestResult(null);
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Database Name</label>
                      <input
                        type="text"
                        value={dbName}
                        onChange={(e) => setDbName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Username</label>
                      <input
                        type="text"
                        value={dbUser}
                        onChange={(e) => setDbUser(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Password</label>
                      <input
                        type="password"
                        value={dbPassword}
                        onChange={(e) => setDbPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3">
                      <label className="font-semibold text-slate-700">Table Prefix</label>
                      <input
                        type="text"
                        value={dbPrefix}
                        onChange={(e) => setDbPrefix(e.target.value)}
                        className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono-tabular"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input type="checkbox" checked={dbSsl} onChange={(e) => setDbSsl(e.target.checked)} />
                      <span>Require SSL / TLS</span>
                    </label>
                  </div>
                </div>
              )}

              {dbTestResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                    dbTestResult.ok
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {dbTestResult.ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{dbTestResult.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={testingDb}
                    onClick={handleTestDb}
                    className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {testingDb && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Test Connection</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="px-5 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Continue to Domain &amp; Admin</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: DOMAIN, BRAND & SUPER ADMIN */}
          {step === 4 && (
            <form onSubmit={handleCompleteInstall} className="p-6 sm:p-8 space-y-5">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-950">Domain Identity &amp; Super Admin Account</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Configure your public site branding, choose demo or clean production data, and create your root
                  administrator password.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Brand / Company Name</label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Primary Site URL</label>
                  <input
                    type="url"
                    required
                    value={domainUrl}
                    onChange={(e) => setDomainUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">SEO Site Title</label>
                  <input
                    type="text"
                    required
                    value={siteTitle}
                    onChange={(e) => setSiteTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Business Support Email</label>
                  <input
                    type="email"
                    required
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Currency Code</label>
                    <input
                      type="text"
                      value={currencyCode}
                      onChange={(e) => setCurrencyCode(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Symbol</label>
                    <input
                      type="text"
                      value={currencySymbol}
                      onChange={(e) => setCurrencySymbol(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                    />
                  </div>
                </div>
              </div>

              {/* Seed mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setSeedMode('demo')}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                    seedMode === 'demo' ? 'border-blue-600 bg-blue-50/70' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="font-bold text-slate-950 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Install with Full Demo Showcase</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Includes all 20+ industry homepages, 35+ inner pages, and sample ERP records ready to customize.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setSeedMode('clean')}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                    seedMode === 'clean' ? 'border-blue-600 bg-blue-50/70' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="font-bold text-slate-950 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-slate-700" />
                    <span>Clean Production ERP Schema</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Keeps layout templates &amp; CMS structure while starting CRM, Invoices, HR, POS &amp; Leads empty.
                  </p>
                </button>
              </div>

              {/* Super Admin Credentials */}
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3 text-xs">
                <div className="font-bold text-slate-950 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-600" />
                  <span>Super Administrator Credentials</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">First Name</label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Admin Username</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Admin Email</label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Password (min 8 chars)</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Strong password"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Confirm Password</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={adminConfirmPassword}
                      onChange={(e) => setAdminConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                </div>
              </div>

              {installError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{installError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={installing}
                  className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {installing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                  <span>{installing ? 'Installing on Domain...' : 'Complete Installation & Lock Installer'}</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 5: INSTALLATION COMPLETE */}
          {step === 5 && completedInfo && (
            <div className="p-6 sm:p-10 text-center space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-2 max-w-lg mx-auto">
                <h2 className="text-2xl font-bold text-slate-950">Workshop iT Installed Successfully</h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Your license is active, the installer wizard has been locked via{' '}
                  <code className="font-mono-tabular bg-slate-100 px-1.5 py-0.5 rounded">data/install.lock.json</code>,
                  and your site is live on{' '}
                  <strong className="text-slate-900">{completedInfo.installedDomain}</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto text-left text-xs">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="text-slate-500">License ID</div>
                  <div className="font-bold font-mono-tabular text-slate-950 mt-0.5">{completedInfo.licenseId}</div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="text-slate-500">Database Engine</div>
                  <div className="font-bold uppercase font-mono-tabular text-slate-950 mt-0.5">
                    {completedInfo.dbEngine}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="text-slate-500">Bound Domain</div>
                  <div className="font-bold font-mono-tabular text-slate-950 mt-0.5 truncate">
                    {completedInfo.installedDomain}
                  </div>
                </div>
              </div>

              {completedInfo.sqlSchemaFile && (
                <div className="max-w-2xl mx-auto p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-950 flex items-center gap-3 text-left">
                  <FileCode2 className="w-5 h-5 text-blue-600 shrink-0" />
                  <div>
                    <strong>SQL Schema Generated:</strong> Import{' '}
                    <code className="font-mono-tabular bg-white px-1.5 py-0.5 rounded border border-blue-200">
                      {completedInfo.sqlSchemaFile}
                    </code>{' '}
                    into your {completedInfo.dbEngine.toUpperCase()} database to create all ERP &amp; CMS tables.
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onInstallationComplete('/')}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Open Live Website
                </button>
                <button
                  type="button"
                  onClick={() => onInstallationComplete('/admin')}
                  className="px-6 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Open Admin CMS &amp; ERP</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl w-full mx-auto text-center text-[11px] text-slate-500 pt-6 relative z-10">
        Workshop iT Platform Installer &middot; Protected by HMAC-SHA256 Licensing &amp; Scrypt Authentication
      </div>
    </div>
  );
};
