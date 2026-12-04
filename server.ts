import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import net from 'net';
import crypto from 'crypto';
import {
  defaultHomepageTemplates,
  defaultInnerPageTemplates,
  defaultBusinessCategories
} from './src/data/pagesSeed';
import {
  vrdeskServicesCatalog,
  vrdeskPricingPackages,
  vrdeskDemoProjects,
  vrdeskDemoTestimonials,
  vrdeskFaqsData,
  vrdeskBlogPosts
} from './src/data/vrdeskData';
import {
  buildSqlSchema,
  ensureVendorKeyPair,
  generateLicenseKey,
  hasVendorSigningCapability,
  IssuedLicenseRecord,
  LicenseTier,
  normalizeDomain,
  sanitizeTablePrefix,
  verifyLicenseKey
} from './server/licensing';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.resolve(__dirname, 'public'), { redirect: false, index: false }));

// Persistent disk store paths
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'workshop-cms.json');
const INSTALL_LOCK_FILE = path.join(DATA_DIR, 'install.lock.json');
const DB_CONFIG_FILE = path.join(DATA_DIR, 'db-config.json');
const SESSION_TTL_MS = Math.max(1, Number(process.env.SESSION_TTL_HOURS || 8)) * 3600 * 1000;

// In-memory IP rate limiter
function createRateLimiter(maxRequests: number, windowMs: number, errorMessage: string) {
  const buckets = new Map<string, { count: number; resetAt: number }>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now();
    if (buckets.size > 2000) {
      for (const [k, v] of buckets.entries()) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }
    const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
    const existing = buckets.get(clientIp);
    if (!existing || existing.resetAt <= now) {
      buckets.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (existing.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({ error: errorMessage });
    }
    existing.count += 1;
    next();
  };
}

const loginLimiter = createRateLimiter(12, 15 * 60 * 1000, 'Too many sign-in attempts. Please wait 15 minutes and try again.');
const installLimiter = createRateLimiter(40, 15 * 60 * 1000, 'Too many setup requests. Please wait a few minutes before retrying.');
const publicFormLimiter = createRateLimiter(25, 10 * 60 * 1000, 'Submission limit reached. Please wait a few minutes.');

// Origin guard against cross-site state changes on /api/admin/*
app.use('/api/admin', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin) return next();
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = String(req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim().toLowerCase();
    if (requestHost && originHost !== requestHost) {
      return res.status(403).json({ error: 'Cross-origin administrative mutation blocked.' });
    }
  } catch {
    return res.status(403).json({ error: 'Invalid request origin header.' });
  }
  next();
});

// Active admin sessions (in-memory session tokens with strict expiration)
interface AdminSession {
  userId: number;
  username: string;
  name: string;
  role: string;
  email: string;
  superUser: boolean;
  createdAt: number;
  expiresAt: number;
}
const adminSessions = new Map<string, AdminSession>();

interface AdminUser {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  password: string;
  role: string;
  super_user: boolean;
  status: 'activated' | 'deactivated';
  last_login: string;
}

interface InstallLockData {
  installed: true;
  mode?: 'owner-workspace' | 'licensed-buyer';
  version: string;
  installedAt: string;
  license: {
    licenseId: string;
    tier: LicenseTier;
    boundDomain: string;
    installedDomain: string;
    expiresAt: string | null;
  };
  database: {
    engine: 'local' | 'postgres' | 'mysql';
    host?: string;
    port?: number;
    dbName?: string;
    prefix?: string;
  };
}

const BUYER_SIM_MARKER = path.join(DATA_DIR, '.buyer-sim-mode');

function writeOwnerWorkspaceLock() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const ownerLock: InstallLockData = {
    installed: true,
    mode: 'owner-workspace',
    version: '4.0.0',
    installedAt: new Date().toISOString(),
    license: {
      licenseId: 'OWNER-WORKSPACE',
      tier: 'enterprise',
      boundDomain: '*',
      installedDomain: 'owner-workspace',
      expiresAt: null
    },
    database: {
      engine: 'local'
    }
  };
  fs.writeFileSync(INSTALL_LOCK_FILE, JSON.stringify(ownerLock, null, 2), 'utf8');
  return ownerLock;
}

function getRequestDomain(req: express.Request): string {
  const rawHost = String(req.headers['x-forwarded-host'] || req.get('host') || 'localhost').split(',')[0].trim();
  return normalizeDomain(rawHost) || 'localhost';
}

function readInstallLock(): InstallLockData | null {
  try {
    if (!fs.existsSync(INSTALL_LOCK_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(INSTALL_LOCK_FILE, 'utf8'));
    if (parsed && parsed.installed) return parsed as InstallLockData;
  } catch {
    // ignore corrupt lock
  }
  return null;
}

// Initialize Ed25519 vendor keypair if on owner workspace & ensure owner workspace stays unlocked
ensureVendorKeyPair(DATA_DIR);
if (!readInstallLock() && hasVendorSigningCapability(DATA_DIR) && !fs.existsSync(BUYER_SIM_MARKER)) {
  writeOwnerWorkspaceLock();
}

const DEMO_VIEWER_PASSWORD = process.env.DEMO_VIEWER_PASSWORD?.trim() || 'demo2026';

function isOwnerShowcaseActive(): boolean {
  return hasVendorSigningCapability(DATA_DIR) && readInstallLock()?.mode === 'owner-workspace';
}

function readDbConfigSafe(): InstallLockData['database'] | null {
  try {
    if (!fs.existsSync(DB_CONFIG_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(DB_CONFIG_FILE, 'utf8'));
    if (parsed && parsed.engine) {
      return {
        engine: parsed.engine,
        host: parsed.host,
        port: parsed.port,
        dbName: parsed.dbName,
        prefix: parsed.prefix
      };
    }
  } catch {
    // ignore
  }
  return null;
}

function testTcpReachability(host: string, port: number, timeoutMs = 3500): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  return new Promise((resolve) => {
    const start = Date.now();
    const socket = net.createConnection({ host, port });
    let settled = false;
    const finish = (ok: boolean, error?: string) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ ok, latencyMs: Date.now() - start, error });
    };
    socket.setTimeout(timeoutMs);
    socket.on('connect', () => finish(true));
    socket.on('timeout', () => finish(false, `Connection timed out after ${timeoutMs}ms reaching ${host}:${port}.`));
    socket.on('error', (err) => finish(false, err.message || `Cannot reach ${host}:${port}.`));
  });
}

function stripDangerousKeys<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripDangerousKeys(item)) as unknown as T;
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = stripDangerousKeys(v);
    }
    return out as T;
  }
  return input;
}

function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, 32).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(plain: string, stored: string): boolean {
  if (!stored) return false;
  if (stored.startsWith('scrypt:')) {
    const [, salt, originalHash] = stored.split(':');
    if (!salt || !originalHash) return false;
    const derived = crypto.scryptSync(plain, salt, 32).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(derived, 'hex'), Buffer.from(originalHash, 'hex'));
  }
  return stored === plain;
}

function createSeedState() {
  return {
    schemaVersion: 5,
    settings: {
      site_title: 'VRDesk — Remote Virtual Assistants & Business Support',
      brandName: 'VRDesk',
      tagline: 'Your Remote Team. Your Business Advantage.',
      description: 'VRDesk helps businesses worldwide save time and simplify daily operations with reliable remote support for administration, customer service, digital marketing, e-commerce, research, and business operations.',
      seo_description: 'Professional remote virtual assistant services for administrative assistance, customer care, digital marketing, e-commerce, CRM & AI-assisted workflows.',
      phone: '+1 (555) 123-4567',
      email: 'hello@vrdesk.com',
      address: 'Worldwide · Remote Operations',
      hours: 'Mon - Fri: 8:00 AM - 6:00 PM EST',
      foundedYear: '2026',
      primaryCtaLabel: 'Hire a Virtual Assistant',
      currencyCode: 'USD',
      currencySymbol: '$',
      timezone: 'America/New_York',
      linkedinUrl: 'https://linkedin.com',
      twitterUrl: 'https://x.com',
      githubUrl: 'https://github.com',
      googleAnalyticsId: '',
      robotsIndex: true,
      companyProfileType: 'all' as 'all' | 'business' | 'startup' | 'agency' | 'enterprise' | 'saas'
    },
    themeOptions: {
      activeHomepage: 'vrdesk',
      navigationMode: 'multi' as 'multi' | 'single',
      primaryColor: '#0066FF',
      secondaryColor: '#0B1B36',
      fontPair: 'urbanist-jakarta',
      footerStyle: 'dark',
      showAnnouncements: true,
      showPricing: true,
      showCareers: true,
      showNewsletter: true,
      showFacilities: true,
      showDemoSwitcher: true,
      stickyHeader: true,
      maintenanceMode: false,
      maintenanceTitle: 'Scheduled Platform Maintenance',
      maintenanceMessage: 'We are deploying infrastructure upgrades. Client portals remain accessible shortly.',
      cookieBannerEnabled: false,
      cookieBannerText: 'We use essential session cookies to deliver reliable remote support workflows.'
    },
    homepageTemplates: defaultHomepageTemplates.map((h) => ({ ...h, sections: { ...h.sections }, metrics: [...h.metrics], highlights: [...h.highlights] })),
    innerPages: defaultInnerPageTemplates.map((p) => ({
      ...p,
      metrics: p.metrics ? [...p.metrics] : [],
      highlights: p.highlights ? [...p.highlights] : []
    })),
    businessCategories: defaultBusinessCategories.map((c) => ({ ...c, options: [...c.options] })),
    announcements: [
      {
        id: 1,
        title: 'Discovery Call',
        content: 'Need help growing your business? Book a free discovery call.',
        active: true,
        bgColor: '#0B1B36',
        textColor: '#F8FAFC'
      },
      {
        id: 2,
        title: 'Workshop CMS',
        content: 'VRDesk & 20+ industry templates configurable in /admin CMS & ERP.',
        active: true,
        bgColor: '#EFF6FF',
        textColor: '#1E3A8A'
      }
    ],
    services: vrdeskServicesCatalog.map((s) => ({ ...s, features: [...s.features] })),
    projects: vrdeskDemoProjects.map((p) => ({ ...p, stats: p.stats ? { ...p.stats } : undefined })),
    pricing: vrdeskPricingPackages.map((p) => ({ ...p, features: [...p.features] })),
    team: [
      {
        id: 1,
        name: 'Brooklyn Simmons',
        role: 'Managing Partner & Chief Architect',
        location: 'New York, USA',
        email: 'b.simmons@workshop-it.com',
        phone: '+1 (212) 555-0148',
        photo: '',
        bio: 'Leads enterprise cloud modernization and multi-year advisory engagements for Fortune 500 financial and logistics firms.',
        skills: [
          { name: 'Enterprise Architecture', level: 96 },
          { name: 'Corporate Strategy', level: 94 },
          { name: 'Risk Governance', level: 91 }
        ]
      },
      {
        id: 2,
        name: 'Devon Lane',
        role: 'VP of AI & Automation Engineering',
        location: 'San Francisco, USA',
        email: 'd.lane@workshop-it.com',
        phone: '+1 (415) 555-0182',
        photo: '',
        bio: 'Architects production LLM document pipelines, ERP integrations, and fault-tolerant distributed workflows.',
        skills: [
          { name: 'AI Systems Design', level: 97 },
          { name: 'Distributed Cloud', level: 93 },
          { name: 'Data Engineering', level: 90 }
        ]
      },
      {
        id: 3,
        name: 'Jenny Wilson',
        role: 'Director of Financial Advisory',
        location: 'London, UK',
        email: 'j.wilson@workshop-it.com',
        phone: '+44 20 7946 0192',
        photo: '',
        bio: 'Specializes in capital efficiency, cross-border tax optimization, and technical due diligence for growth equity firms.',
        skills: [
          { name: 'Financial Modeling', level: 95 },
          { name: 'M&A Due Diligence', level: 92 },
          { name: 'Regulatory Compliance', level: 89 }
        ]
      },
      {
        id: 4,
        name: 'Marcus Vance',
        role: 'Head of Cybersecurity & Compliance',
        location: 'Berlin, Germany',
        email: 'm.vance@workshop-it.com',
        phone: '+49 30 901820',
        photo: '',
        bio: 'Directs zero-trust cloud hardening, penetration testing programs, and SOC2 Type II / ISO 27001 readiness audits.',
        skills: [
          { name: 'Zero-Trust Security', level: 96 },
          { name: 'SOC2 / ISO Audits', level: 94 },
          { name: 'Incident Response', level: 92 }
        ]
      }
    ],
    testimonials: vrdeskDemoTestimonials.map((t) => ({ ...t })),
    faqs: vrdeskFaqsData.map((f) => ({ ...f })),
    blogPosts: vrdeskBlogPosts.map((b) => ({ ...b })),
    careers: [
      {
        id: 1,
        title: 'Remote Administrative & Executive Virtual Assistant',
        type: 'Flexible / Part-Time or Full-Time',
        department: 'Virtual Assistance',
        location: 'Remote (Worldwide)',
        salary: 'Project / Hourly Agreement',
        description: 'Support international founders and small businesses with inbox management, scheduling, document formatting, and research workflows.',
        requirements: [
          'Strong written English communication and attention to detail',
          'Proficiency with Google Workspace, Microsoft 365, and Slack/Asana',
          'Reliable internet connection and structured daily task reporting'
        ],
        image: '/images/hero_consulting.jpg'
      },
      {
        id: 2,
        title: 'E-commerce & Customer Care Virtual Assistant',
        type: 'Remote Contract',
        department: 'Customer & Store Support',
        location: 'Remote (US / EU / APAC Overlap)',
        salary: 'Hourly / Monthly Scope',
        description: 'Handle online ticket triage, Shopify/WooCommerce catalog updates, order-status replies, and customer FAQ maintenance.',
        requirements: [
          'Hands-on familiarity with Shopify, WooCommerce, or Help Scout/Zendesk',
          'Empathetic, clear customer communication during scheduled business hours',
          'Accurate spreadsheet & product listing organization skills'
        ],
        image: '/images/service_web_cloud.jpg'
      },
      {
        id: 3,
        title: 'Digital Marketing & Content Virtual Assistant',
        type: 'Remote Contract',
        department: 'Content & Social',
        location: 'Remote (Worldwide)',
        salary: 'Hourly / Retainer Scope',
        description: 'Prepare content calendars, Canva graphics, newsletter layouts, and WordPress/CMS formatting for agencies and scaling brands.',
        requirements: [
          'Experience scheduling posts, formatting blogs, and designing Canva templates',
          'Strong proofreading skills and structured content-calendar discipline',
          'Comfort documenting repeatable workflows and collaborating async'
        ],
        image: '/images/about_workshop.jpg'
      }
    ],
    bookingSettings: {
      workingDays: [1, 2, 3, 4, 5],
      startHour: '09:00',
      endHour: '17:00',
      slotDurationMinutes: 30,
      bufferMinutes: 15,
      timezone: 'America/New_York',
      maxAdvanceDays: 30,
      confirmationNote: 'Discovery call details are verified against availability and confirmed by our remote coordination desk.'
    },
    bookings: [
      {
        id: 'bk-sample-1',
        name: 'Jordan Lee',
        email: 'jordan@brightretail.demo',
        phone: '+1 (555) 234-8890',
        company: 'Bright Retail Co. (Demo)',
        serviceInterest: 'E-commerce Support',
        preferredDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
        timeSlot: '10:30',
        timezone: 'America/New_York',
        meetingFormat: 'Google Meet' as 'Google Meet' | 'Zoom Video Call' | 'Phone Discovery Call',
        notes: 'Looking for Growth Desk support (~30 hrs/month) for Shopify catalog hygiene and helpdesk triage.',
        status: 'confirmed' as 'pending' | 'confirmed' | 'cancelled' | 'completed',
        meetingLink: '',
        assignedStaff: 'Brooklyn Simmons',
        internalNotes: 'Prepared Shopify onboarding checklist.',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
      }
    ],
    adminUsers: [
      {
        id: 1,
        first_name: 'Brooklyn',
        last_name: 'Simmons',
        username: 'admin',
        email: 'admin@workshop-it.com',
        password: hashPassword(process.env.ADMIN_DEMO_PASSWORD || '12345678'),
        role: 'Super Admin',
        super_user: true,
        status: 'activated',
        last_login: new Date(Date.now() - 1800000).toISOString()
      },
      {
        id: 2,
        first_name: 'Devon',
        last_name: 'Lane',
        username: 'devon.lane',
        email: 'd.lane@workshop-it.com',
        password: hashPassword(process.env.ADMIN_STAFF_PASSWORD || 'workshop2025'),
        role: 'Technical Manager',
        super_user: false,
        status: 'activated',
        last_login: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 3,
        first_name: 'Jenny',
        last_name: 'Wilson',
        username: 'jenny.wilson',
        email: 'j.wilson@workshop-it.com',
        password: hashPassword(process.env.ADMIN_STAFF_PASSWORD || 'workshop2025'),
        role: 'Advisory Editor',
        super_user: false,
        status: 'activated',
        last_login: new Date(Date.now() - 172800000).toISOString()
      }
    ] as AdminUser[],
    adminRoles: [
      {
        id: 1,
        name: 'Super Admin',
        slug: 'super-admin',
        description: 'Full access to Workshop iT homepages, theme customization, ACL, leads, and system settings.',
        permissions: ['core.cms', 'themes.manage', 'acl.users', 'acl.roles', 'portfolio.manage', 'leads.manage', 'settings.edit']
      },
      {
        id: 2,
        name: 'Technical Manager',
        slug: 'technical-manager',
        description: 'Manages Services, Case Studies, Career openings, and client engineering quote workflows.',
        permissions: ['portfolio.manage', 'services.edit', 'careers.manage', 'leads.manage']
      },
      {
        id: 3,
        name: 'Advisory Editor',
        slug: 'advisory-editor',
        description: 'Publishes executive blog insights, updates FAQs, and manages announcements.',
        permissions: ['blog.manage', 'faqs.edit', 'announcements.manage']
      }
    ],
    quotes: [
      {
        id: 'quote-1',
        name: 'Sarah Jenkins',
        email: 'sarah.j@techflow.io',
        phone: '+1 415-555-0192',
        service: 'AI & Automation Engineering',
        budget: '$10k - $25k',
        message: 'Looking to automate internal quarterly reporting workflows and invoice reconciliation.',
        status: 'new' as const,
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: 'quote-2',
        name: 'Marcus Sterling',
        email: 'm.sterling@sterlingbrands.com',
        phone: '+1 212-555-0144',
        service: 'Web Engineering & Managed SLA',
        budget: '$5k - $10k',
        message: 'Need a complete enterprise investor portal redesign with MFA authentication and 24/7 SLA.',
        status: 'reviewed' as const,
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
      }
    ],
    contacts: [
      {
        id: 'msg-1',
        name: 'David Rodriguez',
        email: 'david@rodriguez-enterprises.com',
        phone: '+1 305-555-0188',
        subject: 'Workshop Advisory Consultation Request',
        message: 'Would like to schedule an introductory discovery session next week to discuss supply chain automation.',
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
      }
    ],
    applications: [
      {
        id: 'app-1',
        roleTitle: 'Senior Full-Stack & AI Systems Engineer',
        department: 'Engineering',
        applicantName: 'Nadia Rahman',
        applicantEmail: 'nadia.rahman@devmail.io',
        note: '6 years building TypeScript, Node.js, and multi-step document extraction platforms.',
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
      }
    ],
    subscribers: [
      'alex.morgan@venture.co',
      'elena.rostova@globalfin.org'
    ],
    deals: [
      {
        id: 'deal-101',
        title: 'Multi-Region FinOps & Kubernetes Consolidation',
        company: 'Northstar Logistics Group',
        contactName: 'Hannah Chen',
        contactEmail: 'h.chen@northstarlogistics.io',
        value: 48500,
        stage: 'negotiation' as 'qualification' | 'proposal' | 'negotiation' | 'won' | 'lost',
        probability: 75,
        owner: 'Brooklyn Simmons',
        expectedClose: '2026-12-15',
        notes: 'Final legal MSA review in progress after cloud audit.',
        activities: [
          {
            id: 'act-101-1',
            type: 'meeting',
            title: 'Technical Architecture Walkthrough',
            note: 'Walked through multi-region Kubernetes failover and AWS reserved instance savings model with VP of Infra.',
            date: new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10),
            author: 'Brooklyn Simmons'
          },
          {
            id: 'act-101-2',
            type: 'call',
            title: 'Procurement & Pricing Check-in',
            note: 'Discussed annual payment discount and finalized legal NDA addendum.',
            date: new Date(Date.now() - 86400000 * 1).toISOString().slice(0, 10),
            author: 'Brooklyn Simmons'
          }
        ],
        createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
      },
      {
        id: 'deal-102',
        title: 'AI Invoice Reconciliation & NetSuite Sync',
        company: 'TechFlow Systems',
        contactName: 'Sarah Jenkins',
        contactEmail: 'sarah.j@techflow.io',
        value: 24000,
        stage: 'proposal' as 'qualification' | 'proposal' | 'negotiation' | 'won' | 'lost',
        probability: 55,
        owner: 'Devon Lane',
        expectedClose: '2026-12-22',
        notes: 'Technical architecture walkthrough completed.',
        activities: [
          {
            id: 'act-102-1',
            type: 'call',
            title: 'Discovery Scope Alignment',
            note: 'Reviewed NetSuite sandbox credentials and OCR confidence thresholds for non-standard PDF invoices.',
            date: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
            author: 'Devon Lane'
          }
        ],
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      },
      {
        id: 'deal-103',
        title: 'Zero-Trust SOC2 Type II Portal Retainer',
        company: 'Sterling Financial Partners',
        contactName: 'Marcus Sterling',
        contactEmail: 'm.sterling@sterlingbrands.com',
        value: 62000,
        stage: 'won' as 'qualification' | 'proposal' | 'negotiation' | 'won' | 'lost',
        probability: 100,
        owner: 'Brooklyn Simmons',
        expectedClose: '2026-11-20',
        notes: 'Annual enterprise retainer signed.',
        activities: [
          {
            id: 'act-103-1',
            type: 'meeting',
            title: 'Boardroom Presentation & Closing',
            note: 'Signed master services agreement and scheduled kickoff sprint for Dec 01.',
            date: '2026-11-20',
            author: 'Brooklyn Simmons'
          }
        ],
        createdAt: new Date(Date.now() - 86400000 * 14).toISOString()
      }
    ],
    engagements: [
      {
        id: 'eng-201',
        clientName: 'Sterling Financial Partners',
        projectTitle: 'Enterprise Investor Portal & MFA Rollout',
        practiceArea: 'Cybersecurity & Web SLA',
        leadConsultant: 'Devon Lane',
        mrr: 5200,
        progress: 78,
        status: 'active-sprint' as 'discovery' | 'architecture' | 'active-sprint' | 'launched' | 'on-hold',
        nextMilestone: 'Penetration Audit Sign-off · Dec 08',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'eng-202',
        clientName: 'Meridian Health Network',
        projectTitle: 'HIPAA Cloud & Claims ETL Automation',
        practiceArea: 'AI & Automation Engineering',
        leadConsultant: 'Brooklyn Simmons',
        mrr: 8400,
        progress: 92,
        status: 'launched' as 'discovery' | 'architecture' | 'active-sprint' | 'launched' | 'on-hold',
        nextMilestone: 'Q1 Capacity Expansion Review',
        updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
      }
    ],
    invoices: [
      {
        id: 'inv-301',
        invoiceNumber: 'INV-2026-1041',
        clientName: 'Sterling Financial Partners',
        clientEmail: 'ap@sterlingbrands.com',
        serviceDescription: 'Q4 Enterprise Advisory & SOC2 Architecture Retainer',
        amount: 15600,
        dueDate: '2026-12-10',
        status: 'sent' as 'draft' | 'sent' | 'paid' | 'overdue',
        issuedAt: new Date(Date.now() - 86400000 * 5).toISOString()
      },
      {
        id: 'inv-302',
        invoiceNumber: 'INV-2026-1039',
        clientName: 'Meridian Health Network',
        clientEmail: 'finance@meridianhealth.org',
        serviceDescription: 'AI Document Extraction & Cloud SLA (November)',
        amount: 8400,
        dueDate: '2026-11-25',
        status: 'paid' as 'draft' | 'sent' | 'paid' | 'overdue',
        issuedAt: new Date(Date.now() - 86400000 * 18).toISOString()
      },
      {
        id: 'inv-303',
        invoiceNumber: 'INV-2026-1034',
        clientName: 'Apex Industrial Corp',
        clientEmail: 'billing@apexind.com',
        serviceDescription: 'ERP Telemetry Diagnostic & FinOps Assessment',
        amount: 4950,
        dueDate: '2026-11-18',
        status: 'overdue' as 'draft' | 'sent' | 'paid' | 'overdue',
        issuedAt: new Date(Date.now() - 86400000 * 24).toISOString()
      }
    ],
    tasks: [
      {
        id: 'task-401',
        title: 'Finalize Terraform zero-trust IAM module for Sterling staging',
        clientOrProject: 'Sterling Financial Partners',
        assignee: 'Devon Lane',
        priority: 'high' as 'low' | 'medium' | 'high' | 'urgent',
        status: 'in-progress' as 'todo' | 'in-progress' | 'review' | 'done',
        dueDate: '2026-12-04'
      },
      {
        id: 'task-402',
        title: 'Prepare executive FinOps savings deck for Northstar Logistics',
        clientOrProject: 'Northstar Logistics Group',
        assignee: 'Brooklyn Simmons',
        priority: 'urgent' as 'low' | 'medium' | 'high' | 'urgent',
        status: 'review' as 'todo' | 'in-progress' | 'review' | 'done',
        dueDate: '2026-12-02'
      },
      {
        id: 'task-403',
        title: 'Publish Q1 B2B AI Governance playbook to Insights CMS',
        clientOrProject: 'Workshop iT Editorial',
        assignee: 'Jenny Wilson',
        priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
        status: 'todo' as 'todo' | 'in-progress' | 'review' | 'done',
        dueDate: '2026-12-09'
      }
    ],
    mediaAssets: [
      { id: 'media-1', label: 'Executive Consulting Hero', url: '/images/hero_consulting.jpg', category: 'Hero', addedAt: '2026-11-01' },
      { id: 'media-2', label: 'Workshop Advisory Boardroom', url: '/images/about_workshop.jpg', category: 'About', addedAt: '2026-11-01' },
      { id: 'media-3', label: 'AI & Data Automation Systems', url: '/images/service_ai_tech.jpg', category: 'Services', addedAt: '2026-11-01' },
      { id: 'media-4', label: 'Web & Cloud Engineering Studio', url: '/images/service_web_cloud.jpg', category: 'Services', addedAt: '2026-11-01' },
      { id: 'media-5', label: 'Security & Finance Advisory', url: '/images/service_security_finance.jpg', category: 'Finance', addedAt: '2026-11-01' },
      { id: 'media-6', label: 'Enterprise Case Study Showcase', url: '/images/case_study_enterprise.jpg', category: 'Projects', addedAt: '2026-11-01' }
    ],
    auditLogs: [
      {
        id: 'log-1',
        actor: 'Brooklyn Simmons',
        action: 'Platform initialized',
        target: 'Workshop iT ERP & CMS Engine',
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString()
      }
    ],
    issuedLicenses: [] as IssuedLicenseRecord[],
    revokedLicenseIds: [] as string[],
    employees: [
      {
        id: 'emp-101',
        employeeCode: 'EMP-101',
        name: 'Brooklyn Simmons',
        email: 'b.simmons@workshop-it.com',
        department: 'Executive & Strategy',
        role: 'Managing Partner',
        employmentType: 'full-time' as 'full-time' | 'contractor' | 'part-time',
        monthlySalary: 9800,
        status: 'active' as 'active' | 'on-leave' | 'offboarded',
        hireDate: '2021-03-15',
        performanceRating: 4.9,
        emergencyContact: '+1 (212) 555-0149 (Spouse)',
        bankAccount: 'Chase Commercial ····4821',
        leaveBalance: { annual: 24, sick: 12 }
      },
      {
        id: 'emp-102',
        employeeCode: 'EMP-102',
        name: 'Devon Lane',
        email: 'd.lane@workshop-it.com',
        department: 'Cloud & Security',
        role: 'Principal Systems Architect',
        employmentType: 'full-time' as 'full-time' | 'contractor' | 'part-time',
        monthlySalary: 8600,
        status: 'active' as 'active' | 'on-leave' | 'offboarded',
        hireDate: '2022-06-01',
        performanceRating: 4.8,
        emergencyContact: '+1 (415) 555-0189 (Family)',
        bankAccount: 'Silicon Valley Bank ····9140',
        leaveBalance: { annual: 18, sick: 10 }
      },
      {
        id: 'emp-103',
        employeeCode: 'EMP-103',
        name: 'Jenny Wilson',
        email: 'j.wilson@workshop-it.com',
        department: 'Customer Success',
        role: 'Head of Enterprise SLA',
        employmentType: 'full-time' as 'full-time' | 'contractor' | 'part-time',
        monthlySalary: 7200,
        status: 'active' as 'active' | 'on-leave' | 'offboarded',
        hireDate: '2023-02-10',
        performanceRating: 4.9,
        emergencyContact: '+44 20 7946 0199 (Parent)',
        bankAccount: 'HSBC UK Corporate ····3301',
        leaveBalance: { annual: 16, sick: 8 }
      },
      {
        id: 'emp-104',
        employeeCode: 'EMP-104',
        name: 'Arif Hasan',
        email: 'a.hasan@workshop-it.com',
        department: 'Finance & RevOps',
        role: 'FinOps Controller',
        employmentType: 'contractor' as 'full-time' | 'contractor' | 'part-time',
        monthlySalary: 5400,
        status: 'active' as 'active' | 'on-leave' | 'offboarded',
        hireDate: '2024-09-01',
        performanceRating: 4.7,
        emergencyContact: '+1 (312) 555-0199 (Brother)',
        bankAccount: 'Bank of America ····6219',
        leaveBalance: { annual: 12, sick: 6 }
      }
    ],
    leaveRequests: [
      {
        id: 'leave-1',
        employeeId: 'emp-103',
        employeeName: 'Jenny Wilson',
        leaveType: 'annual' as 'annual' | 'sick' | 'remote' | 'parental',
        startDate: '2026-12-18',
        endDate: '2026-12-22',
        reason: 'Year-end family travel (handoff covered by Devon Lane)',
        status: 'pending' as 'pending' | 'approved' | 'rejected',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: 'leave-2',
        employeeId: 'emp-102',
        employeeName: 'Devon Lane',
        leaveType: 'remote' as 'annual' | 'sick' | 'remote' | 'parental',
        startDate: '2026-12-03',
        endDate: '2026-12-05',
        reason: 'Attending AWS re:Invent security sessions',
        status: 'approved' as 'pending' | 'approved' | 'rejected',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
      }
    ],
    payrollRuns: [
      {
        id: 'pay-2026-11',
        period: 'November 2026',
        employeeCount: 4,
        totalAmount: 31000,
        status: 'paid' as 'draft' | 'processed' | 'paid',
        runDate: '2026-11-28'
      }
    ],
    ledgerTransactions: [
      {
        id: 'led-501',
        date: '2026-11-28',
        type: 'income' as 'income' | 'expense',
        category: 'Client Retainer',
        description: 'Meridian Health Network — November Cloud SLA',
        account: 'Operating Checking',
        amount: 8400,
        reference: 'INV-2026-1039',
        status: 'cleared' as 'cleared' | 'pending'
      },
      {
        id: 'led-502',
        date: '2026-11-27',
        type: 'income' as 'income' | 'expense',
        category: 'SaaS & Licensing',
        description: 'Workshop iT Enterprise ERP Annual Seat Renewal',
        account: 'Stripe Treasury',
        amount: 14900,
        reference: 'ORD-2026-881',
        status: 'cleared' as 'cleared' | 'pending'
      },
      {
        id: 'led-503',
        date: '2026-11-28',
        type: 'expense' as 'income' | 'expense',
        category: 'Payroll',
        description: 'November 2026 Executive & Engineering Payroll Run',
        account: 'Operating Checking',
        amount: 31000,
        reference: 'PAY-2026-11',
        status: 'cleared' as 'cleared' | 'pending'
      },
      {
        id: 'led-504',
        date: '2026-11-22',
        type: 'expense' as 'income' | 'expense',
        category: 'Cloud & Infrastructure',
        description: 'AWS Multi-Region Production Cluster & Backup Snapshots',
        account: 'Corporate Card',
        amount: 2180,
        reference: 'AWS-NOV-841',
        status: 'cleared' as 'cleared' | 'pending'
      },
      {
        id: 'led-505',
        date: '2026-11-19',
        type: 'income' as 'income' | 'expense',
        category: 'POS Terminal',
        description: 'On-Site Hardware Kit & POS Setup Package',
        account: 'POS Register',
        amount: 3650,
        reference: 'ORD-2026-879',
        status: 'cleared' as 'cleared' | 'pending'
      }
    ],
    inventoryItems: [
      {
        id: 'invitem-1',
        sku: 'WKS-POS-PRO',
        name: 'Smart Dual-Screen POS Terminal Kit',
        category: 'Hardware',
        unitCost: 420,
        sellingPrice: 790,
        stockQty: 24,
        reorderLevel: 8,
        warehouse: 'Main Hub · NY',
        updatedAt: '2026-11-25'
      },
      {
        id: 'invitem-2',
        sku: 'WKS-SAAS-ENT',
        name: 'Enterprise ERP Seat License (Annual)',
        category: 'SaaS Licenses',
        unitCost: 85,
        sellingPrice: 490,
        stockQty: 140,
        reorderLevel: 20,
        warehouse: 'Digital Vault',
        updatedAt: '2026-11-26'
      },
      {
        id: 'invitem-3',
        sku: 'WKS-RFID-SCAN',
        name: 'Wireless Warehouse Barcode & RFID Scanner',
        category: 'Hardware',
        unitCost: 110,
        sellingPrice: 245,
        stockQty: 5,
        reorderLevel: 10,
        warehouse: 'Main Hub · NY',
        updatedAt: '2026-11-27'
      },
      {
        id: 'invitem-4',
        sku: 'WKS-SEC-KEY',
        name: 'Zero-Trust Hardware FIDO2 Security Key (Pack of 5)',
        category: 'Security',
        unitCost: 120,
        sellingPrice: 275,
        stockQty: 32,
        reorderLevel: 10,
        warehouse: 'West Vault · SF',
        updatedAt: '2026-11-21'
      },
      {
        id: 'invitem-5',
        sku: 'WKS-AUDIT-40H',
        name: 'FinOps & Architecture Sprint Block (40 Hours)',
        category: 'Advisory Pack',
        unitCost: 2200,
        sellingPrice: 5400,
        stockQty: 12,
        reorderLevel: 3,
        warehouse: 'Advisory Pool',
        updatedAt: '2026-11-20'
      }
    ],
    salesOrders: [
      {
        id: 'ord-881',
        orderNumber: 'ORD-2026-881',
        customerName: 'Apex Venture Partners',
        customerEmail: 'procurement@apexvc.io',
        channel: 'saas' as 'pos' | 'b2b' | 'saas',
        paymentMethod: 'card' as 'card' | 'cash' | 'bank-transfer' | 'invoice',
        items: [{ itemId: 'invitem-2', sku: 'WKS-SAAS-ENT', name: 'Enterprise ERP Seat License (Annual)', qty: 30, unitPrice: 490 }],
        subtotal: 14700,
        discountPct: 0,
        taxPct: 0,
        totalAmount: 14700,
        status: 'completed' as 'completed' | 'processing' | 'refunded',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      {
        id: 'ord-879',
        orderNumber: 'ORD-2026-879',
        customerName: 'Beacon Coffee Roasters',
        customerEmail: 'ops@beaconroasters.com',
        channel: 'pos' as 'pos' | 'b2b' | 'saas',
        paymentMethod: 'card' as 'card' | 'cash' | 'bank-transfer' | 'invoice',
        items: [
          { itemId: 'invitem-1', sku: 'WKS-POS-PRO', name: 'Smart Dual-Screen POS Terminal Kit', qty: 4, unitPrice: 790 },
          { itemId: 'invitem-3', sku: 'WKS-RFID-SCAN', name: 'Wireless Warehouse Barcode & RFID Scanner', qty: 2, unitPrice: 245 }
        ],
        subtotal: 3650,
        discountPct: 0,
        taxPct: 0,
        totalAmount: 3650,
        status: 'completed' as 'completed' | 'processing' | 'refunded',
        createdAt: new Date(Date.now() - 86400000 * 9).toISOString()
      }
    ],
    purchaseOrders: [
      {
        id: 'po-701',
        poNumber: 'PO-2026-304',
        vendorName: 'Shenzhen Edge Hardware Supply',
        vendorEmail: 'orders@edgehardware.co',
        itemId: 'invitem-3',
        itemName: 'Wireless Warehouse Barcode & RFID Scanner',
        qty: 25,
        unitCost: 110,
        totalCost: 2750,
        expectedDate: '2026-12-05',
        status: 'ordered' as 'ordered' | 'received' | 'cancelled',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
      },
      {
        id: 'po-700',
        poNumber: 'PO-2026-301',
        vendorName: 'YubiKey Enterprise Distribution',
        vendorEmail: 'channel@yubidist.com',
        itemId: 'invitem-4',
        itemName: 'Zero-Trust Hardware FIDO2 Security Key (Pack of 5)',
        qty: 20,
        unitCost: 120,
        totalCost: 2400,
        expectedDate: '2026-11-20',
        status: 'received' as 'ordered' | 'received' | 'cancelled',
        createdAt: new Date(Date.now() - 86400000 * 11).toISOString()
      }
    ],
    supportTickets: [
      {
        id: 'tkt-901',
        ticketNumber: 'TKT-1048',
        requesterName: 'Hannah Chen',
        requesterEmail: 'h.chen@northstarlogistics.io',
        company: 'Northstar Logistics Group',
        subject: 'SSO SAML metadata certificate rotation before Dec 15 cutoff',
        category: 'Enterprise SLA' as 'Technical' | 'Billing' | 'Onboarding' | 'Enterprise SLA' | 'Feature Request',
        priority: 'urgent' as 'low' | 'medium' | 'high' | 'urgent',
        status: 'in-progress' as 'open' | 'in-progress' | 'waiting-client' | 'resolved',
        assignee: 'Devon Lane',
        notes: 'Staging IdP cert verified; production cutover window booked.',
        replies: [
          {
            id: 'rep-901-1',
            author: 'Hannah Chen',
            role: 'Requester',
            message: 'Hello team, our Okta tenant certificate expires on Dec 15. We have uploaded our new IdP metadata XML to the shared drive.',
            timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
            isInternal: false
          },
          {
            id: 'rep-901-2',
            author: 'Devon Lane',
            role: 'Lead Cloud Architect',
            message: 'Verified Okta x509 cert in staging environment. Scheduled zero-downtime rollover window for Friday 02:00 UTC.',
            timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
            isInternal: false
          }
        ],
        createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'tkt-902',
        ticketNumber: 'TKT-1047',
        requesterName: 'Liam OConnor',
        requesterEmail: 'liam@beaconroasters.com',
        company: 'Beacon Coffee Roasters',
        subject: 'Need additional 3 POS receipt printer tax profiles configured',
        category: 'Onboarding' as 'Technical' | 'Billing' | 'Onboarding' | 'Enterprise SLA' | 'Feature Request',
        priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
        status: 'open' as 'open' | 'in-progress' | 'waiting-client' | 'resolved',
        assignee: 'Jenny Wilson',
        notes: 'Awaiting regional VAT breakdown sheet from store manager.',
        replies: [
          {
            id: 'rep-902-1',
            author: 'Liam OConnor',
            role: 'Requester',
            message: 'We are deploying 3 additional retail counters next Monday and need separate tax rule profiles for roasted beans vs beverage service.',
            timestamp: new Date(Date.now() - 86400000).toISOString(),
            isInternal: false
          }
        ],
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 12).toISOString()
      },
      {
        id: 'tkt-903',
        ticketNumber: 'TKT-1044',
        requesterName: 'Elena Rostova',
        requesterEmail: 'elena.rostova@globalfin.org',
        company: 'GlobalFin Holdings',
        subject: 'Export Q4 General Ledger CSV reconciliation format',
        category: 'Billing' as 'Technical' | 'Billing' | 'Onboarding' | 'Enterprise SLA' | 'Feature Request',
        priority: 'low' as 'low' | 'medium' | 'high' | 'urgent',
        status: 'resolved' as 'open' | 'in-progress' | 'waiting-client' | 'resolved',
        assignee: 'Arif Hasan',
        notes: 'Sent updated CSV export columns mapping.',
        replies: [
          {
            id: 'rep-903-1',
            author: 'Elena Rostova',
            role: 'Requester',
            message: 'Could we get our custom chart of accounts codes mapped onto the ERP general ledger export?',
            timestamp: new Date(Date.now() - 86400000 * 4).toISOString(),
            isInternal: false
          },
          {
            id: 'rep-903-2',
            author: 'Arif Hasan',
            role: 'FinOps Controller',
            message: 'Export schema updated and verified with your external auditor. The CSV export button in Accounting now outputs your custom COA fields.',
            timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
            isInternal: false
          }
        ],
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 2).toISOString()
      }
    ],
    dailyChecklists: [
      {
        id: 'chk-1',
        title: 'Reconcile overnight Stripe SaaS & POS settlement batch',
        owner: 'Arif Hasan',
        shift: 'Morning Open' as 'Morning Open' | 'Midday Ops' | 'Evening Close',
        completed: true,
        completedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
        notes: 'Matched 100% with Stripe Treasury payout.'
      },
      {
        id: 'chk-2',
        title: 'Review low-stock SKU alerts and approve vendor PO dispatches',
        owner: 'Devon Lane',
        shift: 'Morning Open' as 'Morning Open' | 'Midday Ops' | 'Evening Close',
        completed: false,
        notes: 'WKS-RFID-SCAN below reorder level (5 units left).'
      },
      {
        id: 'chk-3',
        title: 'Triage urgent Enterprise SLA tickets & pending quote inquiries',
        owner: 'Jenny Wilson',
        shift: 'Midday Ops' as 'Morning Open' | 'Midday Ops' | 'Evening Close',
        completed: false,
        notes: 'TKT-1048 active with Northstar.'
      },
      {
        id: 'chk-4',
        title: 'Export daily ledger snapshot & close POS register',
        owner: 'Brooklyn Simmons',
        shift: 'Evening Close' as 'Morning Open' | 'Midday Ops' | 'Evening Close',
        completed: false,
        notes: ''
      }
    ],
    vendors: [
      {
        id: 'vnd-1',
        name: 'Shenzhen Edge Hardware Supply',
        contactPerson: 'Kevin Zhang',
        email: 'orders@edgehardware.co',
        phone: '+86 755 8329 1100',
        category: 'Hardware & POS',
        paymentTerms: 'Net 30',
        leadTimeDays: 7,
        rating: 4.8,
        status: 'active' as const
      },
      {
        id: 'vnd-2',
        name: 'YubiKey Enterprise Distribution',
        contactPerson: 'Sarah Lindqvist',
        email: 'channel@yubidist.com',
        phone: '+46 8 555 1920',
        category: 'Security & Auth',
        paymentTerms: 'Due on Receipt',
        leadTimeDays: 3,
        rating: 5.0,
        status: 'active' as const
      },
      {
        id: 'vnd-3',
        name: 'Amazon Web Services Cloud Infrastructure',
        contactPerson: 'Enterprise TAM Desk',
        email: 'billing@aws.amazon.com',
        phone: '+1 800-AWS-CLOUD',
        category: 'Cloud Hosting',
        paymentTerms: 'Monthly Invoicing',
        leadTimeDays: 1,
        rating: 4.9,
        status: 'active' as const
      },
      {
        id: 'vnd-4',
        name: 'Stripe Treasury & Merchant Services',
        contactPerson: 'Global Merchant Desk',
        email: 'merchant-support@stripe.com',
        phone: '+1 888 926 2289',
        category: 'Payment Gateway',
        paymentTerms: '2-Day Rolling Payout',
        leadTimeDays: 1,
        rating: 4.9,
        status: 'active' as const
      }
    ],
    attendance: [
      {
        id: 'att-1',
        employeeId: 'emp-101',
        employeeName: 'Brooklyn Simmons',
        date: new Date().toISOString().slice(0, 10),
        clockIn: '08:30',
        clockOut: '17:15',
        workHours: 8.75,
        status: 'present' as const
      },
      {
        id: 'att-2',
        employeeId: 'emp-102',
        employeeName: 'Devon Lane',
        date: new Date().toISOString().slice(0, 10),
        clockIn: '08:50',
        clockOut: '17:30',
        workHours: 8.6,
        status: 'remote' as const
      },
      {
        id: 'att-3',
        employeeId: 'emp-103',
        employeeName: 'Jenny Wilson',
        date: new Date().toISOString().slice(0, 10),
        clockIn: '09:05',
        clockOut: '17:45',
        workHours: 8.6,
        status: 'present' as const
      },
      {
        id: 'att-4',
        employeeId: 'emp-104',
        employeeName: 'Arif Hasan',
        date: new Date().toISOString().slice(0, 10),
        clockIn: '09:00',
        clockOut: '17:00',
        workHours: 8.0,
        status: 'present' as const
      }
    ]
  };
}

type CmsDatabase = ReturnType<typeof createSeedState>;

function loadDatabase(): CmsDatabase {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      const seed = createSeedState();
      const needsLayoutUpgrade = !parsed.schemaVersion || Number(parsed.schemaVersion) < 2;
      const migratedUsers: AdminUser[] = Array.isArray(parsed.adminUsers)
        ? parsed.adminUsers.map((u: AdminUser) => ({
            ...u,
            password: u.password && !String(u.password).startsWith('scrypt:') ? hashPassword(String(u.password)) : u.password
          }))
        : seed.adminUsers;
      return {
        ...seed,
        ...parsed,
        schemaVersion: 5,
        adminUsers: migratedUsers,
        settings: { ...seed.settings, ...(parsed.settings || {}) },
        themeOptions: { ...seed.themeOptions, ...(parsed.themeOptions || {}) },
        bookingSettings: { ...seed.bookingSettings, ...(parsed.bookingSettings || {}) },
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : seed.bookings,
        deals: Array.isArray(parsed.deals) ? parsed.deals : seed.deals,
        engagements: Array.isArray(parsed.engagements) ? parsed.engagements : seed.engagements,
        invoices: Array.isArray(parsed.invoices) ? parsed.invoices : seed.invoices,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : seed.tasks,
        mediaAssets: Array.isArray(parsed.mediaAssets) ? parsed.mediaAssets : seed.mediaAssets,
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : seed.auditLogs,
        issuedLicenses: Array.isArray(parsed.issuedLicenses) ? parsed.issuedLicenses : seed.issuedLicenses,
        revokedLicenseIds: Array.isArray(parsed.revokedLicenseIds) ? parsed.revokedLicenseIds : seed.revokedLicenseIds,
        employees: Array.isArray(parsed.employees) ? parsed.employees : seed.employees,
        leaveRequests: Array.isArray(parsed.leaveRequests) ? parsed.leaveRequests : seed.leaveRequests,
        payrollRuns: Array.isArray(parsed.payrollRuns) ? parsed.payrollRuns : seed.payrollRuns,
        ledgerTransactions: Array.isArray(parsed.ledgerTransactions) ? parsed.ledgerTransactions : seed.ledgerTransactions,
        inventoryItems: Array.isArray(parsed.inventoryItems) ? parsed.inventoryItems : seed.inventoryItems,
        salesOrders: Array.isArray(parsed.salesOrders) ? parsed.salesOrders : seed.salesOrders,
        purchaseOrders: Array.isArray(parsed.purchaseOrders) ? parsed.purchaseOrders : seed.purchaseOrders,
        supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : seed.supportTickets,
        dailyChecklists: Array.isArray(parsed.dailyChecklists) ? parsed.dailyChecklists : seed.dailyChecklists,
        vendors: Array.isArray(parsed.vendors) ? parsed.vendors : seed.vendors,
        attendance: Array.isArray(parsed.attendance) ? parsed.attendance : seed.attendance,
        homepageTemplates: Array.isArray(parsed.homepageTemplates) && parsed.homepageTemplates.length >= 20
          ? (() => {
              const merged = parsed.homepageTemplates.map((hp: any, idx: number) => {
                const fallback = seed.homepageTemplates.find((s) => s.id === hp.id) || seed.homepageTemplates[idx] || seed.homepageTemplates[0];
                return {
                  ...fallback,
                  ...hp,
                  layoutVariant: needsLayoutUpgrade ? fallback.layoutVariant : (hp.layoutVariant || fallback.layoutVariant),
                  animationPreset: hp.animationPreset || fallback.animationPreset || 'smooth-lift',
                  sections: {
                    ...fallback.sections,
                    ...(hp.sections || {}),
                    businessCategories: hp.sections?.businessCategories ?? true
                  }
                };
              });
              const existingIds = new Set(merged.map((m: any) => m.id));
              for (const s of seed.homepageTemplates) {
                if (!existingIds.has(s.id)) merged.push(s);
              }
              return merged;
            })()
          : seed.homepageTemplates,
        innerPages: Array.isArray(parsed.innerPages) && parsed.innerPages.length >= 15
          ? (() => {
              const merged = parsed.innerPages.map((pg: any, idx: number) => {
                const fallback = seed.innerPages.find((s) => s.id === pg.id) || seed.innerPages[idx] || seed.innerPages[0];
                return {
                  ...fallback,
                  ...pg,
                  animationStyle: pg.animationStyle || fallback.animationStyle || 'fade-up',
                  bodyContent: pg.bodyContent ?? fallback.bodyContent,
                  metrics: Array.isArray(pg.metrics) && pg.metrics.length > 0 ? pg.metrics : fallback.metrics,
                  highlights: Array.isArray(pg.highlights) && pg.highlights.length > 0 ? pg.highlights : fallback.highlights
                };
              });
              const existingIds = new Set(merged.map((m: any) => m.id));
              for (const s of seed.innerPages) {
                if (!existingIds.has(s.id)) merged.push(s);
              }
              return merged;
            })()
          : seed.innerPages,
        businessCategories: Array.isArray(parsed.businessCategories) && parsed.businessCategories.length > 0
          ? (() => {
              const existingIds = new Set(parsed.businessCategories.map((c: any) => c.id));
              const merged = [...parsed.businessCategories];
              for (const s of seed.businessCategories) {
                if (!existingIds.has(s.id)) merged.push(s);
              }
              return merged;
            })()
          : seed.businessCategories
      };
    }
  } catch (err) {
    console.warn('[Workshop iT] Failed to load workshop-cms.json, initializing fresh seed:', err);
  }
  const initial = createSeedState();
  saveDatabase(initial);
  return initial;
}

function saveDatabase(dbState: CmsDatabase) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf8');
  } catch (err) {
    console.error('[Workshop iT] Error persisting workshop-cms.json:', err);
  }
}

let db: CmsDatabase = loadDatabase();

function sanitizeUrl(raw: unknown): string {
  const val = String(raw ?? '').trim();
  if (!val) return '';
  if (val.startsWith('/')) return val;
  if (/^https?:\/\//i.test(val)) return val;
  return '';
}

function logAudit(req: express.Request, action: string, target: string) {
  const actor = (req as any).adminUser?.name || (req as any).adminUser?.username || 'System Admin';
  db.auditLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor,
    action,
    target,
    timestamp: new Date().toISOString()
  });
  if (db.auditLogs.length > 150) {
    db.auditLogs = db.auditLogs.slice(0, 150);
  }
}

function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = (req.headers['x-admin-token'] as string) ||
    (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : '');

  if (!token || !adminSessions.has(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in to Workshop iT Admin.' });
  }
  const session = adminSessions.get(token)!;
  if (Date.now() > session.expiresAt) {
    adminSessions.delete(token);
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
  (req as any).adminUser = session;
  (req as any).adminToken = token;
  next();
}

function requireSuperAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const session = (req as any).adminUser as AdminSession | undefined;
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }
  if (!session.superUser) {
    return res.status(403).json({ error: 'Super Administrator privileges are required for this action.' });
  }
  const user = db.adminUsers.find((u) => u.id === session.userId);
  if (!user || !user.super_user) {
    return res.status(403).json({ error: 'Super Administrator privileges are required for this action.' });
  }
  next();
}

// ============================================================================
// DOMAIN INSTALLATION & ACTIVATION WIZARD ENDPOINTS
// ============================================================================
app.get('/api/install/status', (req, res) => {
  const lock = readInstallLock();
  const dbCfg = readDbConfigSafe();
  let writableDataDir = false;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.accessSync(DATA_DIR, fs.constants.W_OK);
    writableDataDir = true;
  } catch {
    writableDataDir = false;
  }

  res.json({
    installed: Boolean(lock?.installed),
    mode: lock?.mode || 'licensed-buyer',
    canOwnerBypass: hasVendorSigningCapability(DATA_DIR),
    currentDomain: getRequestDomain(req),
    protocol: req.headers['x-forwarded-proto'] ? String(req.headers['x-forwarded-proto']).split(',')[0] : req.protocol,
    nodeVersion: process.version,
    writableDataDir,
    hasExistingData: fs.existsSync(DB_FILE),
    license: lock?.license || null,
    database: lock?.database || dbCfg || null
  });
});

app.post('/api/install/owner-bypass', installLimiter, (_req, res) => {
  if (!hasVendorSigningCapability(DATA_DIR)) {
    return res.status(403).json({ error: 'Owner workspace mode is not available on buyer installations.' });
  }
  try {
    if (fs.existsSync(BUYER_SIM_MARKER)) fs.unlinkSync(BUYER_SIM_MARKER);
    const lock = writeOwnerWorkspaceLock();
    res.json({ success: true, lock });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to restore owner workspace.' });
  }
});

app.post('/api/install/verify-license', installLimiter, (req, res) => {
  if (readInstallLock()) {
    return res.status(403).json({ valid: false, error: 'Installation is already locked on this domain.' });
  }
  const { licenseKey } = req.body || {};
  const currentDomain = getRequestDomain(req);
  const check = verifyLicenseKey(String(licenseKey || ''), currentDomain, DATA_DIR, db.revokedLicenseIds || []);
  if (!check.valid) {
    return res.status(400).json({ valid: false, error: check.reason || 'Invalid license key.', currentDomain });
  }
  res.json({
    valid: true,
    licenseId: check.licenseId,
    tier: check.tier,
    boundDomain: check.boundDomain,
    expiresAt: check.expiresAt,
    currentDomain
  });
});

app.post('/api/install/test-db', installLimiter, async (req, res) => {
  if (readInstallLock()) {
    return res.status(403).json({ ok: false, error: 'Installation is already locked on this domain.' });
  }
  const { engine, host, port, dbName, dbUser } = req.body || {};
  const cleanEngine = ['local', 'postgres', 'mysql'].includes(engine) ? (engine as 'local' | 'postgres' | 'mysql') : 'local';

  if (cleanEngine === 'local') {
    try {
      if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.accessSync(DATA_DIR, fs.constants.W_OK);
      return res.json({
        ok: true,
        engine: 'local',
        message: 'Local Persistent Store (/data) is writable and ready for domain deployment.'
      });
    } catch {
      return res.status(500).json({ ok: false, error: 'Data directory is not writable on this hosting server.' });
    }
  }

  if (!host || !dbName || !dbUser) {
    return res.status(400).json({ ok: false, error: 'Database host, database name, and username are required.' });
  }
  const parsedPort = Number(port || (cleanEngine === 'mysql' ? 3306 : 5432));
  if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
    return res.status(400).json({ ok: false, error: 'Database port must be between 1 and 65535.' });
  }

  const probe = await testTcpReachability(String(host).trim(), parsedPort, 3500);
  if (!probe.ok) {
    return res.status(400).json({
      ok: false,
      error: `Unable to connect to ${cleanEngine.toUpperCase()} at ${String(host).trim()}:${parsedPort} — ${probe.error}`
    });
  }

  res.json({
    ok: true,
    engine: cleanEngine,
    latencyMs: probe.latencyMs,
    message: `Verified network reachability to ${cleanEngine.toUpperCase()} server (${String(host).trim()}:${parsedPort}) in ${probe.latencyMs}ms.`
  });
});

app.post('/api/install/complete', installLimiter, async (req, res) => {
  if (readInstallLock()) {
    return res.status(403).json({ error: 'Application is already installed and locked on this domain.' });
  }

  const { licenseKey, database, site, admin } = req.body || {};
  const currentDomain = getRequestDomain(req);

  const check = verifyLicenseKey(String(licenseKey || ''), currentDomain, DATA_DIR, db.revokedLicenseIds || []);
  if (!check.valid || !check.licenseId || !check.tier || !check.boundDomain) {
    return res.status(400).json({ error: check.reason || 'Valid activation key is required.' });
  }

  const adminUsername = String(admin?.username || '').trim().toLowerCase();
  const adminEmail = String(admin?.email || '').trim().toLowerCase();
  const adminPassword = String(admin?.password || '');
  if (adminUsername.length < 3 || !adminEmail.includes('@') || adminPassword.length < 8) {
    return res.status(400).json({ error: 'Valid admin username, email, and password (min 8 characters) are required.' });
  }

  const engine = ['local', 'postgres', 'mysql'].includes(database?.engine)
    ? (database.engine as 'local' | 'postgres' | 'mysql')
    : 'local';
  const prefix = sanitizeTablePrefix(String(database?.prefix || 'wsit_'));
  const port = engine === 'local' ? undefined : Number(database?.port || (engine === 'mysql' ? 3306 : 5432));

  if (engine !== 'local') {
    if (!database?.host || !database?.dbName || !database?.dbUser) {
      return res.status(400).json({ error: 'Host, database name, and username are required for external SQL databases.' });
    }
  }

  const seedMode = site?.seedMode === 'clean' ? 'clean' : 'demo';
  const preservedIssued = [...(db.issuedLicenses || [])];
  const preservedRevoked = [...(db.revokedLicenseIds || [])];
  const freshSeed = createSeedState();

  if (seedMode === 'clean') {
    freshSeed.quotes = [];
    freshSeed.contacts = [];
    freshSeed.applications = [];
    freshSeed.subscribers = [];
    freshSeed.deals = [];
    freshSeed.engagements = [];
    freshSeed.invoices = [];
    freshSeed.tasks = [];
    freshSeed.employees = [];
    freshSeed.leaveRequests = [];
    freshSeed.payrollRuns = [];
    freshSeed.ledgerTransactions = [];
    freshSeed.inventoryItems = [];
    freshSeed.salesOrders = [];
    freshSeed.purchaseOrders = [];
    freshSeed.supportTickets = [];
    freshSeed.dailyChecklists = [];
    freshSeed.vendors = [];
    freshSeed.attendance = [];
    freshSeed.adminUsers = [];
  }

  const primaryAdmin: AdminUser = {
    id: 1,
    first_name: String(admin?.firstName || 'Primary').trim(),
    last_name: String(admin?.lastName || 'Admin').trim(),
    username: adminUsername,
    email: adminEmail,
    password: hashPassword(adminPassword),
    role: 'Super Admin',
    super_user: true,
    status: 'activated',
    last_login: new Date().toISOString()
  };

  if (seedMode === 'clean') {
    freshSeed.adminUsers = [primaryAdmin];
  } else {
    freshSeed.adminUsers = [primaryAdmin, ...freshSeed.adminUsers.filter((u) => u.id !== 1)];
  }

  freshSeed.settings.brandName = String(site?.brandName || 'Workshop iT').trim();
  freshSeed.settings.site_title = String(site?.siteTitle || `${freshSeed.settings.brandName} — Enterprise Platform`).trim();
  if (site?.supportEmail) freshSeed.settings.email = String(site.supportEmail).trim();
  if (site?.currencyCode) freshSeed.settings.currencyCode = String(site.currencyCode).trim().toUpperCase();
  if (site?.currencySymbol) freshSeed.settings.currencySymbol = String(site.currencySymbol).trim();
  freshSeed.issuedLicenses = preservedIssued;
  freshSeed.revokedLicenseIds = preservedRevoked;
  freshSeed.auditLogs = [
    {
      id: `log-install-${Date.now()}`,
      actor: `${primaryAdmin.first_name} ${primaryAdmin.last_name}`,
      action: 'Completed fresh domain installation',
      target: `${currentDomain} · License ${check.licenseId} · DB ${engine.toUpperCase()}`,
      timestamp: new Date().toISOString()
    },
    ...freshSeed.auditLogs
  ];

  db = freshSeed;
  saveDatabase(db);

  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  // Persist server-only DB config securely
  const dbConfigRecord = {
    engine,
    host: engine === 'local' ? undefined : String(database.host).trim(),
    port,
    dbName: engine === 'local' ? undefined : String(database.dbName).trim(),
    dbUser: engine === 'local' ? undefined : String(database.dbUser).trim(),
    dbPassword: engine === 'local' ? undefined : String(database.dbPassword || ''),
    prefix,
    ssl: Boolean(database?.ssl),
    configuredAt: new Date().toISOString()
  };
  fs.writeFileSync(DB_CONFIG_FILE, JSON.stringify(dbConfigRecord, null, 2), { encoding: 'utf8', mode: 0o600 });
  try {
    fs.chmodSync(DB_CONFIG_FILE, 0o600);
  } catch {
    // ignore
  }

  let sqlSchemaFile: string | undefined;
  if (engine === 'postgres' || engine === 'mysql') {
    const ddl = buildSqlSchema(engine, prefix);
    fs.writeFileSync(path.join(DATA_DIR, 'workshop_it_schema.sql'), ddl, 'utf8');
    sqlSchemaFile = 'data/workshop_it_schema.sql';
  }

  const lockPayload: InstallLockData = {
    installed: true,
    mode: 'licensed-buyer',
    version: '4.0.0',
    installedAt: new Date().toISOString(),
    license: {
      licenseId: check.licenseId,
      tier: check.tier,
      boundDomain: check.boundDomain,
      installedDomain: currentDomain,
      expiresAt: check.expiresAt || null
    },
    database: {
      engine,
      host: dbConfigRecord.host,
      port: dbConfigRecord.port,
      dbName: dbConfigRecord.dbName,
      prefix
    }
  };
  if (fs.existsSync(BUYER_SIM_MARKER)) {
    fs.unlinkSync(BUYER_SIM_MARKER);
  }
  fs.writeFileSync(INSTALL_LOCK_FILE, JSON.stringify(lockPayload, null, 2), 'utf8');

  // Clear previous sessions & issue fresh session for the newly installed Super Admin
  adminSessions.clear();
  const token = crypto.randomBytes(24).toString('hex');
  const sessionUser: AdminSession = {
    userId: primaryAdmin.id,
    username: primaryAdmin.username,
    name: `${primaryAdmin.first_name} ${primaryAdmin.last_name}`,
    role: primaryAdmin.role,
    email: primaryAdmin.email,
    superUser: true,
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS
  };
  adminSessions.set(token, sessionUser);

  res.status(201).json({
    success: true,
    lock: lockPayload,
    sqlSchemaFile,
    token,
    user: sessionUser
  });
});

// Public Endpoints
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    brand: db.settings.brandName || 'Workshop iT',
    installed: Boolean(readInstallLock()),
    activeHomepage: db.themeOptions.activeHomepage
  });
});

app.get('/api/site-data', (_req, res) => {
  res.json({
    settings: db.settings,
    themeOptions: db.themeOptions,
    homepageTemplates: db.homepageTemplates,
    innerPages: db.innerPages,
    businessCategories: db.businessCategories,
    announcements: db.announcements,
    services: db.services,
    projects: db.projects,
    pricing: db.pricing,
    team: db.team,
    testimonials: db.testimonials,
    faqs: db.faqs,
    blogPosts: db.blogPosts,
    careers: db.careers
  });
});

// Public Demo Showcase Credentials (Only active on Owner Showcase URL, never in buyer builds)
app.get('/api/admin/demo-access', (_req, res) => {
  if (!isOwnerShowcaseActive()) {
    return res.json({ enabled: false });
  }
  res.json({
    enabled: true,
    username: 'demo',
    password: DEMO_VIEWER_PASSWORD,
    role: 'Demo Reviewer'
  });
});

// Admin Authentication
app.post('/api/admin/login', loginLimiter, (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username/email and password are required.' });
  }

  const cleanUser = String(username).trim().toLowerCase();

  // Dynamic Demo Reviewer login strictly when Owner Showcase Mode is active
  if (
    isOwnerShowcaseActive() &&
    (cleanUser === 'demo' || cleanUser === 'demo@workshop-it.com') &&
    String(password) === DEMO_VIEWER_PASSWORD
  ) {
    const token = crypto.randomBytes(24).toString('hex');
    const sessionUser: AdminSession = {
      userId: 999,
      username: 'demo',
      name: 'Demo Reviewer',
      role: 'Demo Reviewer',
      email: 'demo@workshop-it.com',
      superUser: false,
      createdAt: Date.now(),
      expiresAt: Date.now() + SESSION_TTL_MS
    };
    adminSessions.set(token, sessionUser);
    return res.json({ success: true, token, user: sessionUser });
  }

  const envOverride = process.env.ADMIN_PASSCODE?.trim();
  const found = db.adminUsers.find(
    (u) =>
      (u.username.toLowerCase() === cleanUser || u.email.toLowerCase() === cleanUser) &&
      ((envOverride && u.username === 'admin' && password === envOverride) || verifyPassword(String(password), u.password))
  );

  if (!found) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  if (found.status !== 'activated') {
    return res.status(403).json({ error: 'This administrator account is currently deactivated.' });
  }

  found.last_login = new Date().toISOString();
  saveDatabase(db);

  const token = crypto.randomBytes(24).toString('hex');
  const sessionUser: AdminSession = {
    userId: found.id,
    username: found.username,
    name: `${found.first_name} ${found.last_name}`,
    role: found.role,
    email: found.email,
    superUser: Boolean(found.super_user),
    createdAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS
  };
  adminSessions.set(token, sessionUser);

  res.json({ success: true, token, user: sessionUser });
});

app.get('/api/admin/session', requireAdminAuth, (req, res) => {
  res.json({ authenticated: true, user: (req as any).adminUser });
});

app.post('/api/admin/logout', (req, res) => {
  const token = (req.headers['x-admin-token'] as string) || '';
  if (token) {
    adminSessions.delete(token);
  }
  res.json({ success: true });
});

// Theme Options & Active Default Homepage (Persisted)
app.put('/api/admin/theme-options', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  if (body.activeHomepage && db.homepageTemplates.some((h) => h.id === body.activeHomepage)) {
    db.themeOptions.activeHomepage = body.activeHomepage;
    const target = db.homepageTemplates.find((h) => h.id === body.activeHomepage);
    if (target) target.enabled = true;
  }
  if (['multi', 'single'].includes(body.navigationMode)) {
    db.themeOptions.navigationMode = body.navigationMode;
  }
  if (typeof body.primaryColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(body.primaryColor)) {
    db.themeOptions.primaryColor = body.primaryColor;
  }
  if (typeof body.secondaryColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(body.secondaryColor)) {
    db.themeOptions.secondaryColor = body.secondaryColor;
  }
  if (['urbanist-jakarta', 'outfit-dmsans', 'playfair-jakarta'].includes(body.fontPair)) {
    db.themeOptions.fontPair = body.fontPair;
  }
  if (['dark', 'light'].includes(body.footerStyle)) {
    db.themeOptions.footerStyle = body.footerStyle;
  }
  if (typeof body.showAnnouncements === 'boolean') db.themeOptions.showAnnouncements = body.showAnnouncements;
  if (typeof body.showPricing === 'boolean') db.themeOptions.showPricing = body.showPricing;
  if (typeof body.showCareers === 'boolean') db.themeOptions.showCareers = body.showCareers;
  if (typeof body.showNewsletter === 'boolean') db.themeOptions.showNewsletter = body.showNewsletter;
  if (typeof body.showFacilities === 'boolean') db.themeOptions.showFacilities = body.showFacilities;
  if (typeof body.showDemoSwitcher === 'boolean') db.themeOptions.showDemoSwitcher = body.showDemoSwitcher;
  if (typeof body.stickyHeader === 'boolean') db.themeOptions.stickyHeader = body.stickyHeader;
  if (typeof body.maintenanceMode === 'boolean') db.themeOptions.maintenanceMode = body.maintenanceMode;
  if (body.maintenanceTitle !== undefined) db.themeOptions.maintenanceTitle = String(body.maintenanceTitle);
  if (body.maintenanceMessage !== undefined) db.themeOptions.maintenanceMessage = String(body.maintenanceMessage);
  if (typeof body.cookieBannerEnabled === 'boolean') db.themeOptions.cookieBannerEnabled = body.cookieBannerEnabled;
  if (body.cookieBannerText !== undefined) db.themeOptions.cookieBannerText = String(body.cookieBannerText);

  logAudit(req, 'Updated theme & platform mode', `${db.themeOptions.navigationMode} · ${db.themeOptions.activeHomepage}`);
  saveDatabase(db);
  res.json({ success: true, themeOptions: db.themeOptions, homepageTemplates: db.homepageTemplates });
});

// Homepage Templates (20+): Activate/Deactivate, Set Default, Customize, Create
app.post('/api/admin/homepages', requireAdminAuth, (req, res) => {
  const { name, industry, categoryGroup, layoutVariant, animationPreset, pageMode, kicker, headline, subheadline, ctaText, accentColor, heroImage } = req.body;
  if (!name || !headline) {
    return res.status(400).json({ error: 'Template name and headline are required.' });
  }
  const allowedHeroVariants = [
    'vrdesk-startup',
    'split-video', 'editorial-center', 'risk-estimator', 'dual-gallery', 'carousel-enterprise', 'tech-bento',
    'saas-workspace', 'security-shield', 'finops-ledger', 'legal-dossier', 'tax-timeline', 'equity-portfolio',
    'brand-marquee', 'commerce-showcase', 'growth-funnel', 'supply-telemetry', 'proptech-portfolio', 'talent-matrix', 'academy-tracks',
    'energy-grid', 'clinical-pipeline', 'fintech-terminal', 'hospitality-kitchen', 'avionics-telemetry', 'motion-cinema', 'spatial-blueprint', 'ev-fleet-telematics'
  ];
  const slugBase = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom-page';
  const id = `${slugBase}-${Date.now().toString().slice(-4)}`;
  const num = String(db.homepageTemplates.length + 1).padStart(2, '0');
  const created = {
    id,
    number: num,
    name: String(name).trim(),
    industry: String(industry || 'Custom Agency').trim(),
    categoryGroup: (['Finance & Legal', 'Tech & AI', 'Agency & Creative', 'Enterprise & Ops'].includes(categoryGroup) ? categoryGroup : 'Agency & Creative') as any,
    layoutVariant: (allowedHeroVariants.includes(layoutVariant) ? layoutVariant : 'split-video') as any,
    animationPreset: (['smooth-lift', 'kinetic-float', 'stagger-wave', 'editorial-glide'].includes(animationPreset) ? animationPreset : 'kinetic-float') as any,
    pageMode: (pageMode === 'single' ? 'single' : 'multi') as 'multi' | 'single',
    enabled: true,
    kicker: String(kicker || `${num} · ${name}`).trim(),
    headline: String(headline).trim(),
    subheadline: String(subheadline || 'Tailored advisory and production software engineering for modern organizations.').trim(),
    ctaText: String(ctaText || 'Schedule Discovery Call').trim(),
    secondaryCtaText: 'Explore Services',
    trustNote: `Trusted across ${String(industry || 'enterprise').trim()} deployments`,
    seoTitle: `Workshop iT — ${String(name).trim()}`,
    seoDescription: String(subheadline || 'Tailored advisory and software engineering.').trim(),
    accentColor: /^#[0-9A-Fa-f]{6}$/.test(String(accentColor || '')) ? String(accentColor) : '#0055FF',
    heroImage: sanitizeUrl(heroImage) || '/images/hero_consulting.jpg',
    metrics: [
      { value: '450+', label: 'Engagements' },
      { value: '98%', label: 'Retention' },
      { value: '35+', label: 'Principals' },
      { value: '24/7', label: 'SLA Support' }
    ],
    highlights: ['Custom Workflow Design', 'Dedicated Retainer Pod', 'Audit-Ready Delivery'],
    sections: {
      businessCategories: true, about: true, services: true, projects: true, pricing: true,
      team: true, testimonials: true, careers: false, blog: true, faq: true, contact: true
    }
  };
  db.homepageTemplates.push(created);
  logAudit(req, 'Created homepage template', created.name);
  saveDatabase(db);
  res.status(201).json({ success: true, homepage: created });
});

app.put('/api/admin/homepages/:id', requireAdminAuth, (req, res) => {
  const item = db.homepageTemplates.find((h) => h.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Homepage template not found.' });
  const body = req.body || {};
  if (body.name !== undefined) item.name = String(body.name);
  if (body.industry !== undefined) item.industry = String(body.industry);
  if (body.categoryGroup !== undefined) item.categoryGroup = body.categoryGroup;
  if (body.layoutVariant !== undefined) item.layoutVariant = body.layoutVariant;
  if (['smooth-lift', 'kinetic-float', 'stagger-wave', 'editorial-glide'].includes(body.animationPreset)) {
    item.animationPreset = body.animationPreset;
  }
  if (body.pageMode === 'multi' || body.pageMode === 'single') item.pageMode = body.pageMode;
  if (typeof body.enabled === 'boolean') item.enabled = body.enabled;
  if (body.kicker !== undefined) item.kicker = String(body.kicker);
  if (body.headline !== undefined) item.headline = String(body.headline);
  if (body.subheadline !== undefined) item.subheadline = String(body.subheadline);
  if (body.ctaText !== undefined) item.ctaText = String(body.ctaText);
  if (body.secondaryCtaText !== undefined) item.secondaryCtaText = String(body.secondaryCtaText);
  if (body.trustNote !== undefined) item.trustNote = String(body.trustNote);
  if (body.seoTitle !== undefined) item.seoTitle = String(body.seoTitle);
  if (body.seoDescription !== undefined) item.seoDescription = String(body.seoDescription);
  if (typeof body.accentColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(body.accentColor)) item.accentColor = body.accentColor;
  if (body.heroImage !== undefined) item.heroImage = String(body.heroImage);
  if (Array.isArray(body.metrics)) {
    item.metrics = body.metrics.map((m: any) => ({ value: String(m.value || ''), label: String(m.label || '') })).filter((m: any) => m.value && m.label);
  }
  if (Array.isArray(body.highlights)) {
    item.highlights = body.highlights.map(String).filter(Boolean);
  }
  if (body.sections && typeof body.sections === 'object') {
    item.sections = { ...item.sections, ...body.sections };
  }
  saveDatabase(db);
  res.json({ success: true, homepage: item });
});

app.patch('/api/admin/homepages/:id/toggle', requireAdminAuth, (req, res) => {
  const item = db.homepageTemplates.find((h) => h.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Homepage template not found.' });
  if (item.id === db.themeOptions.activeHomepage && item.enabled) {
    return res.status(400).json({ error: 'Cannot deactivate the currently active default homepage. Switch default first.' });
  }
  item.enabled = !item.enabled;
  saveDatabase(db);
  res.json({ success: true, homepage: item });
});

app.post('/api/admin/homepages/:id/activate', requireAdminAuth, (req, res) => {
  const item = db.homepageTemplates.find((h) => h.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Homepage template not found.' });
  item.enabled = true;
  db.themeOptions.activeHomepage = item.id;
  db.themeOptions.primaryColor = item.accentColor || db.themeOptions.primaryColor;
  db.themeOptions.navigationMode = item.pageMode;
  saveDatabase(db);
  res.json({ success: true, themeOptions: db.themeOptions, homepage: item });
});

// Inner Pages & Variants CRUD / Activation
app.put('/api/admin/inner-pages/:id', requireAdminAuth, (req, res) => {
  const page = db.innerPages.find((p) => p.id === req.params.id);
  if (!page) return res.status(404).json({ error: 'Inner page template not found.' });
  const body = req.body || {};
  if (body.name !== undefined) page.name = String(body.name);
  if (body.description !== undefined) page.description = String(body.description);
  if (body.kicker !== undefined) page.kicker = String(body.kicker);
  if (body.headline !== undefined) page.headline = String(body.headline);
  if (body.subheadline !== undefined) page.subheadline = String(body.subheadline);
  if (body.bodyContent !== undefined) page.bodyContent = String(body.bodyContent);
  if (body.ctaText !== undefined) page.ctaText = String(body.ctaText);
  if (body.seoTitle !== undefined) page.seoTitle = String(body.seoTitle);
  if (body.seoDescription !== undefined) page.seoDescription = String(body.seoDescription);
  if (['fade-up', 'slide-stagger', 'scale-reveal'].includes(body.animationStyle)) page.animationStyle = body.animationStyle;
  if (typeof body.accentColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(body.accentColor)) page.accentColor = body.accentColor;
  if (Array.isArray(body.metrics)) {
    page.metrics = body.metrics.map((m: any) => ({ value: String(m.value || ''), label: String(m.label || '') })).filter((m: any) => m.value && m.label);
  }
  if (Array.isArray(body.highlights)) {
    page.highlights = body.highlights.map(String).filter(Boolean);
  }
  if (typeof body.enabled === 'boolean') page.enabled = body.enabled;
  saveDatabase(db);
  res.json({ success: true, innerPage: page });
});

app.patch('/api/admin/inner-pages/:id/toggle', requireAdminAuth, (req, res) => {
  const page = db.innerPages.find((p) => p.id === req.params.id);
  if (!page) return res.status(404).json({ error: 'Inner page template not found.' });

  page.enabled = !page.enabled;
  if (!page.enabled && page.isDefault) {
    page.isDefault = false;
    const replacement = db.innerPages.find((p) => p.category === page.category && p.enabled);
    if (replacement) {
      replacement.isDefault = true;
    }
  } else if (page.enabled) {
    const hasDefault = db.innerPages.some((p) => p.category === page.category && p.enabled && p.isDefault);
    if (!hasDefault) {
      page.isDefault = true;
    }
  }

  saveDatabase(db);
  res.json({ success: true, innerPage: page, innerPages: db.innerPages });
});

app.patch('/api/admin/inner-pages/category/:category/toggle', requireAdminAuth, (req, res) => {
  const cat = String(req.params.category);
  const matching = db.innerPages.filter((p) => p.category === cat);
  if (matching.length === 0) {
    return res.status(404).json({ error: 'Page category not found.' });
  }
  const currentlyActive = matching.some((p) => p.enabled);
  const nextEnabled = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !currentlyActive;

  matching.forEach((p, idx) => {
    p.enabled = nextEnabled;
    if (!nextEnabled) {
      p.isDefault = false;
    } else if (idx === 0 && !matching.some((m) => m.isDefault)) {
      p.isDefault = true;
    }
  });

  saveDatabase(db);
  res.json({ success: true, category: cat, enabled: nextEnabled, innerPages: db.innerPages });
});

app.post('/api/admin/inner-pages/:id/set-default', requireAdminAuth, (req, res) => {
  const page = db.innerPages.find((p) => p.id === req.params.id);
  if (!page) return res.status(404).json({ error: 'Inner page template not found.' });
  page.enabled = true;
  db.innerPages.forEach((p) => {
    if (p.category === page.category) {
      p.isDefault = p.id === page.id;
    }
  });
  saveDatabase(db);
  res.json({ success: true, innerPage: page, innerPages: db.innerPages });
});

// Business Categories & Dynamic Options CRUD
app.post('/api/admin/business-categories', requireAdminAuth, (req, res) => {
  const { name, sectorGroup, tagline, description, outcomeMetric, outcomeLabel, timeline, options, recommendedDemoId, targetRoute } = req.body;
  if (!name || !tagline) {
    return res.status(400).json({ error: 'Category name and tagline are required.' });
  }
  const created = {
    id: `cat-${Date.now()}`,
    name: String(name).trim(),
    sectorGroup: (['Finance & Legal', 'Tech & AI', 'Agency & Creative', 'Enterprise & Ops'].includes(sectorGroup) ? sectorGroup : 'Enterprise & Ops') as any,
    tagline: String(tagline).trim(),
    description: String(description || tagline).trim(),
    outcomeMetric: String(outcomeMetric || '98%').trim(),
    outcomeLabel: String(outcomeLabel || 'Client SLA Score').trim(),
    timeline: String(timeline || '4–6 Week Delivery').trim(),
    options: Array.isArray(options) ? options.map(String).filter(Boolean) : ['Advisory Audit', 'Custom Engineering', 'Managed SLA'],
    recommendedDemoId: String(recommendedDemoId || 'finance'),
    targetRoute: String(targetRoute || '/services'),
    enabled: true
  };
  db.businessCategories.push(created);
  saveDatabase(db);
  res.status(201).json({ success: true, category: created });
});

app.put('/api/admin/business-categories/:id', requireAdminAuth, (req, res) => {
  const item = db.businessCategories.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Business category not found.' });
  const body = req.body || {};
  if (body.name !== undefined) item.name = String(body.name);
  if (body.sectorGroup !== undefined) item.sectorGroup = body.sectorGroup;
  if (body.tagline !== undefined) item.tagline = String(body.tagline);
  if (body.description !== undefined) item.description = String(body.description);
  if (body.outcomeMetric !== undefined) item.outcomeMetric = String(body.outcomeMetric);
  if (body.outcomeLabel !== undefined) item.outcomeLabel = String(body.outcomeLabel);
  if (body.timeline !== undefined) item.timeline = String(body.timeline);
  if (Array.isArray(body.options)) item.options = body.options.map(String).filter(Boolean);
  if (body.recommendedDemoId !== undefined) item.recommendedDemoId = String(body.recommendedDemoId);
  if (body.targetRoute !== undefined) item.targetRoute = String(body.targetRoute);
  if (typeof body.enabled === 'boolean') item.enabled = body.enabled;
  saveDatabase(db);
  res.json({ success: true, category: item });
});

app.patch('/api/admin/business-categories/:id/toggle', requireAdminAuth, (req, res) => {
  const item = db.businessCategories.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Business category not found.' });
  item.enabled = !item.enabled;
  saveDatabase(db);
  res.json({ success: true, category: item });
});

app.delete('/api/admin/business-categories/:id', requireAdminAuth, (req, res) => {
  const idx = db.businessCategories.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Business category not found.' });
  db.businessCategories.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Announcements CRUD
app.post('/api/admin/announcements', requireAdminAuth, (req, res) => {
  const { title, content, bgColor, textColor } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }
  const item = {
    id: Date.now(),
    title: String(title).trim(),
    content: String(content).trim(),
    active: true,
    bgColor: String(bgColor || '#0F172A'),
    textColor: String(textColor || '#F8FAFC')
  };
  db.announcements.unshift(item);
  saveDatabase(db);
  res.status(201).json({ success: true, announcement: item });
});

app.put('/api/admin/announcements/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const item = db.announcements.find((a) => a.id === id);
  if (!item) return res.status(404).json({ error: 'Announcement not found' });
  const { title, content, bgColor, textColor, active } = req.body;
  if (title !== undefined) item.title = String(title).trim();
  if (content !== undefined) item.content = String(content).trim();
  if (bgColor !== undefined) item.bgColor = String(bgColor);
  if (textColor !== undefined) item.textColor = String(textColor);
  if (typeof active === 'boolean') item.active = active;
  saveDatabase(db);
  res.json({ success: true, announcement: item });
});

app.patch('/api/admin/announcements/:id/toggle', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const item = db.announcements.find(a => a.id === id);
  if (!item) return res.status(404).json({ error: 'Announcement not found' });
  item.active = !item.active;
  saveDatabase(db);
  res.json({ success: true, announcement: item });
});

app.delete('/api/admin/announcements/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.announcements.findIndex(a => a.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Announcement not found' });
  db.announcements.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// General & SEO Settings
app.put('/api/admin/settings', requireAdminAuth, (req, res) => {
  const b = req.body || {};
  if (b.site_title !== undefined) db.settings.site_title = String(b.site_title);
  if (b.brandName !== undefined) db.settings.brandName = String(b.brandName);
  if (b.tagline !== undefined) db.settings.tagline = String(b.tagline);
  if (b.description !== undefined) db.settings.description = String(b.description);
  if (b.seo_description !== undefined) db.settings.seo_description = String(b.seo_description);
  if (b.phone !== undefined) db.settings.phone = String(b.phone);
  if (b.email !== undefined) db.settings.email = String(b.email);
  if (b.address !== undefined) db.settings.address = String(b.address);
  if (b.hours !== undefined) db.settings.hours = String(b.hours);
  if (b.foundedYear !== undefined) db.settings.foundedYear = String(b.foundedYear);
  if (b.primaryCtaLabel !== undefined) db.settings.primaryCtaLabel = String(b.primaryCtaLabel).trim() || 'Schedule Audit';
  if (b.currencyCode !== undefined) db.settings.currencyCode = String(b.currencyCode).trim() || 'USD';
  if (b.currencySymbol !== undefined) db.settings.currencySymbol = String(b.currencySymbol).trim() || '$';
  if (b.timezone !== undefined) db.settings.timezone = String(b.timezone).trim() || 'America/New_York';
  if (b.linkedinUrl !== undefined) db.settings.linkedinUrl = sanitizeUrl(b.linkedinUrl);
  if (b.twitterUrl !== undefined) db.settings.twitterUrl = sanitizeUrl(b.twitterUrl);
  if (b.githubUrl !== undefined) db.settings.githubUrl = sanitizeUrl(b.githubUrl);
  if (b.googleAnalyticsId !== undefined) db.settings.googleAnalyticsId = String(b.googleAnalyticsId).trim();
  if (typeof b.robotsIndex === 'boolean') db.settings.robotsIndex = b.robotsIndex;
  if (['all', 'business', 'startup', 'agency', 'enterprise', 'saas'].includes(b.companyProfileType)) {
    db.settings.companyProfileType = b.companyProfileType;
  }
  logAudit(req, 'Updated general & SEO settings', db.settings.brandName);
  saveDatabase(db);
  res.json({ success: true, settings: db.settings });
});

// Services CRUD
app.post('/api/admin/services', requireAdminAuth, (req, res) => {
  const { name, category, tag, description, features, image } = req.body;
  if (!name || !description) {
    return res.status(400).json({ error: 'Service name and description are required.' });
  }
  const newService = {
    id: Date.now(),
    name: String(name).trim(),
    category: String(category || 'Digital Innovation').trim(),
    tag: String(tag || 'Featured').trim(),
    description: String(description).trim(),
    features: Array.isArray(features) && features.length > 0
      ? features.map(String)
      : ['Custom Implementation', 'Dedicated Advisory', '24/7 SLA Support'],
    image: sanitizeUrl(image) || '/images/service_ai_tech.jpg',
    views: 1,
    featured: true
  };
  db.services.unshift(newService);
  logAudit(req, 'Created service', newService.name);
  saveDatabase(db);
  res.status(201).json({ success: true, service: newService });
});

app.put('/api/admin/services/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const item = db.services.find((s) => s.id === id);
  if (!item) return res.status(404).json({ error: 'Service not found' });
  const { name, category, tag, description, features, image, featured } = req.body;
  if (name !== undefined) item.name = String(name).trim();
  if (category !== undefined) item.category = String(category).trim();
  if (tag !== undefined) item.tag = String(tag).trim();
  if (description !== undefined) item.description = String(description).trim();
  if (Array.isArray(features)) item.features = features.map(String).filter(Boolean);
  if (image !== undefined) item.image = sanitizeUrl(image) || item.image;
  if (typeof featured === 'boolean') item.featured = featured;
  saveDatabase(db);
  res.json({ success: true, service: item });
});

app.delete('/api/admin/services/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.services.findIndex(s => s.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Service not found' });
  db.services.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Projects CRUD
app.post('/api/admin/projects', requireAdminAuth, (req, res) => {
  const { title, category, client, location, description, statLabel, statValue, image } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: 'Project title and description are required.' });
  }
  const newProject = {
    id: Date.now(),
    title: String(title).trim(),
    category: String(category || 'AI & Automation').trim(),
    client: String(client || 'Enterprise Partner').trim(),
    location: String(location || 'Global').trim(),
    description: String(description).trim(),
    image: sanitizeUrl(image) || '/images/case_study_enterprise.jpg',
    stats: { label: String(statLabel || 'Impact'), value: String(statValue || '100%') },
    year: String(new Date().getFullYear())
  };
  db.projects.unshift(newProject);
  logAudit(req, 'Created case study', newProject.title);
  saveDatabase(db);
  res.status(201).json({ success: true, project: newProject });
});

app.put('/api/admin/projects/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const item = db.projects.find((p) => p.id === id);
  if (!item) return res.status(404).json({ error: 'Project not found' });
  const { title, category, client, location, description, statLabel, statValue, image, year } = req.body;
  if (title !== undefined) item.title = String(title).trim();
  if (category !== undefined) item.category = String(category).trim();
  if (client !== undefined) item.client = String(client).trim();
  if (location !== undefined) item.location = String(location).trim();
  if (description !== undefined) item.description = String(description).trim();
  if (image !== undefined) item.image = sanitizeUrl(image) || item.image;
  if (year !== undefined) item.year = String(year).trim();
  if (statLabel !== undefined || statValue !== undefined) {
    item.stats = {
      label: String(statLabel ?? item.stats?.label ?? 'Impact'),
      value: String(statValue ?? item.stats?.value ?? '100%')
    };
  }
  saveDatabase(db);
  res.json({ success: true, project: item });
});

app.delete('/api/admin/projects/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.projects.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found' });
  db.projects.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Pricing CRUD
app.post('/api/admin/pricing', requireAdminAuth, (req, res) => {
  const { name, tagline, monthlyPrice, annualPrice, features, isPopular, actionText } = req.body;
  if (!name || !monthlyPrice) {
    return res.status(400).json({ error: 'Plan name and monthly price are required.' });
  }
  const cleanName = String(name).trim();
  const plan = {
    id: Date.now(),
    name: cleanName,
    tagline: String(tagline || 'Custom enterprise retainer').trim(),
    monthlyPrice: Number(monthlyPrice),
    annualPrice: Number(annualPrice || Math.round(Number(monthlyPrice) * 0.8)),
    features: Array.isArray(features) && features.length > 0 ? features.map(String).filter(Boolean) : ['Dedicated Advisory', 'Monthly Reporting'],
    isPopular: Boolean(isPopular),
    actionText: String(actionText || `Select ${cleanName}`).trim()
  };
  db.pricing.push(plan);
  logAudit(req, 'Created pricing tier', cleanName);
  saveDatabase(db);
  res.status(201).json({ success: true, plan });
});

app.put('/api/admin/pricing/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const plan = db.pricing.find((p) => p.id === id);
  if (!plan) return res.status(404).json({ error: 'Pricing plan not found' });
  const { name, tagline, monthlyPrice, annualPrice, features, isPopular, actionText } = req.body;
  if (name !== undefined) {
    plan.name = String(name).trim();
    if (actionText === undefined) plan.actionText = `Select ${plan.name}`;
  }
  if (actionText !== undefined) plan.actionText = String(actionText).trim();
  if (tagline !== undefined) plan.tagline = String(tagline).trim();
  if (monthlyPrice !== undefined) plan.monthlyPrice = Number(monthlyPrice);
  if (annualPrice !== undefined) plan.annualPrice = Number(annualPrice);
  if (Array.isArray(features)) plan.features = features.map(String).filter(Boolean);
  if (typeof isPopular === 'boolean') plan.isPopular = isPopular;
  logAudit(req, 'Updated pricing tier', plan.name);
  saveDatabase(db);
  res.json({ success: true, plan });
});

app.delete('/api/admin/pricing/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.pricing.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Pricing plan not found' });
  const removed = db.pricing[idx];
  db.pricing.splice(idx, 1);
  logAudit(req, 'Deleted pricing tier', removed.name);
  saveDatabase(db);
  res.json({ success: true });
});

// Testimonials CRUD
app.post('/api/admin/testimonials', requireAdminAuth, (req, res) => {
  const { name, company, role, content, rating, image } = req.body;
  if (!name || !content) {
    return res.status(400).json({ error: 'Client name and review content are required.' });
  }
  const item = {
    id: Date.now(),
    name: String(name).trim(),
    company: String(company || 'Enterprise Client').trim(),
    role: String(role || 'Executive Sponsor').trim(),
    content: String(content).trim(),
    rating: Math.min(5, Math.max(1, Number(rating || 5))),
    image: sanitizeUrl(image) || '/images/about_workshop.jpg'
  };
  db.testimonials.unshift(item);
  logAudit(req, 'Published testimonial', `${item.name} · ${item.company}`);
  saveDatabase(db);
  res.status(201).json({ success: true, testimonial: item });
});

app.put('/api/admin/testimonials/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const item = db.testimonials.find((t) => t.id === id);
  if (!item) return res.status(404).json({ error: 'Testimonial not found' });
  const { name, company, role, content, rating, image } = req.body;
  if (name !== undefined) item.name = String(name).trim();
  if (company !== undefined) item.company = String(company).trim();
  if (role !== undefined) item.role = String(role).trim();
  if (content !== undefined) item.content = String(content).trim();
  if (rating !== undefined) item.rating = Math.min(5, Math.max(1, Number(rating)));
  if (image !== undefined) {
    const cleanImg = sanitizeUrl(image);
    if (cleanImg) item.image = cleanImg;
  }
  logAudit(req, 'Updated testimonial', `${item.name} · ${item.company}`);
  saveDatabase(db);
  res.json({ success: true, testimonial: item });
});

app.delete('/api/admin/testimonials/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.testimonials.findIndex((t) => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Testimonial not found' });
  const removed = db.testimonials[idx];
  db.testimonials.splice(idx, 1);
  logAudit(req, 'Deleted testimonial', removed.name);
  saveDatabase(db);
  res.json({ success: true });
});

// Blog Insights CRUD
app.post('/api/admin/blog', requireAdminAuth, (req, res) => {
  const { title, category, summary, author, readTime, image, date } = req.body;
  if (!title || !summary) {
    return res.status(400).json({ error: 'Article title and summary are required.' });
  }
  const post = {
    id: Date.now(),
    title: String(title).trim(),
    category: String(category || 'Strategy').trim(),
    summary: String(summary).trim(),
    date: String(date || new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })).trim(),
    readTime: String(readTime || '5 min read').trim(),
    image: sanitizeUrl(image) || '/images/hero_consulting.jpg',
    author: String(author || 'Workshop Editorial').trim()
  };
  db.blogPosts.unshift(post);
  logAudit(req, 'Published insight article', post.title);
  saveDatabase(db);
  res.status(201).json({ success: true, post });
});

app.put('/api/admin/blog/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const post = db.blogPosts.find((b) => b.id === id);
  if (!post) return res.status(404).json({ error: 'Article not found' });
  const { title, category, summary, author, readTime, image, date } = req.body;
  if (title !== undefined) post.title = String(title).trim();
  if (category !== undefined) post.category = String(category).trim();
  if (summary !== undefined) post.summary = String(summary).trim();
  if (author !== undefined) post.author = String(author).trim();
  if (readTime !== undefined) post.readTime = String(readTime).trim();
  if (date !== undefined && String(date).trim()) post.date = String(date).trim();
  if (image !== undefined) {
    const cleanImg = sanitizeUrl(image);
    if (cleanImg) post.image = cleanImg;
  }
  logAudit(req, 'Updated insight article', post.title);
  saveDatabase(db);
  res.json({ success: true, post });
});

app.delete('/api/admin/blog/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.blogPosts.findIndex(b => b.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Article not found' });
  const removed = db.blogPosts[idx];
  db.blogPosts.splice(idx, 1);
  logAudit(req, 'Deleted insight article', removed.title);
  saveDatabase(db);
  res.json({ success: true });
});

// FAQ CRUD
app.post('/api/admin/faqs', requireAdminAuth, (req, res) => {
  const { category, question, answer } = req.body;
  if (!question || !answer) {
    return res.status(400).json({ error: 'Question and answer are required.' });
  }
  const faq = {
    id: Date.now(),
    category: String(category || 'General').trim(),
    question: String(question).trim(),
    answer: String(answer).trim()
  };
  db.faqs.push(faq);
  logAudit(req, 'Created FAQ', faq.question);
  saveDatabase(db);
  res.status(201).json({ success: true, faq });
});

app.put('/api/admin/faqs/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const faq = db.faqs.find((f) => f.id === id);
  if (!faq) return res.status(404).json({ error: 'FAQ not found' });
  const { category, question, answer } = req.body;
  if (category !== undefined) faq.category = String(category).trim();
  if (question !== undefined) faq.question = String(question).trim();
  if (answer !== undefined) faq.answer = String(answer).trim();
  logAudit(req, 'Updated FAQ', faq.question);
  saveDatabase(db);
  res.json({ success: true, faq });
});

app.delete('/api/admin/faqs/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.faqs.findIndex(f => f.id === id);
  if (idx === -1) return res.status(404).json({ error: 'FAQ not found' });
  const removed = db.faqs[idx];
  db.faqs.splice(idx, 1);
  logAudit(req, 'Deleted FAQ', removed.question);
  saveDatabase(db);
  res.json({ success: true });
});

// Team CRUD
app.post('/api/admin/team', requireAdminAuth, (req, res) => {
  const { name, role, location, email, phone, photo, bio, skills } = req.body;
  if (!name || !role) {
    return res.status(400).json({ error: 'Name and role are required.' });
  }
  const normalizedSkills = Array.isArray(skills) && skills.length > 0
    ? skills
        .map((s: any) => ({
          name: String(s?.name || '').trim(),
          level: Math.min(100, Math.max(10, Number(s?.level || 90)))
        }))
        .filter((s: any) => s.name)
    : [
        { name: 'Architecture', level: 92 },
        { name: 'Advisory', level: 90 }
      ];
  const member = {
    id: Date.now(),
    name: String(name).trim(),
    role: String(role).trim(),
    location: String(location || 'Remote').trim(),
    email: String(email || 'team@workshop-it.com').trim(),
    phone: String(phone || '+1 (555) 010-2000').trim(),
    photo: sanitizeUrl(photo) || '',
    bio: String(bio || 'Senior advisor at Workshop iT Consulting.').trim(),
    skills: normalizedSkills
  };
  db.team.push(member);
  logAudit(req, 'Added leadership member', `${member.name} · ${member.role}`);
  saveDatabase(db);
  res.status(201).json({ success: true, member });
});

app.put('/api/admin/team/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const member = db.team.find((m) => m.id === id);
  if (!member) return res.status(404).json({ error: 'Team member not found' });
  const { name, role, location, email, phone, photo, bio, skills } = req.body;
  if (name !== undefined) member.name = String(name).trim();
  if (role !== undefined) member.role = String(role).trim();
  if (location !== undefined) member.location = String(location).trim();
  if (email !== undefined) member.email = String(email).trim();
  if (phone !== undefined) member.phone = String(phone).trim();
  if (photo !== undefined) member.photo = sanitizeUrl(photo) || '';
  if (bio !== undefined) member.bio = String(bio).trim();
  if (Array.isArray(skills)) {
    member.skills = skills
      .map((s: any) => ({
        name: String(s?.name || '').trim(),
        level: Math.min(100, Math.max(10, Number(s?.level || 90)))
      }))
      .filter((s: any) => s.name);
  }
  logAudit(req, 'Updated leadership member', member.name);
  saveDatabase(db);
  res.json({ success: true, member });
});

app.delete('/api/admin/team/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.team.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Team member not found' });
  const removed = db.team[idx];
  db.team.splice(idx, 1);
  logAudit(req, 'Removed leadership member', removed.name);
  saveDatabase(db);
  res.json({ success: true });
});

// Careers CRUD
app.post('/api/admin/careers', requireAdminAuth, (req, res) => {
  const { title, type, department, location, salary, description, requirements, image } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: 'Job title and description are required.' });
  }
  const role = {
    id: Date.now(),
    title: String(title).trim(),
    type: String(type || 'Full-Time').trim(),
    department: String(department || 'Engineering').trim(),
    location: String(location || 'Remote').trim(),
    salary: String(salary || '$120,000 - $155,000').trim(),
    description: String(description).trim(),
    requirements:
      Array.isArray(requirements) && requirements.length > 0
        ? requirements.map(String).filter(Boolean)
        : ['Relevant enterprise domain experience', 'Strong architectural communication'],
    image: sanitizeUrl(image) || '/images/about_workshop.jpg'
  };
  db.careers.unshift(role);
  logAudit(req, 'Published career role', role.title);
  saveDatabase(db);
  res.status(201).json({ success: true, career: role });
});

app.put('/api/admin/careers/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const role = db.careers.find((c) => c.id === id);
  if (!role) return res.status(404).json({ error: 'Career opening not found' });
  const { title, type, department, location, salary, description, requirements, image } = req.body;
  if (title !== undefined) role.title = String(title).trim();
  if (type !== undefined) role.type = String(type).trim();
  if (department !== undefined) role.department = String(department).trim();
  if (location !== undefined) role.location = String(location).trim();
  if (salary !== undefined) role.salary = String(salary).trim();
  if (description !== undefined) role.description = String(description).trim();
  if (Array.isArray(requirements)) {
    role.requirements = requirements.map(String).filter(Boolean);
  }
  if (image !== undefined) {
    const cleanImg = sanitizeUrl(image);
    if (cleanImg) role.image = cleanImg;
  }
  logAudit(req, 'Updated career role', role.title);
  saveDatabase(db);
  res.json({ success: true, career: role });
});

app.delete('/api/admin/careers/:id', requireAdminAuth, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.careers.findIndex(c => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Career opening not found' });
  const removed = db.careers[idx];
  db.careers.splice(idx, 1);
  logAudit(req, 'Deleted career role', removed.title);
  saveDatabase(db);
  res.json({ success: true });
});

// Admin ACL Users & Roles
app.get('/api/admin/users', requireAdminAuth, (_req, res) => {
  const safeUsers = db.adminUsers.map(({ password: _pw, ...rest }) => rest);
  res.json({ users: safeUsers });
});

app.post('/api/admin/users', requireAdminAuth, requireSuperAdmin, (req, res) => {
  const { first_name, last_name, username, email, role, super_user } = req.body;
  if (!first_name || !email || !username) {
    return res.status(400).json({ error: 'First name, username, and email are required.' });
  }

  const newUser: AdminUser = {
    id: Date.now(),
    first_name: String(first_name).trim(),
    last_name: String(last_name || '').trim(),
    username: String(username).trim().toLowerCase(),
    email: String(email).trim().toLowerCase(),
    password: hashPassword(process.env.ADMIN_STAFF_PASSWORD || crypto.randomBytes(12).toString('hex')),
    role: String(role || 'Advisory Editor'),
    super_user: Boolean(super_user),
    status: 'activated',
    last_login: new Date().toISOString()
  };

  db.adminUsers.push(newUser);
  logAudit(req, 'Created admin account', `${newUser.username} (${newUser.role})`);
  saveDatabase(db);
  const { password: _pw, ...safeUser } = newUser;
  res.status(201).json({ success: true, user: safeUser });
});

app.patch('/api/admin/users/:id/toggle', requireAdminAuth, requireSuperAdmin, (req, res) => {
  const id = Number(req.params.id);
  const user = db.adminUsers.find(u => u.id === id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.id === 1 || user.username === 'admin') return res.status(400).json({ error: 'Primary super admin cannot be deactivated.' });
  user.status = user.status === 'activated' ? 'deactivated' : 'activated';
  logAudit(req, 'Toggled admin account status', `${user.username} -> ${user.status}`);
  saveDatabase(db);
  const { password: _pw, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
});

app.delete('/api/admin/users/:id', requireAdminAuth, requireSuperAdmin, (req, res) => {
  const id = Number(req.params.id);
  const idx = db.adminUsers.findIndex(u => u.id === id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  if (db.adminUsers[idx].id === 1 || db.adminUsers[idx].username === 'admin') {
    return res.status(400).json({ error: 'Cannot delete primary admin.' });
  }
  const removed = db.adminUsers[idx];
  db.adminUsers.splice(idx, 1);
  logAudit(req, 'Removed admin account', removed.username);
  saveDatabase(db);
  res.json({ success: true });
});

app.get('/api/admin/roles', requireAdminAuth, (_req, res) => {
  res.json({ roles: db.adminRoles });
});

// Factory Reset Demo Data (Super Admin only)
app.post('/api/admin/reset-demo', requireAdminAuth, requireSuperAdmin, (req, res) => {
  const preservedUsers = db.adminUsers;
  const preservedLicenses = db.issuedLicenses;
  const preservedRevoked = db.revokedLicenseIds;
  db = createSeedState();
  db.adminUsers = preservedUsers;
  db.issuedLicenses = preservedLicenses;
  db.revokedLicenseIds = preservedRevoked;
  logAudit(req, 'Restored demo dataset', 'Factory demo reset');
  saveDatabase(db);
  res.json({ success: true, message: 'All Workshop iT demo data restored to factory defaults.' });
});

// Leads & Inquiries (Public POST rate-limited, Admin-Authenticated GET/PATCH/DELETE)
app.get('/api/quotes', requireAdminAuth, (_req, res) => {
  res.json({ quotes: db.quotes });
});

app.post('/api/quotes', publicFormLimiter, (req, res) => {
  const {
    name,
    email,
    phone,
    company,
    website,
    service,
    workload,
    engagementModel,
    budget,
    startDate,
    timezone,
    sourcePage,
    message
  } = req.body || {};

  if (!name || !email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Valid name and business email are required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const normalizedService = String(service || 'General Virtual Assistance').trim();
  // Prevent exact duplicate rapid re-submissions within 2 minutes
  const recentDuplicate = db.quotes.find(
    (q: any) =>
      String(q.email || '').toLowerCase() === normalizedEmail &&
      String(q.service || '') === normalizedService &&
      Date.now() - new Date(q.createdAt).getTime() < 120000
  );
  if (recentDuplicate) {
    return res.status(409).json({
      error: 'A similar quote request was already submitted moments ago. Our team has received it.'
    });
  }

  const newQuote = {
    id: `quote-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone || '').trim(),
    company: String(company || '').trim(),
    website: sanitizeUrl(website),
    service: normalizedService,
    workload: String(workload || '').trim(),
    engagementModel: String(engagementModel || 'Monthly Retainer').trim(),
    budget: String(budget || 'Flexible').trim(),
    startDate: String(startDate || '').trim(),
    timezone: String(timezone || db.settings.timezone || 'America/New_York').trim(),
    sourcePage: String(sourcePage || '/request-quote').trim(),
    message: String(message || '').trim(),
    internalNotes: '',
    assignedTo: 'Brooklyn Simmons',
    followUpDate: '',
    status: 'new' as any,
    createdAt: new Date().toISOString()
  };

  db.quotes.unshift(newQuote);
  saveDatabase(db);
  res.status(201).json({ success: true, quote: newQuote });
});

app.patch('/api/quotes/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const { status, internalNotes, assignedTo, followUpDate } = req.body || {};
  const allowedStatuses = ['new', 'reviewed', 'contacted', 'qualified', 'proposal-sent', 'converted', 'closed'];
  if (status !== undefined && !allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid quote status value' });
  }

  const item: any = db.quotes.find((q) => q.id === id);
  if (!item) return res.status(404).json({ error: 'Quote not found' });
  if (status !== undefined) item.status = status;
  if (internalNotes !== undefined) item.internalNotes = String(internalNotes);
  if (assignedTo !== undefined) item.assignedTo = String(assignedTo);
  if (followUpDate !== undefined) item.followUpDate = String(followUpDate);
  logAudit(req, 'Updated lead/quote status', `${item.name} -> ${item.status}`);
  saveDatabase(db);
  res.json({ success: true, quote: item });
});

app.delete('/api/quotes/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const idx = db.quotes.findIndex((q) => q.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Quote not found' });
  db.quotes.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

app.get('/api/contacts', requireAdminAuth, (_req, res) => {
  res.json({ contacts: db.contacts });
});

app.post('/api/contacts', publicFormLimiter, (req, res) => {
  const { name, email, phone, company, serviceInterest, subject, message, privacyConsent } = req.body || {};
  if (!name || !email || !String(email).includes('@') || !message) {
    return res.status(400).json({ error: 'Name, valid email, and message are required.' });
  }

  const newContact = {
    id: `msg-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone || '').trim(),
    company: String(company || '').trim(),
    serviceInterest: String(serviceInterest || '').trim(),
    subject: String(subject || 'General Inquiry').trim(),
    message: String(message).trim(),
    privacyConsent: privacyConsent !== false,
    createdAt: new Date().toISOString()
  };

  db.contacts.unshift(newContact);
  saveDatabase(db);
  res.status(201).json({ success: true, contact: newContact });
});

app.delete('/api/contacts/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const idx = db.contacts.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Message not found' });
  db.contacts.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

app.get('/api/careers/applications', requireAdminAuth, (_req, res) => {
  res.json({ applications: db.applications });
});

app.post('/api/careers/applications', publicFormLimiter, (req, res) => {
  const {
    roleTitle,
    department,
    applicantName,
    applicantEmail,
    phone,
    skills,
    experience,
    languages,
    availability,
    timezone,
    portfolioUrl,
    resumeUrl,
    profileUrl,
    privacyConsent,
    note
  } = req.body || {};

  if (!applicantName || !applicantEmail || !String(applicantEmail).includes('@') || !roleTitle) {
    return res.status(400).json({ error: 'Applicant name, valid email, and role are required.' });
  }
  if (privacyConsent === false) {
    return res.status(400).json({ error: 'Privacy policy acknowledgment is required to submit your application.' });
  }

  const cleanEmail = String(applicantEmail).trim().toLowerCase();
  const cleanRole = String(roleTitle).trim();
  const recentDup = db.applications.find(
    (a: any) =>
      String(a.applicantEmail || '').toLowerCase() === cleanEmail &&
      String(a.roleTitle || '') === cleanRole &&
      Date.now() - new Date(a.createdAt).getTime() < 120000
  );
  if (recentDup) {
    return res.status(409).json({
      error: 'You have already submitted an application for this role just now.'
    });
  }

  const newApp = {
    id: `app-${Date.now()}`,
    roleTitle: cleanRole,
    department: String(department || 'Virtual Assistance').trim(),
    applicantName: String(applicantName).trim(),
    applicantEmail: String(applicantEmail).trim(),
    phone: String(phone || '').trim(),
    skills: Array.isArray(skills) ? skills.map(String).filter(Boolean) : String(skills || '').split(',').map((s) => s.trim()).filter(Boolean),
    experience: String(experience || '').trim(),
    languages: String(languages || 'English').trim(),
    availability: String(availability || 'Part-time / Flexible').trim(),
    timezone: String(timezone || 'UTC').trim(),
    portfolioUrl: sanitizeUrl(portfolioUrl),
    resumeUrl: sanitizeUrl(resumeUrl),
    profileUrl: sanitizeUrl(profileUrl),
    note: String(note || '').trim(),
    status: 'New' as 'New' | 'Under Review' | 'Shortlisted' | 'Accepted' | 'Rejected' | 'Archived',
    internalNotes: '',
    createdAt: new Date().toISOString()
  };

  db.applications.unshift(newApp);
  saveDatabase(db);
  res.status(201).json({ success: true, application: newApp });
});

app.patch('/api/careers/applications/:id', requireAdminAuth, (req, res) => {
  const item: any = db.applications.find((a) => a.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Application not found' });
  const { status, internalNotes } = req.body || {};
  const allowedStatuses = ['New', 'Under Review', 'Shortlisted', 'Accepted', 'Rejected', 'Archived'];
  if (status !== undefined && !allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid application status.' });
  }
  if (status !== undefined) item.status = status;
  if (internalNotes !== undefined) item.internalNotes = String(internalNotes);
  logAudit(req, 'Updated recruitment application', `${item.applicantName} -> ${item.status || 'Reviewed'}`);
  saveDatabase(db);
  res.json({ success: true, application: item });
});

app.delete('/api/careers/applications/:id', requireAdminAuth, (req, res) => {
  const idx = db.applications.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Application not found' });
  db.applications.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Consultation Bookings (Real Persistence, Slot Generation & Conflict Prevention)
function computeSlotsForDate(dateStr: string) {
  const cfg = db.bookingSettings || {
    workingDays: [1, 2, 3, 4, 5],
    startHour: '09:00',
    endHour: '17:00',
    slotDurationMinutes: 30,
    bufferMinutes: 15,
    timezone: 'America/New_York',
    maxAdvanceDays: 30,
    confirmationNote: 'Details sent after review.'
  };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { validDate: false, workingDay: false, slots: [] as { time: string; available: boolean }[], cfg };
  }
  const dt = new Date(`${dateStr}T12:00:00Z`);
  const dayOfWeek = dt.getUTCDay(); // 0=Sun ... 6=Sat
  const workingDay = cfg.workingDays.includes(dayOfWeek);
  if (!workingDay) {
    return { validDate: true, workingDay: false, slots: [] as { time: string; available: boolean }[], cfg };
  }

  const [sh, sm] = cfg.startHour.split(':').map(Number);
  const [eh, em] = cfg.endHour.split(':').map(Number);
  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  const step = Math.max(15, Number(cfg.slotDurationMinutes || 30) + Number(cfg.bufferMinutes || 0));
  const duration = Math.max(15, Number(cfg.slotDurationMinutes || 30));

  const bookedSlots = new Set(
    (db.bookings || [])
      .filter((b: any) => b.preferredDate === dateStr && b.status !== 'cancelled')
      .map((b: any) => b.timeSlot)
  );

  const slots: { time: string; available: boolean }[] = [];
  for (let m = startMin; m + duration <= endMin; m += step) {
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    const time = `${hh}:${mm}`;
    slots.push({ time, available: !bookedSlots.has(time) });
  }
  return { validDate: true, workingDay: true, slots, cfg };
}

app.get('/api/bookings/slots', (req, res) => {
  const dateStr = String(req.query.date || new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const { validDate, workingDay, slots, cfg } = computeSlotsForDate(dateStr);
  if (!validDate) {
    return res.status(400).json({ error: 'Invalid date parameter (use YYYY-MM-DD).' });
  }
  res.json({
    date: dateStr,
    timezone: cfg.timezone,
    workingDay,
    slotDurationMinutes: cfg.slotDurationMinutes,
    slots
  });
});

app.post('/api/bookings', publicFormLimiter, (req, res) => {
  const { name, email, phone, company, serviceInterest, preferredDate, timeSlot, timezone, meetingFormat, notes } = req.body || {};
  if (!name || !email || !String(email).includes('@') || !preferredDate || !timeSlot) {
    return res.status(400).json({ error: 'Name, valid email, preferred date, and time slot are required.' });
  }

  const dateStr = String(preferredDate).trim();
  const slotStr = String(timeSlot).trim();
  const { validDate, workingDay, slots } = computeSlotsForDate(dateStr);
  if (!validDate || !workingDay) {
    return res.status(400).json({ error: 'Selected date is outside configured consultation working days.' });
  }

  const slotInfo = slots.find((s) => s.time === slotStr);
  if (!slotInfo) {
    return res.status(400).json({ error: 'Requested time slot does not match configured availability windows.' });
  }
  if (!slotInfo.available) {
    return res.status(409).json({
      error: 'That time slot has just been reserved. Please choose another available slot.'
    });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const dupPersonSameDay = (db.bookings || []).find(
    (b: any) =>
      String(b.email || '').toLowerCase() === cleanEmail &&
      b.preferredDate === dateStr &&
      b.status !== 'cancelled'
  );
  if (dupPersonSameDay) {
    return res.status(409).json({
      error: 'You already have an active consultation booking on this date.'
    });
  }

  if (!db.bookings) db.bookings = [];
  const allowedFormats = ['Google Meet', 'Zoom Video Call', 'Phone Discovery Call'];
  const newBooking = {
    id: `bk-${Date.now()}`,
    name: String(name).trim(),
    email: String(email).trim(),
    phone: String(phone || '').trim(),
    company: String(company || '').trim(),
    serviceInterest: String(serviceInterest || 'Virtual Assistant Discovery').trim(),
    preferredDate: dateStr,
    timeSlot: slotStr,
    timezone: String(timezone || db.bookingSettings?.timezone || 'America/New_York').trim(),
    meetingFormat: (allowedFormats.includes(meetingFormat) ? meetingFormat : 'Google Meet') as any,
    notes: String(notes || '').trim(),
    status: 'pending' as const,
    meetingLink: '',
    assignedStaff: 'Brooklyn Simmons',
    internalNotes: '',
    createdAt: new Date().toISOString()
  };

  db.bookings.unshift(newBooking as any);
  saveDatabase(db);
  res.status(201).json({
    success: true,
    booking: newBooking,
    confirmationNote: db.bookingSettings?.confirmationNote || 'Your consultation request is recorded.'
  });
});

app.get('/api/admin/bookings', requireAdminAuth, (_req, res) => {
  res.json({
    bookings: db.bookings || [],
    bookingSettings: db.bookingSettings
  });
});

app.patch('/api/admin/bookings/:id', requireAdminAuth, (req, res) => {
  if (!db.bookings) db.bookings = [];
  const item = db.bookings.find((b: any) => b.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Booking not found' });

  const { status, meetingLink, assignedStaff, internalNotes } = req.body || {};
  if (status !== undefined) {
    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status.' });
    }
    if (status === 'confirmed') {
      const conflict = db.bookings.find(
        (b: any) =>
          b.id !== item.id &&
          b.preferredDate === item.preferredDate &&
          b.timeSlot === item.timeSlot &&
          b.status === 'confirmed'
      );
      if (conflict) {
        return res.status(409).json({
          error: 'Another booking is already confirmed for this exact date and time slot.'
        });
      }
    }
    item.status = status;
  }
  if (meetingLink !== undefined) item.meetingLink = sanitizeUrl(meetingLink);
  if (assignedStaff !== undefined) item.assignedStaff = String(assignedStaff).trim();
  if (internalNotes !== undefined) item.internalNotes = String(internalNotes);
  (item as any).updatedAt = new Date().toISOString();

  logAudit(req, 'Updated consultation booking', `${item.name} (${item.preferredDate} ${item.timeSlot} -> ${item.status})`);
  saveDatabase(db);
  res.json({ success: true, booking: item });
});

app.delete('/api/admin/bookings/:id', requireAdminAuth, (req, res) => {
  if (!db.bookings) db.bookings = [];
  const idx = db.bookings.findIndex((b: any) => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Booking not found' });
  db.bookings.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

app.put('/api/admin/booking-settings', requireAdminAuth, (req, res) => {
  const b = req.body || {};
  const cfg = db.bookingSettings;
  if (Array.isArray(b.workingDays)) {
    cfg.workingDays = b.workingDays.map(Number).filter((d: number) => d >= 0 && d <= 6);
  }
  if (typeof b.startHour === 'string' && /^\d{2}:\d{2}$/.test(b.startHour)) cfg.startHour = b.startHour;
  if (typeof b.endHour === 'string' && /^\d{2}:\d{2}$/.test(b.endHour)) cfg.endHour = b.endHour;
  if (b.slotDurationMinutes !== undefined) cfg.slotDurationMinutes = Math.max(15, Math.min(120, Number(b.slotDurationMinutes)));
  if (b.bufferMinutes !== undefined) cfg.bufferMinutes = Math.max(0, Math.min(60, Number(b.bufferMinutes)));
  if (b.timezone !== undefined) cfg.timezone = String(b.timezone).trim() || 'America/New_York';
  if (b.maxAdvanceDays !== undefined) cfg.maxAdvanceDays = Math.max(7, Math.min(180, Number(b.maxAdvanceDays)));
  if (b.confirmationNote !== undefined) cfg.confirmationNote = String(b.confirmationNote).trim();

  logAudit(req, 'Updated booking availability settings', `${cfg.startHour}-${cfg.endHour} ${cfg.timezone}`);
  saveDatabase(db);
  res.json({ success: true, bookingSettings: cfg });
});

// Safe One-Click VRDesk Demo Importer (Preserves user-created records in Safe Merge mode)
app.post('/api/admin/demos/vrdesk/import', requireAdminAuth, (req, res) => {
  const mode = ['activate-only', 'safe-merge', 'full-vrdesk'].includes(req.body?.mode)
    ? req.body.mode
    : 'safe-merge';

  // Ensure vrdesk homepage template is registered
  const existingHp = db.homepageTemplates.find((h) => h.id === 'vrdesk');
  const vrTemplate = defaultHomepageTemplates.find((h) => h.id === 'vrdesk');
  if (!existingHp && vrTemplate) {
    db.homepageTemplates.unshift({ ...vrTemplate, sections: { ...vrTemplate.sections }, metrics: [...vrTemplate.metrics], highlights: [...vrTemplate.highlights] });
  } else if (existingHp) {
    existingHp.enabled = true;
    existingHp.layoutVariant = 'vrdesk-startup';
  }

  db.themeOptions.activeHomepage = 'vrdesk';
  db.themeOptions.primaryColor = '#0066FF';
  db.themeOptions.secondaryColor = '#0B1B36';
  db.themeOptions.navigationMode = 'multi';
  db.themeOptions.showPricing = true;
  db.themeOptions.showCareers = true;
  db.themeOptions.showNewsletter = true;

  const summary = {
    mode,
    homepageActivated: 'vrdesk',
    servicesAdded: 0,
    servicesSkipped: 0,
    pricingAdded: 0,
    pricingSkipped: 0,
    projectsAdded: 0,
    projectsSkipped: 0,
    testimonialsAdded: 0,
    testimonialsSkipped: 0,
    faqsAdded: 0,
    faqsSkipped: 0,
    blogPostsAdded: 0,
    blogPostsSkipped: 0,
    settingsUpdated: false
  };

  if (mode === 'full-vrdesk') {
    db.settings = {
      ...db.settings,
      site_title: 'VRDesk — Remote Virtual Assistants & Business Support',
      brandName: 'VRDesk',
      tagline: 'Your Remote Team. Your Business Advantage.',
      email: 'hello@vrdesk.com',
      phone: '+1 (555) 123-4567',
      address: 'Worldwide · Remote Operations',
      primaryCtaLabel: 'Hire a Virtual Assistant'
    };
    db.services = vrdeskServicesCatalog.map((s) => ({ ...s, features: [...s.features] }));
    db.pricing = vrdeskPricingPackages.map((p) => ({ ...p, features: [...p.features] }));
    db.projects = vrdeskDemoProjects.map((p) => ({ ...p, stats: p.stats ? { ...p.stats } : undefined }));
    db.testimonials = vrdeskDemoTestimonials.map((t) => ({ ...t }));
    db.faqs = vrdeskFaqsData.map((f) => ({ ...f }));
    db.blogPosts = vrdeskBlogPosts.map((b) => ({ ...b }));
    summary.servicesAdded = db.services.length;
    summary.pricingAdded = db.pricing.length;
    summary.projectsAdded = db.projects.length;
    summary.testimonialsAdded = db.testimonials.length;
    summary.faqsAdded = db.faqs.length;
    summary.blogPostsAdded = db.blogPosts.length;
    summary.settingsUpdated = true;
  } else if (mode === 'safe-merge') {
    // Non-destructive duplicate-aware import
    for (const s of vrdeskServicesCatalog) {
      const exists = db.services.some(
        (cur: any) => cur.slug === s.slug || cur.name.toLowerCase() === s.name.toLowerCase()
      );
      if (exists) summary.servicesSkipped++;
      else {
        db.services.push({ ...s, features: [...s.features] });
        summary.servicesAdded++;
      }
    }
    for (const p of vrdeskPricingPackages) {
      const exists = db.pricing.some((cur) => cur.name.toLowerCase() === p.name.toLowerCase());
      if (exists) summary.pricingSkipped++;
      else {
        db.pricing.push({ ...p, features: [...p.features] });
        summary.pricingAdded++;
      }
    }
    for (const pr of vrdeskDemoProjects) {
      const exists = db.projects.some((cur) => cur.title.toLowerCase() === pr.title.toLowerCase());
      if (exists) summary.projectsSkipped++;
      else {
        db.projects.push({ ...pr, stats: pr.stats ? { ...pr.stats } : undefined });
        summary.projectsAdded++;
      }
    }
    for (const t of vrdeskDemoTestimonials) {
      const exists = db.testimonials.some((cur) => cur.name.toLowerCase() === t.name.toLowerCase());
      if (exists) summary.testimonialsSkipped++;
      else {
        db.testimonials.push({ ...t });
        summary.testimonialsAdded++;
      }
    }
    for (const f of vrdeskFaqsData) {
      const exists = db.faqs.some((cur) => cur.question.toLowerCase() === f.question.toLowerCase());
      if (exists) summary.faqsSkipped++;
      else {
        db.faqs.push({ ...f });
        summary.faqsAdded++;
      }
    }
    for (const b of vrdeskBlogPosts) {
      const exists = db.blogPosts.some((cur) => cur.title.toLowerCase() === b.title.toLowerCase());
      if (exists) summary.blogPostsSkipped++;
      else {
        db.blogPosts.push({ ...b });
        summary.blogPostsAdded++;
      }
    }
  }

  logAudit(req, 'Imported VRDesk Demo Package', `Mode: ${mode} (+${summary.servicesAdded} services, +${summary.pricingAdded} plans)`);
  saveDatabase(db);
  res.json({ success: true, summary, themeOptions: db.themeOptions });
});

app.get('/api/newsletter', requireAdminAuth, (_req, res) => {
  res.json({ subscribers: db.subscribers });
});

app.post('/api/newsletter', publicFormLimiter, (req, res) => {
  const { email } = req.body;
  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Valid email is required' });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  if (!db.subscribers.includes(cleanEmail)) {
    db.subscribers.push(cleanEmail);
    saveDatabase(db);
  }

  res.json({ success: true, message: 'Subscribed successfully!' });
});

// Business Management: CRM Deals
app.get('/api/admin/deals', requireAdminAuth, (_req, res) => {
  res.json({ deals: db.deals });
});

app.post('/api/admin/deals', requireAdminAuth, (req, res) => {
  const { title, company, contactName, contactEmail, value, stage, owner, expectedClose, notes } = req.body;
  if (!title || !company) {
    return res.status(400).json({ error: 'Deal title and company are required.' });
  }
  const validStage = ['qualification', 'proposal', 'negotiation', 'won', 'lost'].includes(stage) ? stage : 'qualification';
  const defaultProb = validStage === 'won' ? 100 : validStage === 'lost' ? 0 : validStage === 'negotiation' ? 75 : validStage === 'proposal' ? 50 : 25;
  const deal = {
    id: `deal-${Date.now()}`,
    title: String(title).trim(),
    company: String(company).trim(),
    contactName: String(contactName || 'Executive Contact').trim(),
    contactEmail: String(contactEmail || '').trim(),
    value: Math.max(0, Number(value || 0)),
    stage: validStage,
    probability: defaultProb,
    owner: String(owner || 'Brooklyn Simmons').trim(),
    expectedClose: String(expectedClose || new Date(Date.now() + 86400000 * 21).toISOString().slice(0, 10)),
    notes: String(notes || '').trim(),
    activities: [],
    createdAt: new Date().toISOString()
  };
  db.deals.unshift(deal as any);
  logAudit(req, 'Created CRM deal', `${deal.title} ($${deal.value.toLocaleString()})`);
  saveDatabase(db);
  res.status(201).json({ success: true, deal });
});

app.put('/api/admin/deals/:id', requireAdminAuth, (req, res) => {
  const deal = db.deals.find((d) => d.id === req.params.id);
  if (!deal) return res.status(404).json({ error: 'Deal not found' });
  const { title, company, contactName, contactEmail, value, stage, probability, owner, expectedClose, notes } = req.body || {};
  if (title !== undefined) deal.title = String(title).trim();
  if (company !== undefined) deal.company = String(company).trim();
  if (contactName !== undefined) deal.contactName = String(contactName).trim();
  if (contactEmail !== undefined) deal.contactEmail = String(contactEmail).trim();
  if (value !== undefined) deal.value = Math.max(0, Number(value));
  if (['qualification', 'proposal', 'negotiation', 'won', 'lost'].includes(stage)) {
    deal.stage = stage;
    deal.probability = probability !== undefined
      ? Math.min(100, Math.max(0, Number(probability)))
      : (stage === 'won' ? 100 : stage === 'lost' ? 0 : stage === 'negotiation' ? 75 : stage === 'proposal' ? 50 : 25);
  } else if (probability !== undefined) {
    deal.probability = Math.min(100, Math.max(0, Number(probability)));
  }
  if (owner !== undefined) deal.owner = String(owner).trim();
  if (expectedClose !== undefined) deal.expectedClose = String(expectedClose);
  if (notes !== undefined) deal.notes = String(notes);
  logAudit(req, 'Updated deal', `${deal.title} -> ${deal.stage}`);
  saveDatabase(db);
  res.json({ success: true, deal });
});

app.post('/api/admin/deals/:id/activities', requireAdminAuth, (req, res) => {
  const deal = db.deals.find((d) => d.id === req.params.id);
  if (!deal) return res.status(404).json({ error: 'Deal not found' });
  const { type, title, note, date } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Activity title or subject is required.' });

  const session = adminSessions.get(req.headers['x-admin-token'] as string);
  const author = session?.name || 'Admin Team';

  if (!deal.activities) deal.activities = [];
  const activity = {
    id: `act-${Date.now()}`,
    type: (['note', 'call', 'meeting', 'email'].includes(type) ? type : 'note') as 'note' | 'call' | 'meeting' | 'email',
    title: String(title).trim(),
    note: String(note || '').trim(),
    date: String(date || new Date().toISOString().slice(0, 10)),
    author
  };

  deal.activities.unshift(activity);
  logAudit(req, `Logged ${activity.type} for deal`, `${deal.company}: ${activity.title}`);
  saveDatabase(db);
  res.status(201).json({ success: true, activity, deal });
});

app.delete('/api/admin/deals/:id', requireAdminAuth, (req, res) => {
  const idx = db.deals.findIndex((d) => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Deal not found' });
  db.deals.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Business Management: Client Engagements & Retainers
app.get('/api/admin/engagements', requireAdminAuth, (_req, res) => {
  res.json({ engagements: db.engagements });
});

app.post('/api/admin/engagements', requireAdminAuth, (req, res) => {
  const { clientName, projectTitle, practiceArea, leadConsultant, mrr, progress, status, nextMilestone } = req.body;
  if (!clientName || !projectTitle) {
    return res.status(400).json({ error: 'Client name and project title are required.' });
  }
  const item = {
    id: `eng-${Date.now()}`,
    clientName: String(clientName).trim(),
    projectTitle: String(projectTitle).trim(),
    practiceArea: String(practiceArea || 'Strategic Engineering').trim(),
    leadConsultant: String(leadConsultant || 'Brooklyn Simmons').trim(),
    mrr: Math.max(0, Number(mrr || 0)),
    progress: Math.min(100, Math.max(0, Number(progress || 15))),
    status: (['discovery', 'architecture', 'active-sprint', 'launched', 'on-hold'].includes(status) ? status : 'discovery') as any,
    nextMilestone: String(nextMilestone || 'Kickoff Audit').trim(),
    updatedAt: new Date().toISOString()
  };
  db.engagements.unshift(item);
  logAudit(req, 'Added client engagement', item.clientName);
  saveDatabase(db);
  res.status(201).json({ success: true, engagement: item });
});

app.put('/api/admin/engagements/:id', requireAdminAuth, (req, res) => {
  const item = db.engagements.find((e) => e.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Engagement not found' });
  const { clientName, projectTitle, practiceArea, leadConsultant, progress, status, nextMilestone, mrr } = req.body || {};
  if (clientName !== undefined) item.clientName = String(clientName).trim();
  if (projectTitle !== undefined) item.projectTitle = String(projectTitle).trim();
  if (practiceArea !== undefined) item.practiceArea = String(practiceArea).trim();
  if (leadConsultant !== undefined) item.leadConsultant = String(leadConsultant).trim();
  if (progress !== undefined) item.progress = Math.min(100, Math.max(0, Number(progress)));
  if (['discovery', 'architecture', 'active-sprint', 'launched', 'on-hold'].includes(status)) item.status = status;
  if (nextMilestone !== undefined) item.nextMilestone = String(nextMilestone).trim();
  if (mrr !== undefined) item.mrr = Math.max(0, Number(mrr));
  item.updatedAt = new Date().toISOString();
  saveDatabase(db);
  res.json({ success: true, engagement: item });
});

app.delete('/api/admin/engagements/:id', requireAdminAuth, (req, res) => {
  const idx = db.engagements.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Engagement not found' });
  db.engagements.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Business Management: Invoicing & Billing
app.get('/api/admin/invoices', requireAdminAuth, (_req, res) => {
  res.json({ invoices: db.invoices });
});

app.post('/api/admin/invoices', requireAdminAuth, (req, res) => {
  const { clientName, clientEmail, serviceDescription, amount, dueDate, status } = req.body;
  if (!clientName || !amount) {
    return res.status(400).json({ error: 'Client name and amount are required.' });
  }
  const seq = 1042 + db.invoices.length;
  const inv = {
    id: `inv-${Date.now()}`,
    invoiceNumber: `INV-${new Date().getFullYear()}-${seq}`,
    clientName: String(clientName).trim(),
    clientEmail: String(clientEmail || 'billing@client.com').trim(),
    serviceDescription: String(serviceDescription || 'Consulting Retainer').trim(),
    amount: Math.max(0, Number(amount)),
    dueDate: String(dueDate || new Date(Date.now() + 86400000 * 14).toISOString().slice(0, 10)),
    status: (['draft', 'sent', 'paid', 'overdue'].includes(status) ? status : 'sent') as any,
    issuedAt: new Date().toISOString()
  };
  db.invoices.unshift(inv);
  logAudit(req, 'Issued invoice', `${inv.invoiceNumber} · ${inv.clientName}`);
  saveDatabase(db);
  res.status(201).json({ success: true, invoice: inv });
});

app.patch('/api/admin/invoices/:id/status', requireAdminAuth, (req, res) => {
  const inv = db.invoices.find((i) => i.id === req.params.id);
  if (!inv) return res.status(404).json({ error: 'Invoice not found' });
  const { status } = req.body;
  if (!['draft', 'sent', 'paid', 'overdue'].includes(status)) {
    return res.status(400).json({ error: 'Invalid invoice status.' });
  }
  inv.status = status;
  logAudit(req, 'Updated invoice status', `${inv.invoiceNumber} -> ${status}`);
  saveDatabase(db);
  res.json({ success: true, invoice: inv });
});

app.put('/api/admin/invoices/:id', requireAdminAuth, (req, res) => {
  const inv = db.invoices.find((i) => i.id === req.params.id);
  if (!inv) return res.status(404).json({ error: 'Invoice not found' });
  const { clientName, clientEmail, serviceDescription, amount, dueDate, status } = req.body || {};
  if (clientName !== undefined) inv.clientName = String(clientName).trim();
  if (clientEmail !== undefined) inv.clientEmail = String(clientEmail).trim();
  if (serviceDescription !== undefined) inv.serviceDescription = String(serviceDescription).trim();
  if (amount !== undefined) inv.amount = Math.max(0, Number(amount));
  if (dueDate !== undefined) inv.dueDate = String(dueDate).trim();
  if (['draft', 'sent', 'paid', 'overdue'].includes(status)) inv.status = status;
  logAudit(req, 'Updated invoice', inv.invoiceNumber);
  saveDatabase(db);
  res.json({ success: true, invoice: inv });
});

app.delete('/api/admin/invoices/:id', requireAdminAuth, (req, res) => {
  const idx = db.invoices.findIndex((i) => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Invoice not found' });
  db.invoices.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Business Management: Internal Operations Tasks
app.get('/api/admin/tasks', requireAdminAuth, (_req, res) => {
  res.json({ tasks: db.tasks });
});

app.post('/api/admin/tasks', requireAdminAuth, (req, res) => {
  const { title, clientOrProject, assignee, priority, dueDate } = req.body;
  if (!title) return res.status(400).json({ error: 'Task title is required.' });
  const task = {
    id: `task-${Date.now()}`,
    title: String(title).trim(),
    clientOrProject: String(clientOrProject || 'Internal Operations').trim(),
    assignee: String(assignee || 'Brooklyn Simmons').trim(),
    priority: (['low', 'medium', 'high', 'urgent'].includes(priority) ? priority : 'medium') as any,
    status: 'todo' as any,
    dueDate: String(dueDate || new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10))
  };
  db.tasks.unshift(task);
  saveDatabase(db);
  res.status(201).json({ success: true, task });
});

app.patch('/api/admin/tasks/:id', requireAdminAuth, (req, res) => {
  const task = db.tasks.find((t) => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  const { title, clientOrProject, assignee, dueDate, status, priority } = req.body || {};
  if (title !== undefined) task.title = String(title).trim();
  if (clientOrProject !== undefined) task.clientOrProject = String(clientOrProject).trim();
  if (assignee !== undefined) task.assignee = String(assignee).trim();
  if (dueDate !== undefined) task.dueDate = String(dueDate).trim();
  if (['todo', 'in-progress', 'review', 'done'].includes(status)) task.status = status;
  if (['low', 'medium', 'high', 'urgent'].includes(priority)) task.priority = priority;
  saveDatabase(db);
  res.json({ success: true, task });
});

app.delete('/api/admin/tasks/:id', requireAdminAuth, (req, res) => {
  const idx = db.tasks.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });
  db.tasks.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Media Asset Library
app.get('/api/admin/media', requireAdminAuth, (_req, res) => {
  res.json({ mediaAssets: db.mediaAssets });
});

app.post('/api/admin/media', requireAdminAuth, (req, res) => {
  const { label, url, category } = req.body;
  const cleanUrl = sanitizeUrl(url);
  if (!label || !cleanUrl) {
    return res.status(400).json({ error: 'Asset label and a valid http(s) or relative URL are required.' });
  }
  const asset = {
    id: `media-${Date.now()}`,
    label: String(label).trim(),
    url: cleanUrl,
    category: String(category || 'Custom').trim(),
    addedAt: new Date().toISOString().slice(0, 10)
  };
  db.mediaAssets.unshift(asset);
  logAudit(req, 'Added media asset', asset.label);
  saveDatabase(db);
  res.status(201).json({ success: true, asset });
});

app.delete('/api/admin/media/:id', requireAdminAuth, (req, res) => {
  const idx = db.mediaAssets.findIndex((m) => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Media asset not found' });
  db.mediaAssets.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Audit Logs, Password Change & Backup Export/Import
app.get('/api/admin/audit-logs', requireAdminAuth, (_req, res) => {
  res.json({ auditLogs: db.auditLogs });
});

app.post('/api/admin/change-password', requireAdminAuth, (req, res) => {
  const sessionUser = (req as any).adminUser as AdminSession;
  if (sessionUser.username === 'demo' && sessionUser.userId === 999) {
    return res.status(403).json({ error: 'Demo reviewer account password cannot be modified in public preview mode.' });
  }
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'Current password and new password (min 8 characters) are required.' });
  }
  const user = db.adminUsers.find((u) => u.id === sessionUser.userId);
  if (!user || !verifyPassword(String(currentPassword), user.password)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }
  user.password = hashPassword(String(newPassword));
  logAudit(req, 'Changed admin password', user.username);
  saveDatabase(db);
  res.json({ success: true, message: 'Administrator password updated.' });
});

// ============================================================================
// ADMIN SECURITY, LICENSE KEY GENERATOR & PUBLIC_HTML HOSTING CONTROLS
// ============================================================================
app.get('/api/admin/security-overview', requireAdminAuth, (req, res) => {
  const sessionUser = (req as any).adminUser as AdminSession;
  const isSuper = Boolean(sessionUser?.superUser);

  if (!isSuper) {
    return res.json({
      hardening: {
        passwordHashing: 'scrypt (16-byte random salt + timingSafeEqual)',
        sessionTtlHours: Math.round(SESSION_TTL_MS / 3600000),
        activeSessionsCount: 1,
        rateLimiting: true,
        originCsrfGuard: true,
        securityHeaders: true,
        currentDomain: getRequestDomain(req)
      },
      vendorSigningEnabled: false,
      installLock: null,
      database: { engine: 'protected' },
      issuedLicenses: [],
      revokedCount: 0,
      isDemoViewer: sessionUser?.username === 'demo'
    });
  }

  const lock = readInstallLock();
  const dbCfg = readDbConfigSafe();
  const activeSessionsCount = Array.from(adminSessions.values()).filter((s) => s.expiresAt > Date.now()).length;
  res.json({
    hardening: {
      passwordHashing: 'scrypt (16-byte random salt + timingSafeEqual)',
      sessionTtlHours: Math.round(SESSION_TTL_MS / 3600000),
      activeSessionsCount,
      rateLimiting: true,
      originCsrfGuard: true,
      securityHeaders: true,
      currentDomain: getRequestDomain(req)
    },
    vendorSigningEnabled: hasVendorSigningCapability(DATA_DIR),
    installLock: lock,
    database: lock?.database || dbCfg || { engine: 'local' },
    issuedLicenses: db.issuedLicenses || [],
    revokedCount: (db.revokedLicenseIds || []).length,
    isDemoViewer: false
  });
});

app.post('/api/admin/sessions/revoke-others', requireAdminAuth, requireSuperAdmin, (req, res) => {
  const currentToken = (req as any).adminToken as string;
  let revoked = 0;
  for (const key of adminSessions.keys()) {
    if (key !== currentToken) {
      adminSessions.delete(key);
      revoked += 1;
    }
  }
  logAudit(req, 'Revoked other admin sessions', `${revoked} active token(s) cleared`);
  saveDatabase(db);
  res.json({ success: true, revoked, message: `Revoked ${revoked} other administrator session(s).` });
});

app.post('/api/admin/licenses/generate', requireAdminAuth, requireSuperAdmin, (req, res) => {
  if (!hasVendorSigningCapability(DATA_DIR)) {
    return res.status(403).json({ error: 'Activation key generation is only enabled on the Vendor Owner Console.' });
  }
  const { domain, tier, holderName, holderEmail, validityDays } = req.body || {};
  const normalized = normalizeDomain(String(domain || '*'));
  if (!normalized) {
    return res.status(400).json({ error: 'Target domain or wildcard (*) is required.' });
  }
  const cleanTier: LicenseTier = ['standard', 'agency', 'enterprise'].includes(tier) ? tier : 'enterprise';
  const days = Math.max(0, Math.round(Number(validityDays || 0)));

  const { licenseKey, record } = generateLicenseKey(
    {
      domain: normalized,
      tier: cleanTier,
      holderName: String(holderName || 'Licensed Client').trim(),
      holderEmail: String(holderEmail || 'license@workshop-it.com').trim(),
      validityDays: days
    },
    DATA_DIR
  );

  if (!db.issuedLicenses) db.issuedLicenses = [];
  db.issuedLicenses.unshift(record);
  logAudit(req, 'Generated activation key', `${record.id} · ${record.domain} (${record.tier.toUpperCase()})`);
  saveDatabase(db);
  res.status(201).json({ success: true, licenseKey, record });
});

app.post('/api/admin/licenses/revoke', requireAdminAuth, requireSuperAdmin, (req, res) => {
  if (!hasVendorSigningCapability(DATA_DIR)) {
    return res.status(403).json({ error: 'License revocation is only enabled on the Vendor Owner Console.' });
  }
  const { licenseId } = req.body || {};
  const id = String(licenseId || '').trim();
  if (!id) return res.status(400).json({ error: 'License ID is required.' });

  if (!db.revokedLicenseIds) db.revokedLicenseIds = [];
  if (!db.revokedLicenseIds.includes(id)) {
    db.revokedLicenseIds.push(id);
  }
  const record = (db.issuedLicenses || []).find((l) => l.id === id);
  if (record) record.status = 'revoked';

  logAudit(req, 'Revoked activation key', id);
  saveDatabase(db);
  res.json({ success: true, licenseId: id });
});

app.get('/api/admin/distribution/export-buyer-zip', requireAdminAuth, requireSuperAdmin, async (req, res) => {
  if (!hasVendorSigningCapability(DATA_DIR)) {
    return res.status(403).json({ error: 'Buyer package export is only enabled on the Vendor Owner Console.' });
  }
  const packagerTs = path.join(__dirname, 'server', 'buyerPackager.ts');
  const packagerJs = path.join(__dirname, 'server', 'buyerPackager.js');
  if (!fs.existsSync(packagerTs) && !fs.existsSync(packagerJs)) {
    return res.status(404).json({ error: 'Buyer packager module is not available on this installation.' });
  }
  try {
    ensureVendorKeyPair(DATA_DIR);
    const { buildBuyerReleaseZip } = await import('./server/buyerPackager');
    const zipBuf = buildBuyerReleaseZip(__dirname);
    logAudit(req, 'Exported clean buyer package ZIP', 'workshop-it-buyer-release.zip');
    saveDatabase(db);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="workshop-it-buyer-release.zip"');
    res.setHeader('Content-Length', String(zipBuf.length));
    res.send(zipBuf);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Failed to build buyer release package.' });
  }
});

app.post('/api/admin/install/reset-for-hosting', requireAdminAuth, requireSuperAdmin, (req, res) => {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (hasVendorSigningCapability(DATA_DIR)) {
      fs.writeFileSync(BUYER_SIM_MARKER, 'preview\n', 'utf8');
    }
    if (fs.existsSync(INSTALL_LOCK_FILE)) {
      fs.unlinkSync(INSTALL_LOCK_FILE);
    }
    logAudit(req, 'Previewed buyer domain installer', 'Temporarily armed installation wizard');
    saveDatabase(db);
    res.json({
      success: true,
      message: 'Buyer Installer Preview armed. Reload the site to test the buyer activation wizard.'
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || 'Could not remove installation lock.' });
  }
});

app.get('/api/admin/export-backup', requireAdminAuth, (_req, res) => {
  const { adminUsers: _users, ...safeSnapshot } = db;
  res.json({ exportedAt: new Date().toISOString(), snapshot: safeSnapshot });
});

app.post('/api/admin/import-backup', requireAdminAuth, requireSuperAdmin, (req, res) => {
  const rawSnapshot = req.body?.snapshot;
  if (!rawSnapshot || typeof rawSnapshot !== 'object' || !rawSnapshot.settings || !rawSnapshot.themeOptions) {
    return res.status(400).json({ error: 'Invalid backup JSON payload.' });
  }
  const snapshot = stripDangerousKeys(rawSnapshot);
  if (Array.isArray(snapshot.homepageTemplates)) db.homepageTemplates = snapshot.homepageTemplates;
  if (Array.isArray(snapshot.innerPages)) db.innerPages = snapshot.innerPages;
  if (Array.isArray(snapshot.businessCategories)) db.businessCategories = snapshot.businessCategories;
  if (Array.isArray(snapshot.services)) db.services = snapshot.services;
  if (Array.isArray(snapshot.projects)) db.projects = snapshot.projects;
  if (Array.isArray(snapshot.pricing)) db.pricing = snapshot.pricing;
  if (Array.isArray(snapshot.team)) db.team = snapshot.team;
  if (Array.isArray(snapshot.testimonials)) db.testimonials = snapshot.testimonials;
  if (Array.isArray(snapshot.blogPosts)) db.blogPosts = snapshot.blogPosts;
  if (Array.isArray(snapshot.faqs)) db.faqs = snapshot.faqs;
  if (Array.isArray(snapshot.careers)) db.careers = snapshot.careers;
  if (Array.isArray(snapshot.announcements)) db.announcements = snapshot.announcements;
  if (Array.isArray(snapshot.deals)) db.deals = snapshot.deals;
  if (Array.isArray(snapshot.engagements)) db.engagements = snapshot.engagements;
  if (Array.isArray(snapshot.invoices)) db.invoices = snapshot.invoices;
  if (Array.isArray(snapshot.tasks)) db.tasks = snapshot.tasks;
  if (Array.isArray(snapshot.employees)) db.employees = snapshot.employees;
  if (Array.isArray(snapshot.leaveRequests)) db.leaveRequests = snapshot.leaveRequests;
  if (Array.isArray(snapshot.payrollRuns)) db.payrollRuns = snapshot.payrollRuns;
  if (Array.isArray(snapshot.ledgerTransactions)) db.ledgerTransactions = snapshot.ledgerTransactions;
  if (Array.isArray(snapshot.inventoryItems)) db.inventoryItems = snapshot.inventoryItems;
  if (Array.isArray(snapshot.salesOrders)) db.salesOrders = snapshot.salesOrders;
  if (Array.isArray(snapshot.purchaseOrders)) db.purchaseOrders = snapshot.purchaseOrders;
  if (Array.isArray(snapshot.supportTickets)) db.supportTickets = snapshot.supportTickets;
  if (Array.isArray(snapshot.dailyChecklists)) db.dailyChecklists = snapshot.dailyChecklists;
  if (Array.isArray(snapshot.vendors)) db.vendors = snapshot.vendors;
  if (Array.isArray(snapshot.attendance)) db.attendance = snapshot.attendance;
  db.settings = { ...db.settings, ...snapshot.settings };
  db.themeOptions = { ...db.themeOptions, ...snapshot.themeOptions };
  logAudit(req, 'Imported platform backup', 'Full ERP & CMS Snapshot');
  saveDatabase(db);
  res.json({ success: true, message: 'Platform backup restored cleanly.' });
});

// ============================================================================
// ERP SUITE ENDPOINTS: HRM & PAYROLL
// ============================================================================
app.get('/api/admin/employees', requireAdminAuth, (_req, res) => {
  res.json({ employees: db.employees });
});

app.post('/api/admin/employees', requireAdminAuth, (req, res) => {
  const { name, email, department, role, employmentType, monthlySalary, hireDate } = req.body || {};
  if (!name || !role) return res.status(400).json({ error: 'Employee name and role are required.' });
  const seq = 101 + db.employees.length;
  const employee = {
    id: `emp-${Date.now()}`,
    employeeCode: `EMP-${seq}`,
    name: String(name).trim(),
    email: String(email || `${String(name).toLowerCase().replace(/[^a-z0-9]+/g, '.')}@workshop-it.com`).trim(),
    department: String(department || 'Operations').trim(),
    role: String(role).trim(),
    employmentType: (['full-time', 'contractor', 'part-time'].includes(employmentType) ? employmentType : 'full-time') as 'full-time' | 'contractor' | 'part-time',
    monthlySalary: Math.max(0, Number(monthlySalary || 0)),
    status: 'active' as 'active' | 'on-leave' | 'offboarded',
    hireDate: String(hireDate || new Date().toISOString().slice(0, 10)),
    performanceRating: 5.0,
    emergencyContact: '+1 (555) 019-2831',
    bankAccount: 'Corporate Treasury ····9921',
    leaveBalance: { annual: 20, sick: 10 }
  };
  db.employees.unshift(employee as any);
  logAudit(req, 'Added employee', `${employee.employeeCode} · ${employee.name}`);
  saveDatabase(db);
  res.status(201).json({ success: true, employee });
});

app.put('/api/admin/employees/:id', requireAdminAuth, (req, res) => {
  const emp = db.employees.find((e) => e.id === req.params.id);
  if (!emp) return res.status(404).json({ error: 'Employee not found' });
  const { name, email, hireDate, department, role, monthlySalary, status, employmentType, performanceRating, emergencyContact, bankAccount, leaveBalance } = req.body || {};
  if (name !== undefined) emp.name = String(name).trim();
  if (email !== undefined) emp.email = String(email).trim();
  if (hireDate !== undefined) emp.hireDate = String(hireDate).trim();
  if (department !== undefined) emp.department = String(department).trim();
  if (role !== undefined) emp.role = String(role).trim();
  if (monthlySalary !== undefined) emp.monthlySalary = Math.max(0, Number(monthlySalary));
  if (['active', 'on-leave', 'offboarded'].includes(status)) emp.status = status;
  if (['full-time', 'contractor', 'part-time'].includes(employmentType)) emp.employmentType = employmentType;
  if (performanceRating !== undefined) emp.performanceRating = Math.max(1, Math.min(5, Number(performanceRating)));
  if (emergencyContact !== undefined) emp.emergencyContact = String(emergencyContact).trim();
  if (bankAccount !== undefined) emp.bankAccount = String(bankAccount).trim();
  if (leaveBalance && typeof leaveBalance === 'object') {
    emp.leaveBalance = {
      annual: Number(leaveBalance.annual ?? emp.leaveBalance?.annual ?? 15),
      sick: Number(leaveBalance.sick ?? emp.leaveBalance?.sick ?? 10)
    };
  }
  saveDatabase(db);
  res.json({ success: true, employee: emp });
});

app.get('/api/admin/employees/:id/payslip', requireAdminAuth, (req, res) => {
  const emp = db.employees.find((e) => e.id === req.params.id);
  if (!emp) return res.status(404).json({ error: 'Employee not found' });

  const basic = Math.round(emp.monthlySalary * 0.7);
  const housing = Math.round(emp.monthlySalary * 0.2);
  const transport = Math.round(emp.monthlySalary * 0.1);
  const gross = basic + housing + transport;
  const tax = Math.round(gross * 0.12);
  const socialSecurity = Math.round(gross * 0.05);
  const healthInsurance = Math.round(gross * 0.03);
  const totalDeductions = tax + socialSecurity + healthInsurance;
  const netPay = gross - totalDeductions;

  const currentMonthYear = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  res.json({
    success: true,
    payslip: {
      slipNumber: `PAY-${emp.employeeCode}-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}`,
      period: currentMonthYear,
      issueDate: new Date().toISOString().slice(0, 10),
      employee: {
        id: emp.id,
        code: emp.employeeCode,
        name: emp.name,
        role: emp.role,
        department: emp.department,
        email: emp.email,
        employmentType: emp.employmentType,
        bankAccount: emp.bankAccount || 'Corporate Direct Payout',
        hireDate: emp.hireDate
      },
      earnings: [
        { label: 'Basic Salary', amount: basic },
        { label: 'Housing Allowance', amount: housing },
        { label: 'Transport & Connectivity Stipend', amount: transport }
      ],
      grossEarnings: gross,
      deductions: [
        { label: 'Federal & State Withholding (Est. 12%)', amount: tax },
        { label: 'Social Security / Pension Contribution (5%)', amount: socialSecurity },
        { label: 'Enterprise Group Health Coverage (3%)', amount: healthInsurance }
      ],
      totalDeductions,
      netPayable: netPay
    }
  });
});

app.delete('/api/admin/employees/:id', requireAdminAuth, (req, res) => {
  const idx = db.employees.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Employee not found' });
  db.employees.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// ============================================================================
// ERP SUITE ENDPOINTS: ATTENDANCE & TIME TRACKING
// ============================================================================
app.get('/api/admin/attendance', requireAdminAuth, (_req, res) => {
  res.json({ attendance: db.attendance || [] });
});

app.post('/api/admin/attendance/clock', requireAdminAuth, (req, res) => {
  const { employeeId, employeeName, status } = req.body || {};
  const emp = db.employees.find((e) => e.id === employeeId);
  const resolvedName = emp?.name || String(employeeName || 'Staff Member').trim();
  const today = new Date().toISOString().slice(0, 10);
  const nowTime = new Date().toTimeString().slice(0, 5); // HH:MM

  if (!db.attendance) db.attendance = [];

  // Check if there is an active attendance record for today without clockOut
  const openRecord = db.attendance.find((a) => a.employeeId === (emp?.id || employeeId) && a.date === today && !a.clockOut);

  if (openRecord) {
    // Clock Out
    openRecord.clockOut = nowTime;
    const [inH, inM] = openRecord.clockIn.split(':').map(Number);
    const [outH, outM] = nowTime.split(':').map(Number);
    const hours = Math.max(0.1, Math.round(((outH + outM / 60) - (inH + inM / 60)) * 10) / 10);
    openRecord.workHours = hours;
    logAudit(req, 'Employee Clock-Out', `${openRecord.employeeName} (${hours} hrs)`);
    saveDatabase(db);
    return res.json({ success: true, action: 'clock-out', record: openRecord });
  }

  // Clock In
  const newRecord = {
    id: `att-${Date.now()}`,
    employeeId: emp?.id || String(employeeId || `emp-${Date.now()}`),
    employeeName: resolvedName,
    date: today,
    clockIn: nowTime,
    clockOut: '',
    workHours: 0,
    status: (['present', 'remote', 'late', 'on-leave'].includes(status) ? status : 'present') as 'present' | 'remote' | 'late' | 'on-leave'
  };
  db.attendance.unshift(newRecord as any);
  logAudit(req, 'Employee Clock-In', `${newRecord.employeeName} at ${nowTime}`);
  saveDatabase(db);
  res.status(201).json({ success: true, action: 'clock-in', record: newRecord });
});

app.get('/api/admin/leaves', requireAdminAuth, (_req, res) => {
  res.json({ leaveRequests: db.leaveRequests });
});

app.post('/api/admin/leaves', requireAdminAuth, (req, res) => {
  const { employeeId, employeeName, leaveType, startDate, endDate, reason } = req.body || {};
  const emp = db.employees.find((e) => e.id === employeeId);
  const resolvedName = emp?.name || String(employeeName || '').trim();
  if (!resolvedName || !startDate || !endDate) {
    return res.status(400).json({ error: 'Employee and start/end dates are required.' });
  }
  const item = {
    id: `leave-${Date.now()}`,
    employeeId: emp?.id || String(employeeId || ''),
    employeeName: resolvedName,
    leaveType: (['annual', 'sick', 'remote', 'parental'].includes(leaveType) ? leaveType : 'annual') as 'annual' | 'sick' | 'remote' | 'parental',
    startDate: String(startDate),
    endDate: String(endDate),
    reason: String(reason || '').trim(),
    status: 'pending' as 'pending' | 'approved' | 'rejected',
    createdAt: new Date().toISOString()
  };
  db.leaveRequests.unshift(item);
  saveDatabase(db);
  res.status(201).json({ success: true, leaveRequest: item });
});

app.patch('/api/admin/leaves/:id', requireAdminAuth, (req, res) => {
  const item = db.leaveRequests.find((l) => l.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Leave request not found' });
  const { status } = req.body || {};
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid leave status.' });
  }
  item.status = status;
  logAudit(req, 'Updated leave request', `${item.employeeName} -> ${status}`);
  saveDatabase(db);
  res.json({ success: true, leaveRequest: item });
});

app.delete('/api/admin/leaves/:id', requireAdminAuth, (req, res) => {
  const idx = db.leaveRequests.findIndex((l) => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Leave request not found' });
  db.leaveRequests.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

app.get('/api/admin/payroll', requireAdminAuth, (_req, res) => {
  res.json({ payrollRuns: db.payrollRuns });
});

app.post('/api/admin/payroll/run', requireAdminAuth, (req, res) => {
  const { period } = req.body || {};
  const activeStaff = db.employees.filter((e) => e.status !== 'offboarded');
  const totalAmount = activeStaff.reduce((sum, e) => sum + e.monthlySalary, 0);
  const run = {
    id: `pay-${Date.now()}`,
    period: String(period || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })),
    employeeCount: activeStaff.length,
    totalAmount,
    status: 'processed' as 'draft' | 'processed' | 'paid',
    runDate: new Date().toISOString().slice(0, 10)
  };
  db.payrollRuns.unshift(run);
  logAudit(req, 'Processed payroll batch', `${run.period} (${run.employeeCount} staff)`);
  saveDatabase(db);
  res.status(201).json({ success: true, payrollRun: run });
});

app.patch('/api/admin/payroll/:id/pay', requireAdminAuth, (req, res) => {
  const run = db.payrollRuns.find((p) => p.id === req.params.id);
  if (!run) return res.status(404).json({ error: 'Payroll run not found' });
  if (run.status !== 'paid') {
    run.status = 'paid';
    db.ledgerTransactions.unshift({
      id: `led-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      type: 'expense',
      category: 'Payroll',
      description: `${run.period} Staff & Contractor Payroll Disbursement`,
      account: 'Operating Checking',
      amount: run.totalAmount,
      reference: run.id.toUpperCase(),
      status: 'cleared'
    });
    logAudit(req, 'Disbursed payroll & synced to General Ledger', `${run.period} ($${run.totalAmount})`);
    saveDatabase(db);
  }
  res.json({ success: true, payrollRun: run });
});

// ============================================================================
// ERP SUITE ENDPOINTS: ACCOUNTING & GENERAL LEDGER
// ============================================================================
app.get('/api/admin/ledger', requireAdminAuth, (_req, res) => {
  res.json({ ledgerTransactions: db.ledgerTransactions });
});

app.post('/api/admin/ledger', requireAdminAuth, (req, res) => {
  const { date, type, category, description, account, amount, reference, status } = req.body || {};
  if (!description || !amount) {
    return res.status(400).json({ error: 'Description and positive amount are required.' });
  }
  const entry = {
    id: `led-${Date.now()}`,
    date: String(date || new Date().toISOString().slice(0, 10)),
    type: (type === 'income' ? 'income' : 'expense') as 'income' | 'expense',
    category: String(category || 'General Operating').trim(),
    description: String(description).trim(),
    account: String(account || 'Operating Checking').trim(),
    amount: Math.max(0, Number(amount)),
    reference: String(reference || `REF-${Date.now().toString().slice(-5)}`).trim(),
    status: (status === 'pending' ? 'pending' : 'cleared') as 'cleared' | 'pending'
  };
  db.ledgerTransactions.unshift(entry);
  logAudit(req, `Recorded ${entry.type} entry`, `${entry.category} · ${entry.amount}`);
  saveDatabase(db);
  res.status(201).json({ success: true, transaction: entry });
});

app.patch('/api/admin/ledger/:id', requireAdminAuth, (req, res) => {
  const entry = db.ledgerTransactions.find((l) => l.id === req.params.id);
  if (!entry) return res.status(404).json({ error: 'Ledger entry not found' });
  const { date, type, category, description, account, amount, reference, status } = req.body || {};
  if (date !== undefined) entry.date = String(date).trim();
  if (type === 'income' || type === 'expense') entry.type = type;
  if (category !== undefined) entry.category = String(category).trim();
  if (description !== undefined) entry.description = String(description).trim();
  if (account !== undefined) entry.account = String(account).trim();
  if (amount !== undefined) entry.amount = Math.max(0, Number(amount));
  if (reference !== undefined) entry.reference = String(reference).trim();
  if (['cleared', 'pending'].includes(status)) entry.status = status;
  saveDatabase(db);
  res.json({ success: true, transaction: entry });
});

app.put('/api/admin/ledger/:id', requireAdminAuth, (req, res) => {
  const entry = db.ledgerTransactions.find((l) => l.id === req.params.id);
  if (!entry) return res.status(404).json({ error: 'Ledger entry not found' });
  const { date, type, category, description, account, amount, reference, status } = req.body || {};
  if (date !== undefined) entry.date = String(date).trim();
  if (type === 'income' || type === 'expense') entry.type = type;
  if (category !== undefined) entry.category = String(category).trim();
  if (description !== undefined) entry.description = String(description).trim();
  if (account !== undefined) entry.account = String(account).trim();
  if (amount !== undefined) entry.amount = Math.max(0, Number(amount));
  if (reference !== undefined) entry.reference = String(reference).trim();
  if (['cleared', 'pending'].includes(status)) entry.status = status;
  logAudit(req, 'Updated ledger entry', `${entry.category} · ${entry.reference}`);
  saveDatabase(db);
  res.json({ success: true, transaction: entry });
});

app.delete('/api/admin/ledger/:id', requireAdminAuth, (req, res) => {
  const idx = db.ledgerTransactions.findIndex((l) => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Ledger entry not found' });
  db.ledgerTransactions.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// ============================================================================
// ERP SUITE ENDPOINTS: INVENTORY & WAREHOUSE
// ============================================================================
app.get('/api/admin/inventory', requireAdminAuth, (_req, res) => {
  res.json({ inventoryItems: db.inventoryItems });
});

app.post('/api/admin/inventory', requireAdminAuth, (req, res) => {
  const { sku, name, category, unitCost, sellingPrice, stockQty, reorderLevel, warehouse } = req.body || {};
  if (!sku || !name) return res.status(400).json({ error: 'SKU code and product name are required.' });
  const item = {
    id: `invitem-${Date.now()}`,
    sku: String(sku).trim().toUpperCase(),
    name: String(name).trim(),
    category: String(category || 'General').trim(),
    unitCost: Math.max(0, Number(unitCost || 0)),
    sellingPrice: Math.max(0, Number(sellingPrice || 0)),
    stockQty: Math.max(0, Math.round(Number(stockQty || 0))),
    reorderLevel: Math.max(0, Math.round(Number(reorderLevel || 5))),
    warehouse: String(warehouse || 'Main Hub · NY').trim(),
    updatedAt: new Date().toISOString().slice(0, 10)
  };
  db.inventoryItems.unshift(item);
  logAudit(req, 'Created inventory SKU', `${item.sku} · ${item.name}`);
  saveDatabase(db);
  res.status(201).json({ success: true, item });
});

app.put('/api/admin/inventory/:id', requireAdminAuth, (req, res) => {
  const item = db.inventoryItems.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Inventory SKU not found' });
  const { sku, name, category, unitCost, sellingPrice, stockQty, reorderLevel, warehouse } = req.body || {};
  if (sku !== undefined) item.sku = String(sku).trim().toUpperCase();
  if (name !== undefined) item.name = String(name).trim();
  if (category !== undefined) item.category = String(category).trim();
  if (unitCost !== undefined) item.unitCost = Math.max(0, Number(unitCost));
  if (sellingPrice !== undefined) item.sellingPrice = Math.max(0, Number(sellingPrice));
  if (stockQty !== undefined) item.stockQty = Math.max(0, Math.round(Number(stockQty)));
  if (reorderLevel !== undefined) item.reorderLevel = Math.max(0, Math.round(Number(reorderLevel)));
  if (warehouse !== undefined) item.warehouse = String(warehouse).trim();
  item.updatedAt = new Date().toISOString().slice(0, 10);
  logAudit(req, 'Updated inventory SKU', `${item.sku} · ${item.name}`);
  saveDatabase(db);
  res.json({ success: true, item });
});

app.patch('/api/admin/inventory/:id/adjust', requireAdminAuth, (req, res) => {
  const item = db.inventoryItems.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Inventory SKU not found' });
  const delta = Math.round(Number(req.body?.delta || 0));
  item.stockQty = Math.max(0, item.stockQty + delta);
  item.updatedAt = new Date().toISOString().slice(0, 10);
  saveDatabase(db);
  res.json({ success: true, item });
});

app.delete('/api/admin/inventory/:id', requireAdminAuth, (req, res) => {
  const idx = db.inventoryItems.findIndex((i) => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Inventory SKU not found' });
  db.inventoryItems.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// ============================================================================
// ERP SUITE ENDPOINTS: POS TERMINAL & SALES ORDERS
// ============================================================================
app.get('/api/admin/sales', requireAdminAuth, (_req, res) => {
  res.json({ salesOrders: db.salesOrders });
});

app.post('/api/admin/sales', requireAdminAuth, (req, res) => {
  const { customerName, customerEmail, channel, paymentMethod, items, discountPct, taxPct } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'At least one line item is required for checkout.' });
  }
  const normalizedItems = items.map((line: any) => {
    const inv = db.inventoryItems.find((i) => i.id === line.itemId);
    const qty = Math.max(1, Math.round(Number(line.qty || 1)));
    const unitPrice = inv ? inv.sellingPrice : Math.max(0, Number(line.unitPrice || 0));
    if (inv) {
      inv.stockQty = Math.max(0, inv.stockQty - qty);
      inv.updatedAt = new Date().toISOString().slice(0, 10);
    }
    return {
      itemId: inv?.id || line.itemId,
      sku: inv?.sku || line.sku || 'CUSTOM',
      name: inv?.name || String(line.name || 'Custom Line Item').trim(),
      qty,
      unitPrice
    };
  });

  const subtotal = normalizedItems.reduce((sum: number, l: any) => sum + l.qty * l.unitPrice, 0);
  const disc = Math.min(90, Math.max(0, Number(discountPct || 0)));
  const tax = Math.min(35, Math.max(0, Number(taxPct || 0)));
  const discounted = subtotal * (1 - disc / 100);
  const totalAmount = Math.round(discounted * (1 + tax / 100) * 100) / 100;

  const seq = 882 + db.salesOrders.length;
  const order = {
    id: `ord-${Date.now()}`,
    orderNumber: `ORD-${new Date().getFullYear()}-${seq}`,
    customerName: String(customerName || 'Walk-in / Direct Client').trim(),
    customerEmail: String(customerEmail || '').trim(),
    channel: (['pos', 'b2b', 'saas'].includes(channel) ? channel : 'pos') as 'pos' | 'b2b' | 'saas',
    paymentMethod: (['card', 'cash', 'bank-transfer', 'invoice'].includes(paymentMethod) ? paymentMethod : 'card') as 'card' | 'cash' | 'bank-transfer' | 'invoice',
    items: normalizedItems,
    subtotal,
    discountPct: disc,
    taxPct: tax,
    totalAmount,
    status: 'completed' as 'completed' | 'processing' | 'refunded',
    createdAt: new Date().toISOString()
  };

  db.salesOrders.unshift(order);
  db.ledgerTransactions.unshift({
    id: `led-${Date.now()}`,
    date: new Date().toISOString().slice(0, 10),
    type: 'income',
    category: order.channel === 'pos' ? 'POS Terminal' : order.channel === 'saas' ? 'SaaS & Licensing' : 'B2B Sales',
    description: `${order.orderNumber} — ${order.customerName} (${order.items.length} line item${order.items.length > 1 ? 's' : ''})`,
    account: order.paymentMethod === 'cash' ? 'POS Cash Drawer' : 'Stripe / Merchant',
    amount: totalAmount,
    reference: order.orderNumber,
    status: 'cleared'
  });

  logAudit(req, 'Completed POS / Sales order', `${order.orderNumber} · $${totalAmount}`);
  saveDatabase(db);
  res.status(201).json({ success: true, order });
});

app.patch('/api/admin/sales/:id/status', requireAdminAuth, (req, res) => {
  const order = db.salesOrders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Sales order not found' });
  const { status } = req.body || {};
  if (!['completed', 'processing', 'refunded'].includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  order.status = status;
  saveDatabase(db);
  res.json({ success: true, order });
});

app.delete('/api/admin/sales/:id', requireAdminAuth, (req, res) => {
  const idx = db.salesOrders.findIndex((o) => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Sales order not found' });
  db.salesOrders.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// ============================================================================
// ERP SUITE ENDPOINTS: PURCHASES & VENDOR ORDERS
// ============================================================================
app.get('/api/admin/purchases', requireAdminAuth, (_req, res) => {
  res.json({ purchaseOrders: db.purchaseOrders });
});

app.post('/api/admin/purchases', requireAdminAuth, (req, res) => {
  const { vendorName, vendorEmail, itemId, itemName, qty, unitCost, expectedDate } = req.body || {};
  if (!vendorName || !qty) return res.status(400).json({ error: 'Vendor name and quantity are required.' });
  const inv = db.inventoryItems.find((i) => i.id === itemId);
  const parsedQty = Math.max(1, Math.round(Number(qty)));
  const parsedCost = inv ? (unitCost !== undefined ? Math.max(0, Number(unitCost)) : inv.unitCost) : Math.max(0, Number(unitCost || 0));
  const seq = 305 + db.purchaseOrders.length;
  const po = {
    id: `po-${Date.now()}`,
    poNumber: `PO-${new Date().getFullYear()}-${seq}`,
    vendorName: String(vendorName).trim(),
    vendorEmail: String(vendorEmail || '').trim(),
    itemId: inv?.id || String(itemId || ''),
    itemName: inv?.name || String(itemName || 'Stock Replenishment').trim(),
    qty: parsedQty,
    unitCost: parsedCost,
    totalCost: Math.round(parsedQty * parsedCost * 100) / 100,
    expectedDate: String(expectedDate || new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10)),
    status: 'ordered' as 'ordered' | 'received' | 'cancelled',
    createdAt: new Date().toISOString()
  };
  db.purchaseOrders.unshift(po);
  logAudit(req, 'Issued Purchase Order', `${po.poNumber} · ${po.vendorName}`);
  saveDatabase(db);
  res.status(201).json({ success: true, purchaseOrder: po });
});

app.patch('/api/admin/purchases/:id/status', requireAdminAuth, (req, res) => {
  const po = db.purchaseOrders.find((p) => p.id === req.params.id);
  if (!po) return res.status(404).json({ error: 'Purchase order not found' });
  const { status } = req.body || {};
  if (!['ordered', 'received', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid purchase order status.' });
  }
  const prevStatus = po.status;
  po.status = status;
  if (prevStatus !== 'received' && status === 'received') {
    const inv = db.inventoryItems.find((i) => i.id === po.itemId);
    if (inv) {
      inv.stockQty += po.qty;
      inv.updatedAt = new Date().toISOString().slice(0, 10);
    }
    db.ledgerTransactions.unshift({
      id: `led-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      type: 'expense',
      category: 'Procurement',
      description: `${po.poNumber} Received from ${po.vendorName} (${po.qty} × ${po.itemName})`,
      account: 'Operating Checking',
      amount: po.totalCost,
      reference: po.poNumber,
      status: 'cleared'
    });
    logAudit(req, 'Received PO & restocked inventory', `${po.poNumber} (+${po.qty} units)`);
  }
  saveDatabase(db);
  res.json({ success: true, purchaseOrder: po });
});

app.delete('/api/admin/purchases/:id', requireAdminAuth, (req, res) => {
  const idx = db.purchaseOrders.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Purchase order not found' });
  db.purchaseOrders.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// ============================================================================
// ERP SUITE ENDPOINTS: VENDORS & SUPPLIERS DIRECTORY
// ============================================================================
app.get('/api/admin/vendors', requireAdminAuth, (_req, res) => {
  res.json({ vendors: db.vendors || [] });
});

app.post('/api/admin/vendors', requireAdminAuth, (req, res) => {
  const { name, contactPerson, email, phone, category, paymentTerms, leadTimeDays, rating, status } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Vendor name is required.' });

  if (!db.vendors) db.vendors = [];
  const vendor = {
    id: `vnd-${Date.now()}`,
    name: String(name).trim(),
    contactPerson: String(contactPerson || '').trim(),
    email: String(email || '').trim(),
    phone: String(phone || '').trim(),
    category: String(category || 'General Procurement').trim(),
    paymentTerms: String(paymentTerms || 'Net 30').trim(),
    leadTimeDays: Math.max(1, Number(leadTimeDays || 3)),
    rating: Math.max(1, Math.min(5, Number(rating || 5))),
    status: (status === 'inactive' ? 'inactive' : 'active') as 'active' | 'inactive'
  };

  db.vendors.unshift(vendor as any);
  logAudit(req, 'Added vendor profile', `${vendor.name} (${vendor.category})`);
  saveDatabase(db);
  res.status(201).json({ success: true, vendor });
});

app.put('/api/admin/vendors/:id', requireAdminAuth, (req, res) => {
  if (!db.vendors) db.vendors = [];
  const vendor = db.vendors.find((v) => v.id === req.params.id);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

  const { name, contactPerson, email, phone, category, paymentTerms, leadTimeDays, rating, status } = req.body || {};
  if (name !== undefined) vendor.name = String(name).trim();
  if (contactPerson !== undefined) vendor.contactPerson = String(contactPerson).trim();
  if (email !== undefined) vendor.email = String(email).trim();
  if (phone !== undefined) vendor.phone = String(phone).trim();
  if (category !== undefined) vendor.category = String(category).trim();
  if (paymentTerms !== undefined) vendor.paymentTerms = String(paymentTerms).trim();
  if (leadTimeDays !== undefined) vendor.leadTimeDays = Math.max(1, Number(leadTimeDays));
  if (rating !== undefined) vendor.rating = Math.max(1, Math.min(5, Number(rating)));
  if (['active', 'inactive'].includes(status)) vendor.status = status;

  logAudit(req, 'Updated vendor profile', vendor.name);
  saveDatabase(db);
  res.json({ success: true, vendor });
});

app.delete('/api/admin/vendors/:id', requireAdminAuth, (req, res) => {
  if (!db.vendors) db.vendors = [];
  const idx = db.vendors.findIndex((v) => v.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Vendor not found' });
  db.vendors.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// ============================================================================
// ERP SUITE ENDPOINTS: CUSTOMER SUPPORT HELPDESK (PUBLIC INTAKE + ADMIN DESK)
// ============================================================================
app.post('/api/tickets', publicFormLimiter, (req, res) => {
  const { requesterName, requesterEmail, company, subject, category, priority, notes } = req.body || {};
  if (!requesterName || !requesterEmail || !subject) {
    return res.status(400).json({ error: 'Name, email, and ticket subject are required.' });
  }
  const seq = 1049 + db.supportTickets.length;
  const ticket = {
    id: `tkt-${Date.now()}`,
    ticketNumber: `TKT-${seq}`,
    requesterName: String(requesterName).trim(),
    requesterEmail: String(requesterEmail).trim(),
    company: String(company || 'External Client').trim(),
    subject: String(subject).trim(),
    category: (['Technical', 'Billing', 'Onboarding', 'Enterprise SLA', 'Feature Request'].includes(category) ? category : 'Technical') as 'Technical' | 'Billing' | 'Onboarding' | 'Enterprise SLA' | 'Feature Request',
    priority: (['low', 'medium', 'high', 'urgent'].includes(priority) ? priority : 'high') as 'low' | 'medium' | 'high' | 'urgent',
    status: 'open' as 'open' | 'in-progress' | 'waiting-client' | 'resolved',
    assignee: 'Jenny Wilson',
    notes: String(notes || '').trim(),
    replies: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.supportTickets.unshift(ticket as any);
  saveDatabase(db);
  res.status(201).json({ success: true, ticket });
});

app.get('/api/admin/tickets', requireAdminAuth, (_req, res) => {
  res.json({ supportTickets: db.supportTickets });
});

app.post('/api/admin/tickets', requireAdminAuth, (req, res) => {
  const { requesterName, requesterEmail, company, subject, category, priority, assignee, notes } = req.body || {};
  if (!requesterName || !subject) return res.status(400).json({ error: 'Requester and subject are required.' });
  const seq = 1049 + db.supportTickets.length;
  const ticket = {
    id: `tkt-${Date.now()}`,
    ticketNumber: `TKT-${seq}`,
    requesterName: String(requesterName).trim(),
    requesterEmail: String(requesterEmail || '').trim(),
    company: String(company || 'Direct Client').trim(),
    subject: String(subject).trim(),
    category: (['Technical', 'Billing', 'Onboarding', 'Enterprise SLA', 'Feature Request'].includes(category) ? category : 'Technical') as 'Technical' | 'Billing' | 'Onboarding' | 'Enterprise SLA' | 'Feature Request',
    priority: (['low', 'medium', 'high', 'urgent'].includes(priority) ? priority : 'medium') as 'low' | 'medium' | 'high' | 'urgent',
    status: 'open' as 'open' | 'in-progress' | 'waiting-client' | 'resolved',
    assignee: String(assignee || 'Jenny Wilson').trim(),
    notes: String(notes || '').trim(),
    replies: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.supportTickets.unshift(ticket as any);
  logAudit(req, 'Opened support ticket', `${ticket.ticketNumber} · ${ticket.subject}`);
  saveDatabase(db);
  res.status(201).json({ success: true, ticket });
});

app.patch('/api/admin/tickets/:id', requireAdminAuth, (req, res) => {
  const ticket = db.supportTickets.find((t) => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Support ticket not found' });
  const { subject, category, company, requesterName, requesterEmail, status, priority, assignee, notes } = req.body || {};
  if (subject !== undefined) ticket.subject = String(subject).trim();
  if (['Technical', 'Billing', 'Onboarding', 'Enterprise SLA', 'Feature Request'].includes(category)) ticket.category = category;
  if (company !== undefined) ticket.company = String(company).trim();
  if (requesterName !== undefined) ticket.requesterName = String(requesterName).trim();
  if (requesterEmail !== undefined) ticket.requesterEmail = String(requesterEmail).trim();
  if (['open', 'in-progress', 'waiting-client', 'resolved'].includes(status)) ticket.status = status;
  if (['low', 'medium', 'high', 'urgent'].includes(priority)) ticket.priority = priority;
  if (assignee !== undefined) ticket.assignee = String(assignee).trim();
  if (notes !== undefined) ticket.notes = String(notes);
  ticket.updatedAt = new Date().toISOString();
  saveDatabase(db);
  res.json({ success: true, ticket });
});

app.post('/api/admin/tickets/:id/replies', requireAdminAuth, (req, res) => {
  const ticket = db.supportTickets.find((t) => t.id === req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Support ticket not found' });
  const { message, isInternal } = req.body || {};
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: 'Reply message cannot be empty.' });
  }

  const session = adminSessions.get(req.headers['x-admin-token'] as string);
  const author = session?.name || 'Support Staff';
  const role = session?.role || 'Support Engineer';

  if (!ticket.replies) ticket.replies = [];
  const reply = {
    id: `rep-${Date.now()}`,
    author,
    role,
    message: String(message).trim(),
    timestamp: new Date().toISOString(),
    isInternal: Boolean(isInternal)
  };

  ticket.replies.push(reply);
  ticket.updatedAt = new Date().toISOString();
  if (ticket.status === 'open' || ticket.status === 'waiting-client') {
    ticket.status = 'in-progress';
  }

  logAudit(req, isInternal ? 'Added internal ticket note' : 'Replied to support ticket', `${ticket.ticketNumber} · ${ticket.subject}`);
  saveDatabase(db);
  res.status(201).json({ success: true, reply, ticket });
});

app.delete('/api/admin/tickets/:id', requireAdminAuth, (req, res) => {
  const idx = db.supportTickets.findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Support ticket not found' });
  db.supportTickets.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// ============================================================================
// ERP SUITE ENDPOINTS: DAILY BUSINESS OPERATIONS CHECKLISTS
// ============================================================================
app.get('/api/admin/daily-ops', requireAdminAuth, (_req, res) => {
  res.json({ dailyChecklists: db.dailyChecklists });
});

app.post('/api/admin/daily-ops', requireAdminAuth, (req, res) => {
  const { title, owner, shift, notes } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Checklist title is required.' });
  const item = {
    id: `chk-${Date.now()}`,
    title: String(title).trim(),
    owner: String(owner || 'Operations Lead').trim(),
    shift: (['Morning Open', 'Midday Ops', 'Evening Close'].includes(shift) ? shift : 'Morning Open') as 'Morning Open' | 'Midday Ops' | 'Evening Close',
    completed: false,
    notes: String(notes || '').trim()
  };
  db.dailyChecklists.unshift(item);
  saveDatabase(db);
  res.status(201).json({ success: true, checklist: item });
});

app.patch('/api/admin/daily-ops/:id/toggle', requireAdminAuth, (req, res) => {
  const item = db.dailyChecklists.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Checklist item not found' });
  item.completed = !item.completed;
  item.completedAt = item.completed ? new Date().toISOString() : undefined;
  saveDatabase(db);
  res.json({ success: true, checklist: item });
});

app.put('/api/admin/daily-ops/:id', requireAdminAuth, (req, res) => {
  const item = db.dailyChecklists.find((c) => c.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Checklist item not found' });
  const { title, owner, shift, notes } = req.body || {};
  if (title !== undefined) item.title = String(title).trim();
  if (owner !== undefined) item.owner = String(owner).trim();
  if (['Morning Open', 'Midday Ops', 'Evening Close'].includes(shift)) item.shift = shift;
  if (notes !== undefined) item.notes = String(notes).trim();
  saveDatabase(db);
  res.json({ success: true, checklist: item });
});

app.delete('/api/admin/daily-ops/:id', requireAdminAuth, (req, res) => {
  const idx = db.dailyChecklists.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Checklist item not found' });
  db.dailyChecklists.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

app.get('/api/stats', requireAdminAuth, (_req, res) => {
  const pipelineValue = db.deals.filter((d) => d.stage !== 'lost').reduce((acc, d) => acc + d.value, 0);
  const wonRevenue = db.deals.filter((d) => d.stage === 'won').reduce((acc, d) => acc + d.value, 0);
  const activeMrr = db.engagements.filter((e) => e.status !== 'on-hold').reduce((acc, e) => acc + e.mrr, 0);
  const paidInvoicesTotal = db.invoices.filter((i) => i.status === 'paid').reduce((acc, i) => acc + i.amount, 0);
  const pendingInvoicesTotal = db.invoices.filter((i) => i.status === 'sent' || i.status === 'overdue').reduce((acc, i) => acc + i.amount, 0);
  const openTasksCount = db.tasks.filter((t) => t.status !== 'done').length;

  const headcount = db.employees.filter((e) => e.status !== 'offboarded').length;
  const monthlyPayrollBurn = db.employees.filter((e) => e.status !== 'offboarded').reduce((acc, e) => acc + e.monthlySalary, 0);
  const ledgerIncome = db.ledgerTransactions.filter((l) => l.type === 'income').reduce((acc, l) => acc + l.amount, 0);
  const ledgerExpense = db.ledgerTransactions.filter((l) => l.type === 'expense').reduce((acc, l) => acc + l.amount, 0);
  const netProfit = ledgerIncome - ledgerExpense;
  const inventoryValue = db.inventoryItems.reduce((acc, i) => acc + i.unitCost * i.stockQty, 0);
  const lowStockCount = db.inventoryItems.filter((i) => i.stockQty <= i.reorderLevel).length;
  const posSalesTotal = db.salesOrders.filter((o) => o.status !== 'refunded').reduce((acc, o) => acc + o.totalAmount, 0);
  const openTicketsCount = db.supportTickets.filter((t) => t.status !== 'resolved').length;
  const urgentTicketsCount = db.supportTickets.filter((t) => t.status !== 'resolved' && t.priority === 'urgent').length;
  const completedDailyOps = db.dailyChecklists.filter((c) => c.completed).length;

  res.json({
    totalQuotes: db.quotes.length,
    totalContacts: db.contacts.length,
    totalApplications: db.applications.length,
    newsletterSubscribers: db.subscribers.length,
    totalServices: db.services.length,
    totalProjects: db.projects.length,
    totalUsers: db.adminUsers.length,
    totalRoles: db.adminRoles.length,
    totalBlogPosts: db.blogPosts.length,
    totalCareers: db.careers.length,
    activeHomepage: db.themeOptions.activeHomepage,
    pipelineValue,
    wonRevenue,
    activeMrr,
    paidInvoicesTotal,
    pendingInvoicesTotal,
    openTasksCount,
    activeEngagementsCount: db.engagements.length,
    headcount,
    monthlyPayrollBurn,
    ledgerIncome,
    ledgerExpense,
    netProfit,
    inventoryValue,
    lowStockCount,
    posSalesTotal,
    openTicketsCount,
    urgentTicketsCount,
    completedDailyOps,
    totalDailyOps: db.dailyChecklists.length,
    totalVendors: (db.vendors || []).length,
    activeVendorsCount: (db.vendors || []).filter((v) => v.status === 'active').length,
    todayAttendanceCount: (db.attendance || []).filter((a) => a.date === new Date().toISOString().slice(0, 10)).length,
    totalBookings: (db.bookings || []).length,
    pendingBookingsCount: (db.bookings || []).filter((b: any) => b.status === 'pending').length,
    confirmedBookingsCount: (db.bookings || []).filter((b: any) => b.status === 'confirmed').length
  });
});

// Buyer Documentation Markdown Download
app.get('/api/docs/download', (_req, res) => {
  const docsPath = path.resolve(__dirname, 'DOCS.md');
  if (!fs.existsSync(docsPath)) {
    return res.status(404).json({ error: 'Documentation file (DOCS.md) not found.' });
  }
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="workshop-it-documentation.md"');
  res.sendFile(docsPath);
});

// Dynamic SEO Robots & Sitemap
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    db.settings.robotsIndex === false
      ? 'User-agent: *\nDisallow: /'
      : 'User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: /sitemap.xml'
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const routes = [
    '/',
    '/book-consultation',
    '/request-quote',
    '/become-va',
    '/search',
    '/docs',
    ...Array.from(new Set(db.innerPages.filter((p) => p.enabled).map((p) => p.route)))
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${baseUrl}${r}</loc></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

const SPA_PAGE_ROUTES = new Set([
  '/about',
  '/services',
  '/projects',
  '/pricing',
  '/contact',
  '/team',
  '/careers',
  '/insights',
  '/faq',
  '/solutions',
  '/process',
  '/resources',
  '/security',
  '/partners',
  '/testimonials',
  '/roi-calculator',
  '/integrations',
  '/workshops',
  '/support',
  '/legal',
  '/book-consultation',
  '/request-quote',
  '/become-va',
  '/search',
  '/docs',
  '/admin'
]);

async function startServer() {
  const spaRoutesList = Array.from(SPA_PAGE_ROUTES);
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.get(spaRoutesList, async (req, res, next) => {
      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.get(spaRoutesList, (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
      app.use(express.static(distPath, { redirect: false }));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, HOST, () => {
    console.log(`[Workshop iT] Server running at http://${HOST}:${PORT} (Admin Panel: /admin)`);
  });
}

startServer().catch(err => {
  console.error('Failed to start Workshop iT server:', err);
  process.exit(1);
});
