import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  FileText,
  Layers,
  Handshake,
  X,
  Quote,
  Plug,
  Calendar,
  LifeBuoy,
  Scale,
  Sliders
} from 'lucide-react';
import {
  InnerPageCategory,
  InnerPageTemplate,
  BusinessCategoryOption,
  SiteSettings,
  Service,
  Project,
  PricingPackage,
  TeamMember,
  Testimonial,
  Career,
  BlogPost,
  FAQ
} from '../types';
import { siteImages } from '../data/mockData';
import { Reveal, AnimatedCounter } from './MotionPrimitives';
import { BusinessCategoriesSection } from './BusinessCategoriesSection';
import { ServicesSection } from './ServicesSection';
import { AboutSection } from './AboutSection';
import { ProjectsSection } from './ProjectsSection';
import { PricingSection } from './PricingSection';
import { TeamSection } from './TeamSection';
import { TestimonialsSection } from './TestimonialsSection';
import { CareersSection } from './CareersSection';
import { BlogSection } from './BlogSection';
import { FAQSection } from './FAQSection';
import { ContactSection } from './ContactSection';

interface InnerPageViewProps {
  category: InnerPageCategory;
  innerPages: InnerPageTemplate[];
  businessCategories: BusinessCategoryOption[];
  activeVariantId: string | null;
  onNavigateHome: () => void;
  onNavigatePage: (route: string) => void;
  onOpenQuote: (serviceName?: string) => void;
  settings: SiteSettings;
  services: Service[];
  projects: Project[];
  pricing: PricingPackage[];
  team: TeamMember[];
  testimonials: Testimonial[];
  careers: Career[];
  blogPosts: BlogPost[];
  faqs: FAQ[];
}

function darkenHex(hex: string, factor = 0.84): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#0044CC';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

const SOLUTIONS_BLUEPRINTS = [
  {
    id: 'fintech-ops',
    sector: 'FinTech & Advisory',
    title: 'Multi-Entity Ledger & Treasury Automation',
    outcome: '5-Day Monthly Close',
    timeline: '5 Weeks',
    stack: ['PostgreSQL', 'NetSuite API', 'Automated Audit Trail'],
    summary: 'Eliminate manual subsidiary reconciliations with deterministic data ingestion and real-time board margin reporting.'
  },
  {
    id: 'ai-doc-engine',
    sector: 'Cloud & SaaS',
    title: 'Schema-Validated Document & Contract Pipelines',
    outcome: '75% Hours Reclaimed',
    timeline: '4 Weeks',
    stack: ['TypeScript', 'LLM Guardrails', 'Webhook Sync'],
    summary: 'Extract, verify, and route high-volume invoices, compliance filings, and underwriting packets with confidence scoring.'
  },
  {
    id: 'finops-mesh',
    sector: 'Cloud & SaaS',
    title: 'Kubernetes FinOps & Multi-Region Resilience',
    outcome: '-42% Cloud Compute',
    timeline: '6 Weeks',
    stack: ['Terraform IaC', 'AWS / GCP', 'Zero-Downtime CI/CD'],
    summary: 'Right-size production workloads, enforce least-privilege IAM, and eliminate idle cluster overhead without hurting SLA.'
  },
  {
    id: 'supply-telemetry',
    sector: 'Supply & Ops',
    title: 'Predictive Warehouse & Carrier EDI Synchronization',
    outcome: '94.6% Forecast Accuracy',
    timeline: '8 Weeks',
    stack: ['Event Streams', 'EDI Connectors', 'ERP Inventory Sync'],
    summary: 'Unify regional distribution nodes with exception alerts and demand modeling to trim carrying costs across facilities.'
  }
];

const DELIVERY_PHASES = [
  {
    step: '01',
    title: '14-Day Architecture & Financial Discovery',
    cadence: 'Weeks 1–2',
    gate: 'Executive Scope Sign-Off',
    deliverables: [
      'Full cloud bill & infrastructure dependency audit',
      'Workflow bottleneck mapping across finance & ops teams',
      'Fixed-milestone ROI spec & security control baseline'
    ]
  },
  {
    step: '02',
    title: 'Blueprint, Data Schema & Compliance Design',
    cadence: 'Weeks 3–4',
    gate: 'Security & Architecture Review',
    deliverables: [
      'Entity-relationship schemas & API contract specifications',
      'Terraform IaC templates & IAM role boundaries',
      'Interactive UI prototype approved by stakeholder leads'
    ]
  },
  {
    step: '03',
    title: 'Iterative Production Engineering Sprints',
    cadence: 'Weeks 5–8',
    gate: 'Automated Regression & Staging Sign-Off',
    deliverables: [
      'Weekly production-ready builds deployed to isolated staging',
      'Integration with ERP, CRM, billing, and SSO identity providers',
      'Full unit, integration, and load telemetry benchmarks'
    ]
  },
  {
    step: '04',
    title: 'Cutover, Team Handover & 24/7 SLA Ops',
    cadence: 'Week 9+',
    gate: '100% IP Handover & Runbook Audit',
    deliverables: [
      'Zero-downtime production cutover with rollback protection',
      'Complete repository transfer & architectural runbooks',
      'Ongoing <15m critical response monitoring & quarterly optimization'
    ]
  }
];

const RESOURCE_PLAYBOOKS = [
  {
    id: 'pb-finops',
    category: 'Cloud FinOps',
    title: '2027 Enterprise Cloud Cost & Kubernetes Right-Sizing Playbook',
    readTime: '18 Pages · PDF Brief',
    summary: 'Step-by-step audit checklist to cut 30–45% of idle cloud compute spend across AWS and GCP clusters.',
    chapters: [
      '1. Identifying zombie staging clusters and unattached storage volumes',
      '2. Negotiating committed-use discounts without vendor lock-in',
      '3. Automated pod autoscaling policies for spiky B2B workloads'
    ]
  },
  {
    id: 'pb-ai',
    category: 'AI Governance',
    title: 'Deterministic LLM Guardrails for Financial & Legal Workflows',
    readTime: '14 Pages · Architecture Note',
    summary: 'Validation patterns ensuring zero hallucinated figures enter ERP ledgers or external regulatory filings.',
    chapters: [
      '1. Strict JSON schema verification and dual-pass confidence thresholds',
      '2. Human-in-the-loop escalation queues for low-confidence exceptions',
      '3. Immutable audit logs for SOC2 and external auditor sign-off'
    ]
  },
  {
    id: 'pb-soc2',
    category: 'Security & Risk',
    title: '90-Day SOC2 Type II & ISO 27001 Readiness Checklist',
    readTime: '22 Controls · Audit Kit',
    summary: 'Practical evidence-collection matrix engineered for fast-growing SaaS and regulated fintech teams.',
    chapters: [
      '1. Continuous IAM access reviews and automated secret rotation',
      '2. CI/CD branch protection, SAST scanning, and deployment provenance',
      '3. Incident response tabletop drills and vendor risk scoring'
    ]
  }
];

const SECURITY_FRAMEWORKS = [
  {
    id: 'soc2',
    name: 'SOC2 Type II',
    status: 'Audited & Verified',
    summary: 'Continuous monitoring across Security, Availability, and Confidentiality Trust Services Criteria.',
    controls: [
      'Automated daily evidence collection across GitHub, AWS/GCP, and identity providers',
      'Mandatory MFA, hardware-key admin enforcement, and quarterly access recertification',
      'Encrypted secrets management with 30-day automatic credential rotation'
    ]
  },
  {
    id: 'iso27001',
    name: 'ISO 27001',
    status: 'ISMS Aligned',
    summary: 'Structured Information Security Management System governing every client code and data engagement.',
    controls: [
      'Isolated per-client VPC boundaries and zero shared multi-tenant data stores',
      'Formal asset classification, vendor due diligence, and annual penetration testing',
      'Documented Business Continuity & Disaster Recovery (<15 min RTO target)'
    ]
  },
  {
    id: 'gdpr-hipaa',
    name: 'GDPR & HIPAA',
    status: 'Regional Residency',
    summary: 'Strict regional data residency controls (US, EU-Frankfurt, UK-London, APAC-Singapore) and PII redaction.',
    controls: [
      'Zero external LLM training on client documents; private enterprise endpoints only',
      'Field-level AES-256 encryption at rest and TLS 1.3 in transit',
      'Automated data retention, export, and right-to-erasure workflows'
    ]
  },
  {
    id: 'zero-trust',
    name: 'Zero-Trust IAM',
    status: 'Default Baseline',
    summary: 'Least-privilege ephemeral access principles across application codebases, CI/CD, and cloud infrastructure.',
    controls: [
      'Role-based scoped API tokens with automatic expiration and IP audit logging',
      'Immutable audit trails for every CMS configuration and production change',
      'Signed container provenance and automated CVE dependency blocking'
    ]
  }
];

const INTEGRATION_CONNECTORS = [
  { name: 'NetSuite ERP', category: 'Finance & ERP', latency: 'Real-Time Webhook', summary: 'Bi-directional general ledger journal sync, AP invoice automation, and subsidiary consolidation.' },
  { name: 'SAP S/4HANA', category: 'Finance & ERP', latency: 'Batch + Event', summary: 'Authenticated OData connectors for inventory procurement, billing schedules, and cost-center telemetry.' },
  { name: 'Stripe Billing & Treasury', category: 'Finance & ERP', latency: '< 200ms Event', summary: 'Automated revenue recognition, failed-invoice dunning logic, and multi-currency payouts.' },
  { name: 'AWS & Google Cloud', category: 'Cloud & Infra', latency: 'Terraform IaC', summary: 'Cross-account FinOps telemetry, EKS/GKE cluster autoscaling, and automated KMS key rotation.' },
  { name: 'Snowflake & BigQuery', category: 'Cloud & Infra', latency: 'Streaming CDC', summary: 'Zero-ETL analytical sync powering executive margin dashboards and demand forecasting.' },
  { name: 'Salesforce & HubSpot', category: 'CRM & RevOps', latency: 'Bi-Directional', summary: 'Automated lead routing, multi-touch attribution sync, and SLA contract trigger workflows.' },
  { name: 'Okta & Entra ID', category: 'Security & IAM', latency: 'SAML / OIDC', summary: 'Enterprise SSO provisioning, SCIM directory de-provisioning, and hardware-key enforcement.' },
  { name: 'Private LLM Endpoints', category: 'AI & Automation', latency: 'VPC Isolated', summary: 'Schema-validated document extraction pipelines with zero external data retention.' }
];

const UPCOMING_WORKSHOPS = [
  {
    id: 'ws-finops',
    date: 'Dec 10, 2026 · 11:00 AM EST',
    track: 'Cloud FinOps Clinic',
    host: 'Brooklyn Simmons · Chief Architect',
    title: 'Cutting Multi-Region AWS & GCP Spend by 38% Without Downtime',
    seatsLeft: 6
  },
  {
    id: 'ws-ai',
    date: 'Dec 17, 2026 · 1:00 PM EST',
    track: 'AI Engineering Lab',
    host: 'Devon Lane · VP of AI Systems',
    title: 'Deterministic Guardrails for Enterprise Invoice & Legal Automation',
    seatsLeft: 4
  },
  {
    id: 'ws-soc2',
    date: 'Jan 08, 2027 · 10:30 AM EST',
    track: 'Security Roundtable',
    host: 'Marcus Vance · Head of Security',
    title: 'Continuous SOC2 Type II Evidence Pipelines for Scaling SaaS Teams',
    seatsLeft: 9
  }
];

const LEGAL_DOCUMENTS = [
  {
    id: 'msa',
    title: 'Master Services Agreement (MSA)',
    updated: 'Effective November 2026',
    summary: 'Governs fixed-milestone sprints, advisory retainers, acceptance testing, and commercial liability limits.',
    clauses: [
      '100% Work-Made-For-Hire intellectual property assignment upon milestone settlement.',
      'Flexible 30-day termination notice on monthly engineering retainers with zero lock-in fees.',
      'Mutual NDA and strict non-solicitation commitments covering client personnel and proprietary codebases.'
    ]
  },
  {
    id: 'dpa',
    title: 'Data Processing & GDPR Addendum',
    updated: 'ISO 27001 / GDPR Aligned',
    summary: 'Establishes regional data residency, subprocessor disclosure, and zero AI model training guarantees.',
    clauses: [
      'Client production datasets remain inside your designated US, EU, UK, or APAC VPC perimeters.',
      'Zero client source code or records are shared with third-party foundation model training pipelines.',
      '24-hour security breach notification commitment paired with cryptographic erasure on contract exit.'
    ]
  },
  {
    id: 'privacy',
    title: 'Privacy & Platform Cookie Policy',
    updated: 'Updated Q4 2026',
    summary: 'Minimal telemetry collection focused strictly on form inquiries, session persistence, and security logging.',
    clauses: [
      'No third-party ad tracking pixels, behavioral resale, or cross-site profiling cookies.',
      'Quote, Partner, and Support ticket records are retained strictly for service delivery and audit logs.',
      'Immediate data export or deletion requests fulfilled via compliance@workshop-it.com within 5 business days.'
    ]
  }
];

export const InnerPageView: React.FC<InnerPageViewProps> = ({
  category,
  innerPages,
  businessCategories,
  activeVariantId,
  onNavigateHome,
  onNavigatePage,
  onOpenQuote,
  settings,
  services,
  projects,
  pricing,
  team,
  testimonials,
  careers,
  blogPosts,
  faqs
}) => {
  const categoryVariants = innerPages.filter((p) => p.category === category && p.enabled);
  const currentPage =
    categoryVariants.find((p) => p.id === activeVariantId) ||
    categoryVariants.find((p) => p.isDefault) ||
    categoryVariants[0];

  // Interactive Pricing Calculator state (Pricing Variant 03)
  const [calcPractice, setCalcPractice] = useState(services[0]?.name || 'AI & Automation Engineering');
  const [calcPods, setCalcPods] = useState(1);
  const [calcMonths, setCalcMonths] = useState(6);
  const estimatedMonthly = calcPods * 2800 - (calcMonths >= 6 ? 350 : 0);

  // Quick Discovery Scheduler state (Contact Variant 03)
  const [schedName, setSchedName] = useState('');
  const [schedEmail, setSchedEmail] = useState('');
  const [schedScope, setSchedScope] = useState(services[0]?.name || 'AI & Automation Engineering');
  const [schedSent, setSchedSent] = useState(false);
  const [schedBusy, setSchedBusy] = useState(false);

  // Solutions filter state
  const [solutionSector, setSolutionSector] = useState('All');

  // Process interactive phase state
  const [activePhaseIdx, setActivePhaseIdx] = useState(0);

  // Resources interactive modal & readiness checklist state
  const [selectedPlaybook, setSelectedPlaybook] = useState<typeof RESOURCE_PLAYBOOKS[0] | null>(null);
  const [readinessChecks, setReadinessChecks] = useState<Record<string, boolean>>({
    iac: true,
    iam: true,
    finops: false,
    soc2: false,
    llm: true,
    dr: false
  });

  // Security framework selector state
  const [activeFrameworkId, setActiveFrameworkId] = useState('soc2');

  // Partner application form state
  const [partnerForm, setPartnerForm] = useState({
    company: '',
    name: '',
    email: '',
    tier: 'Agency Reseller',
    notes: ''
  });
  const [partnerBusy, setPartnerBusy] = useState(false);
  const [partnerSent, setPartnerSent] = useState(false);

  // ROI Calculator page state
  const [roiStaff, setRoiStaff] = useState(120);
  const [roiHoursWk, setRoiHoursWk] = useState(140);
  const [roiCloudMonthly, setRoiCloudMonthly] = useState(18000);

  // Integrations filter state
  const [integrationCat, setIntegrationCat] = useState('All');

  // Workshops registration state
  const [registeredWs, setRegisteredWs] = useState<string | null>(null);

  // Support ticket state
  const [ticketForm, setTicketForm] = useState({ name: '', email: '', severity: 'P2 · High (<2h SLA)', details: '' });
  const [ticketBusy, setTicketBusy] = useState(false);
  const [ticketSent, setTicketSent] = useState(false);

  // Legal tab state
  const [activeLegalId, setActiveLegalId] = useState('msa');

  // Services Variant 05 (Pods Configurator)
  const [selectedPodId, setSelectedPodId] = useState<'ai-pod' | 'cloud-pod' | 'fintech-pod'>('ai-pod');

  // Pricing Variant 05 (Sprint vs Retainer) & 06 (Multi-Entity Volume)
  const [commercialModel, setCommercialModel] = useState<'sprint' | 'retainer'>('sprint');
  const [enterpriseEntities, setEnterpriseEntities] = useState(4);

  // Projects Variant 05 (Regional Case Filter)
  const [projectRegion, setProjectRegion] = useState<'All' | 'North America' | 'Europe' | 'APAC'>('All');

  const handleSchedulerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSchedBusy(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: schedName,
          email: schedEmail,
          service: schedScope,
          budget: '$10k - $25k',
          message: 'Submitted via Contact Discovery Scheduler page.'
        })
      });
      if (res.ok) {
        setSchedSent(true);
        setSchedName('');
        setSchedEmail('');
        setTimeout(() => setSchedSent(false), 4000);
      }
    } finally {
      setSchedBusy(false);
    }
  };

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPartnerBusy(true);
    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${partnerForm.name} (${partnerForm.company})`,
          email: partnerForm.email,
          subject: `Partner Inquiry: ${partnerForm.tier}`,
          message: partnerForm.notes || `Interested in ${partnerForm.tier} partnership.`
        })
      });
      if (res.ok) {
        setPartnerSent(true);
        setPartnerForm({ company: '', name: '', email: '', tier: 'Agency Reseller', notes: '' });
        setTimeout(() => setPartnerSent(false), 4500);
      }
    } finally {
      setPartnerBusy(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketBusy(true);
    try {
      const priority = ticketForm.severity.includes('P1')
        ? 'urgent'
        : ticketForm.severity.includes('P2')
        ? 'high'
        : 'medium';
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requesterName: ticketForm.name,
          requesterEmail: ticketForm.email,
          company: 'Support Portal',
          subject: `Support Ticket [${ticketForm.severity}]`,
          category: 'Enterprise SLA',
          priority,
          notes: ticketForm.details
        })
      });
      if (res.ok) {
        setTicketSent(true);
        setTicketForm({ name: '', email: '', severity: 'P2 · High (<2h SLA)', details: '' });
        setTimeout(() => setTicketSent(false), 4500);
      }
    } finally {
      setTicketBusy(false);
    }
  };

  if (!currentPage) {
    return (
      <div className="py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-950">This page category is currently disabled in Admin.</h1>
        <button
          type="button"
          onClick={onNavigateHome}
          className="btn-dynamic px-5 py-2.5 rounded-lg brand-bg text-white text-sm font-semibold cursor-pointer"
        >
          Return to Homepage
        </button>
      </div>
    );
  }

  const scopedAccentStyle = currentPage.accentColor
    ? ({
        '--brand-accent': currentPage.accentColor,
        '--brand-accent-hover': darkenHex(currentPage.accentColor, 0.84),
        '--brand-accent-soft': `${currentPage.accentColor}14`
      } as React.CSSProperties)
    : undefined;

  const heroAnimClass =
    currentPage.animationStyle === 'scale-reveal'
      ? 'animate-workshop-scale'
      : 'animate-workshop-hero';

  const revealVariant: 'up' | 'scale' | 'slide-left' =
    currentPage.animationStyle === 'scale-reveal'
      ? 'scale'
      : currentPage.animationStyle === 'slide-stagger'
      ? 'slide-left'
      : 'up';

  const pageMetrics = currentPage.metrics && currentPage.metrics.length > 0 ? currentPage.metrics : [];
  const pageHighlights = currentPage.highlights && currentPage.highlights.length > 0 ? currentPage.highlights : [];

  const filteredSolutions =
    solutionSector === 'All'
      ? SOLUTIONS_BLUEPRINTS
      : SOLUTIONS_BLUEPRINTS.filter((s) => s.sector === solutionSector);

  const activeFramework =
    SECURITY_FRAMEWORKS.find((f) => f.id === activeFrameworkId) || SECURITY_FRAMEWORKS[0];

  const totalChecklistItems = Object.keys(readinessChecks).length;
  const completedChecklistItems = Object.values(readinessChecks).filter(Boolean).length;
  const readinessScore = Math.round((completedChecklistItems / totalChecklistItems) * 100);

  return (
    <div key={currentPage.id} style={scopedAccentStyle}>
      {/* Dynamic Inner Page Hero Banner (Alternate layouts live strictly in Topbar Pages hover menu) */}
      <section className="relative bg-white border-b border-slate-200/80 py-14 lg:py-20 overflow-hidden brand-ambient-glow">
        <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 ${heroAnimClass}`}>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <button type="button" onClick={onNavigateHome} className="hover:text-slate-900 cursor-pointer">
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-slate-900">{currentPage.kicker}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-[clamp(2rem,3.6vw,3.25rem)] font-bold text-slate-950 tracking-tight leading-[1.1]">
                {currentPage.headline}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {currentPage.subheadline}
              </p>
              {currentPage.bodyContent && (
                <p className="text-sm text-slate-600 leading-relaxed max-w-3xl pt-1">
                  {currentPage.bodyContent}
                </p>
              )}
              {pageHighlights.length > 0 && (
                <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2">
                  {pageHighlights.map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <Check className="w-3.5 h-3.5 brand-text shrink-0" />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <button
                type="button"
                onClick={() => onOpenQuote(currentPage.name)}
                className="btn-dynamic px-5 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{currentPage.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {pageMetrics.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-slate-200/80">
              {pageMetrics.map((m, idx) => (
                <Reveal key={m.label} variant={revealVariant} delayMs={idx * 50} immediate>
                  <div className="animate-float-slow" style={{ animationDelay: `${idx * 0.6}s` }}>
                    <div className="text-2xl sm:text-3xl font-bold text-slate-950">
                      <AnimatedCounter value={m.value} />
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{m.label}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          ABOUT PAGE VARIANTS (01 - 05)
      ============================================================ */}
      {category === 'about' && (
        <>
          {currentPage.styleKey === 'heritage-split' && (
            <>
              <AboutSection onOpenQuote={() => onOpenQuote()} settings={settings} />
              <BusinessCategoriesSection
                categories={businessCategories}
                onOpenQuote={onOpenQuote}
                onNavigatePage={onNavigatePage}
              />
              <TeamSection team={team} />
            </>
          )}

          {currentPage.styleKey === 'principles-grid' && (
            <>
              <section className="py-16 bg-[#FAFBFD] border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
                  <Reveal variant={revealVariant}>
                    <img
                      src={siteImages.aboutWorkshop}
                      alt="Workshop iT Studio Principles"
                      referrerPolicy="no-referrer"
                      className="w-full h-72 sm:h-96 object-cover rounded-2xl border border-slate-200"
                    />
                  </Reveal>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { num: '01.', title: 'Direct Principal Teams', body: 'Zero junior handoffs after kickoff; principal architects lead execution.' },
                      { num: '02.', title: 'Transparent Unit Economics', body: 'Every technical roadmap ties directly to operating margin lift.' },
                      { num: '03.', title: 'Full IP Ownership', body: 'Source code, Terraform modules, and models belong 100% to clients.' },
                      { num: '04.', title: 'Measured SLAs', body: 'Weekly production benchmarks replace vague status reports.' }
                    ].map((p, idx) => (
                      <Reveal key={p.num} variant={revealVariant} delayMs={idx * 65}>
                        <div className="card-dynamic h-full bg-white p-6 rounded-xl border border-slate-200 space-y-2">
                          <div className="font-mono-tabular text-xs font-semibold brand-text">{p.num}</div>
                          <h3 className="text-base font-bold text-slate-950">{p.title}</h3>
                          <p className="text-xs text-slate-600 leading-relaxed">{p.body}</p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>
              <TestimonialsSection testimonials={testimonials} />
            </>
          )}

          {currentPage.styleKey === 'metrics-ledger' && (
            <>
              <section className="py-20 bg-slate-950 text-white border-b border-slate-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
                  {[
                    { val: '450+', lbl: 'Production Engagements Completed' },
                    { val: '98.2%', lbl: 'Multi-Year Client Retention' },
                    { val: '35+', lbl: 'Senior Engineers & CFO Advisors' },
                    { val: '24', lbl: 'Global Industry & Security Citations' }
                  ].map((s, idx) => (
                    <Reveal key={s.lbl} variant={revealVariant} delayMs={idx * 60}>
                      <div className="border-t border-slate-800 pt-5">
                        <div className="text-3xl sm:text-4xl font-bold">
                          <AnimatedCounter value={s.val} />
                        </div>
                        <div className="text-xs text-slate-400 mt-1.5">{s.lbl}</div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </section>
              <ProjectsSection onOpenQuote={() => onOpenQuote()} projects={projects} />
            </>
          )}

          {currentPage.styleKey === 'process-steps' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <Reveal variant={revealVariant}>
                  <h2 className="text-2xl font-bold text-slate-950">Four-Stage Delivery Governance</h2>
                </Reveal>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { step: 'Phase 01', title: '14-Day Discovery Audit', desc: 'Map cloud spend, manual workflow bottlenecks, and financial ledger gaps.' },
                    { step: 'Phase 02', title: 'Architecture & ROI Spec', desc: 'Sign off on exact technical milestones, SOC2 controls, and payback targets.' },
                    { step: 'Phase 03', title: '6-Week Sprint Builds', desc: 'Ship production web portals, AI pipelines, or financial dashboards iteratively.' },
                    { step: 'Phase 04', title: '24/7 Managed Operations', desc: 'Continuous monitoring, quarterly cost audits, and SLA-backed support.' }
                  ].map((item, idx) => (
                    <Reveal key={item.step} variant={revealVariant} delayMs={idx * 70}>
                      <div className="card-dynamic h-full bg-white p-6 rounded-xl border border-slate-200 space-y-2.5">
                        <div className="text-xs font-mono-tabular font-semibold brand-text">{item.step}</div>
                        <h3 className="text-base font-bold text-slate-950">{item.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          )}

          {currentPage.styleKey === 'editorial-manifesto' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
                <Reveal variant={revealVariant} className="lg:col-span-8">
                  <div className="card-dynamic bg-white p-8 sm:p-10 rounded-2xl border border-slate-200 space-y-5 text-base text-slate-700 leading-relaxed">
                    <p className="text-lg font-semibold text-slate-950">
                      Software engineering decisions are balance-sheet decisions.
                    </p>
                    <p>
                      Founded in {settings.foundedYear}, {settings.brandName} operates on a straightforward premise: financial strategy fails when disconnected from technical architecture, and cloud modernization wastes capital when uncoupled from unit economics.
                    </p>
                    <p>
                      Our multidisciplinary pods embed corporate finance directors alongside staff engineers and compliance specialists so every automated workflow and client portal produces auditable leverage.
                    </p>
                  </div>
                </Reveal>
                <Reveal variant={revealVariant} delayMs={90} className="lg:col-span-4">
                  <div className="card-dynamic bg-slate-950 text-white p-8 rounded-2xl space-y-5 h-fit">
                    <h3 className="text-lg font-bold">Executive Desk</h3>
                    <div className="space-y-2 text-xs text-slate-300">
                      <p>{settings.address}</p>
                      <p className="tabular-nums">{settings.phone}</p>
                      <p>{settings.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenQuote('Executive Briefing')}
                      className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                    >
                      Request Partner Call
                    </button>
                  </div>
                </Reveal>
              </div>
            </section>
          )}
        </>
      )}

      {/* ============================================================
          SERVICES PAGE VARIANTS (01 - 04)
      ============================================================ */}
      {category === 'services' && (
        <>
          {currentPage.styleKey === 'grid-filter' && (
            <>
              <ServicesSection onSelectService={(s) => onOpenQuote(s)} services={services} />
              <BusinessCategoriesSection
                categories={businessCategories}
                onOpenQuote={onOpenQuote}
                onNavigatePage={onNavigatePage}
              />
            </>
          )}

          {currentPage.styleKey === 'bento-asymmetric' && (
            <>
              <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {services.map((s, idx) => (
                    <Reveal
                      key={s.id}
                      variant={revealVariant}
                      delayMs={Math.min(idx * 60, 240)}
                      className={idx === 0 ? 'lg:col-span-2' : ''}
                    >
                      <div className="card-dynamic h-full bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between space-y-5">
                        <div className="space-y-3">
                          <div className="text-xs text-slate-500">
                            <span className="font-mono-tabular font-semibold">{String(idx + 1).padStart(2, '0')}.</span> {s.category} · {s.tag}
                          </div>
                          <h3 className="text-xl font-bold text-slate-950">{s.name}</h3>
                          <p className="text-sm text-slate-600 leading-relaxed">{s.description}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                            {s.features.map((f) => (
                              <div key={f} className="flex items-center gap-2 text-xs text-slate-700">
                                <Check className="w-3.5 h-3.5 brand-text shrink-0" />
                                <span>{f}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenQuote(s.name)}
                          className="btn-dynamic self-start px-4 py-2 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                        >
                          Scope {s.name}
                        </button>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </section>
              <BusinessCategoriesSection
                categories={businessCategories}
                onOpenQuote={onOpenQuote}
                onNavigatePage={onNavigatePage}
              />
            </>
          )}

          {currentPage.styleKey === 'numbered-index' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
                {services.map((s, idx) => (
                  <Reveal key={s.id} variant={revealVariant} delayMs={Math.min(idx * 55, 220)}>
                    <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center hover:bg-slate-50/70 transition-colors">
                      <div className="lg:col-span-5 space-y-2">
                        <div className="text-xs font-mono-tabular text-slate-500">
                          {String(idx + 1).padStart(2, '0')}. {s.category}
                        </div>
                        <h3 className="text-lg font-bold text-slate-950">{s.name}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{s.description}</p>
                      </div>
                      <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {s.features.map((f) => (
                          <div key={f} className="flex items-start gap-2 text-xs text-slate-700">
                            <Check className="w-3.5 h-3.5 brand-text shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                      <div className="lg:col-span-2 lg:text-right">
                        <button
                          type="button"
                          onClick={() => onOpenQuote(s.name)}
                          className="btn-dynamic px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Request Scope
                        </button>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {currentPage.styleKey === 'sla-matrix' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <Reveal variant={revealVariant}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Practice Area</th>
                        <th className="px-6 py-4 font-semibold">Category</th>
                        <th className="px-6 py-4 font-semibold">Primary Deliverable</th>
                        <th className="px-6 py-4 font-semibold">Response SLA</th>
                        <th className="px-6 py-4 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {services.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-950">{s.name}</td>
                          <td className="px-6 py-4 text-slate-600">{s.category}</td>
                          <td className="px-6 py-4 text-slate-600">{s.features[0]}</td>
                          <td className="px-6 py-4 font-mono-tabular text-slate-800">&lt; 4 Business Hours</td>
                          <td className="px-6 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => onOpenQuote(s.name)}
                              className="font-semibold brand-text hover:underline cursor-pointer"
                            >
                              Book Discovery
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Reveal>
            </section>
          )}

          {currentPage.styleKey === 'pods-overview' && (() => {
            const pods = [
              {
                id: 'ai-pod' as const,
                name: 'AI & Workflow Automation Pod',
                cadence: 'Deploys in 5 Days',
                monthlyRate: '$11,500',
                velocity: '18–24 Story Points / Sprint',
                roles: ['1x Principal AI Systems Architect', '2x Senior Full-Stack / API Engineers', '0.5x LLM Eval & QA Engineer'],
                outcomes: ['Schema-validated invoice & contract automation', 'ERP/CRM bi-directional sync webhooks', 'SOC2 audit logging & human escalation queues']
              },
              {
                id: 'cloud-pod' as const,
                name: 'Cloud FinOps & Platform Pod',
                cadence: 'Deploys in 4 Days',
                monthlyRate: '$10,800',
                velocity: 'Zero-Downtime Weekly Releases',
                roles: ['1x Staff Cloud Infrastructure Architect', '2x Kubernetes / Terraform Engineers', '0.5x Security & Reliability Lead'],
                outcomes: ['30–42% monthly AWS/GCP compute cost reduction', 'Multi-region high-availability Terraform IaC', 'Automated CI/CD & <15m incident telemetry']
              },
              {
                id: 'fintech-pod' as const,
                name: 'Product & Financial Systems Pod',
                cadence: 'Deploys in 5 Days',
                monthlyRate: '$12,200',
                velocity: 'Production MVP in 6 Weeks',
                roles: ['1x Principal Product Engineer', '1x CFO Advisory Director', '2x TypeScript / PostgreSQL Engineers'],
                outcomes: ['Multi-tenant SaaS & investor reporting portals', 'Automated multi-entity ledger consolidation', 'Role-based SSO, Stripe billing & compliance']
              }
            ];
            const activePod = pods.find((p) => p.id === selectedPodId) || pods[0];
            return (
              <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-5 space-y-3">
                    <h2 className="text-xl font-bold text-slate-950 mb-3">Select Embedded Pod Track</h2>
                    {pods.map((pod) => (
                      <button
                        key={pod.id}
                        type="button"
                        onClick={() => setSelectedPodId(pod.id)}
                        className={`w-full text-left p-5 rounded-xl border transition-all cursor-pointer ${
                          selectedPodId === pod.id
                            ? 'bg-slate-950 text-white border-slate-950 shadow-lg'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className={selectedPodId === pod.id ? 'text-blue-300 font-semibold' : 'brand-text font-semibold'}>
                            {pod.cadence}
                          </span>
                          <span className="font-mono-tabular font-bold">{pod.monthlyRate}/mo</span>
                        </div>
                        <div className="text-sm font-bold">{pod.name}</div>
                        <div className={`text-xs mt-1 ${selectedPodId === pod.id ? 'text-slate-300' : 'text-slate-500'}`}>
                          {pod.velocity}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div
                    key={activePod.id}
                    className="lg:col-span-7 animate-workshop-hero bg-white border border-slate-200 rounded-2xl p-8 space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
                      <div>
                        <div className="text-xs font-semibold brand-text">{activePod.cadence} · {activePod.velocity}</div>
                        <h3 className="text-2xl font-bold text-slate-950 mt-1">{activePod.name}</h3>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold tabular-nums text-slate-950">{activePod.monthlyRate}</div>
                        <div className="text-xs text-slate-500">All-inclusive monthly pod rate</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2.5">
                        <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">Included Specialists</div>
                        {activePod.roles.map((r) => (
                          <div key={r} className="flex items-center gap-2 text-xs text-slate-700 p-2.5 rounded-lg bg-[#FAFBFD] border border-slate-200">
                            <CheckCircle2 className="w-3.5 h-3.5 brand-text shrink-0" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-2.5">
                        <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">Target Outcomes</div>
                        {activePod.outcomes.map((o) => (
                          <div key={o} className="flex items-start gap-2 text-xs text-slate-700 p-2.5 rounded-lg bg-[#FAFBFD] border border-slate-200">
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{o}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenQuote(`${activePod.name} (${activePod.monthlyRate}/mo)`)}
                      className="btn-dynamic w-full sm:w-auto px-6 py-3 rounded-lg brand-bg text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Deploy {activePod.name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>
            );
          })()}

          {currentPage.styleKey === 'advisory-tracks' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    code: 'Audit 01',
                    title: 'Cloud FinOps & Kubernetes Spend Audit',
                    duration: '14 Days Fixed',
                    fee: '$4,800',
                    deliverables: ['AWS/GCP idle cluster & storage teardown map', 'Committed-use & spot instance savings plan', 'Executive 12-month infrastructure cost forecast']
                  },
                  {
                    code: 'Audit 02',
                    title: 'SOC2 Type II & Zero-Trust Gap Diligence',
                    duration: '14 Days Fixed',
                    fee: '$5,400',
                    deliverables: ['IAM permissions & CI/CD secret sprawl scorecard', '90-day control remediation roadmap', 'Vendor risk & DPA compliance checklist']
                  },
                  {
                    code: 'Audit 03',
                    title: 'AI Workflow Automation & ROI Blueprint',
                    duration: '10 Days Fixed',
                    fee: '$4,200',
                    deliverables: ['Time-study of high-volume manual operations', 'Schema-validated LLM extraction architecture spec', 'Payback model with engineering sprint budget']
                  },
                  {
                    code: 'Audit 04',
                    title: 'CFO Unit-Economics & Ledger Modernization',
                    duration: '14 Days Fixed',
                    fee: '$5,900',
                    deliverables: ['NetSuite/ERP chart-of-accounts automation review', '5-day monthly close pipeline specification', 'Cohort margin & gross profit telemetry framework']
                  }
                ].map((audit, idx) => (
                  <Reveal key={audit.code} variant={revealVariant} delayMs={idx * 65}>
                    <div className="card-dynamic h-full bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between space-y-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono-tabular font-semibold brand-text">{audit.code} · {audit.duration}</span>
                          <span className="font-mono-tabular font-bold text-slate-950">{audit.fee}</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-950">{audit.title}</h3>
                        <div className="space-y-2 pt-2">
                          {audit.deliverables.map((d) => (
                            <div key={d} className="flex items-start gap-2 text-xs text-slate-700">
                              <Check className="w-3.5 h-3.5 brand-text shrink-0 mt-0.5" />
                              <span>{d}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenQuote(`${audit.title} (${audit.fee})`)}
                        className="btn-dynamic self-start px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer"
                      >
                        Book {audit.code}
                      </button>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* ============================================================
          SOLUTIONS PAGE VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'solutions' && (
        <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-slate-950">Vertical Solution Blueprints</h2>
                <p className="text-xs text-slate-600">Select an industry focus to inspect pre-built reference stacks.</p>
              </div>
              <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
                {['All', 'FinTech & Advisory', 'Cloud & SaaS', 'Supply & Ops'].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSolutionSector(sec)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      solutionSector === sec
                        ? 'bg-slate-950 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {sec}
                  </button>
                ))}
              </div>
            </div>

            {currentPage.styleKey === 'solutions-matrix' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredSolutions.map((sol, idx) => (
                  <Reveal key={sol.id} variant={revealVariant} delayMs={idx * 65}>
                    <div className="card-dynamic bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between space-y-6 h-full">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-semibold brand-text">{sol.sector}</span>
                          <span className="font-mono-tabular">{sol.timeline}</span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-950">{sol.title}</h3>
                        <p className="text-sm text-slate-600 leading-relaxed">{sol.summary}</p>
                        <div className="pt-2 text-xs text-slate-500">
                          Architecture Stack: <strong className="text-slate-800">{sol.stack.join(' · ')}</strong>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <div className="text-xs text-slate-500">Verified Benchmark</div>
                          <div className="text-base font-bold text-slate-950">{sol.outcome}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenQuote(sol.title)}
                          className="btn-dynamic px-4 py-2 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                        >
                          Scope Blueprint
                        </button>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSolutions.map((sol, idx) => (
                  <Reveal key={sol.id} variant={revealVariant} delayMs={idx * 60}>
                    <div className="card-dynamic bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                      <div className="lg:col-span-5 space-y-1.5">
                        <div className="text-xs font-mono-tabular text-slate-500">
                          {String(idx + 1).padStart(2, '0')}. {sol.sector}
                        </div>
                        <h3 className="text-lg font-bold text-slate-950">{sol.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{sol.summary}</p>
                      </div>
                      <div className="lg:col-span-4 space-y-1.5">
                        {sol.stack.map((tech) => (
                          <div key={tech} className="flex items-center gap-2 text-xs text-slate-700">
                            <Layers className="w-3.5 h-3.5 brand-text shrink-0" />
                            <span>{tech}</span>
                          </div>
                        ))}
                      </div>
                      <div className="lg:col-span-3 lg:text-right space-y-2">
                        <div className="text-sm font-bold text-slate-950">{sol.outcome}</div>
                        <button
                          type="button"
                          onClick={() => onOpenQuote(sol.title)}
                          className="btn-dynamic px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer"
                        >
                          Request Stack Brief
                        </button>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}

            <BusinessCategoriesSection
              categories={businessCategories}
              onOpenQuote={onOpenQuote}
              onNavigatePage={onNavigatePage}
            />
          </div>
        </section>
      )}

      {/* ============================================================
          PROCESS / METHODOLOGY PAGE VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'process' && (
        <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Clickable Phase Selector */}
              <div className="lg:col-span-5 space-y-3">
                {DELIVERY_PHASES.map((phase, idx) => {
                  const active = activePhaseIdx === idx;
                  return (
                    <button
                      key={phase.step}
                      type="button"
                      onClick={() => setActivePhaseIdx(idx)}
                      className={`w-full text-left p-5 rounded-xl border transition-all duration-200 cursor-pointer ${
                        active
                          ? 'bg-slate-950 text-white border-slate-950 shadow-lg'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono-tabular mb-1">
                        <span className={active ? 'text-blue-400' : 'brand-text'}>Phase {phase.step}</span>
                        <span className={active ? 'text-slate-400' : 'text-slate-500'}>{phase.cadence}</span>
                      </div>
                      <div className="text-base font-bold">{phase.title}</div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Animated Active Phase Deliverables Panel */}
              <div
                key={DELIVERY_PHASES[activePhaseIdx].step}
                className="animate-workshop-hero lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <div className="text-xs font-mono-tabular brand-text font-semibold">
                      Phase {DELIVERY_PHASES[activePhaseIdx].step} · {DELIVERY_PHASES[activePhaseIdx].cadence}
                    </div>
                    <h2 className="text-2xl font-bold text-slate-950 mt-1">
                      {DELIVERY_PHASES[activePhaseIdx].title}
                    </h2>
                  </div>
                  <div className="text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                    Gate: {DELIVERY_PHASES[activePhaseIdx].gate}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Verified Deliverables
                  </div>
                  {DELIVERY_PHASES[activePhaseIdx].deliverables.map((d) => (
                    <div key={d} className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FAFBFD] border border-slate-200/80">
                      <CheckCircle2 className="w-4 h-4 brand-text shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-800">{d}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">
                    100% client source repository & infrastructure ownership guaranteed.
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenQuote(`Discovery — ${DELIVERY_PHASES[activePhaseIdx].title}`)}
                    className="btn-dynamic px-5 py-2.5 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                  >
                    Start Phase {DELIVERY_PHASES[activePhaseIdx].step}
                  </button>
                </div>
              </div>
            </div>

            {currentPage.styleKey === 'process-audit-gates' && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Phase</th>
                      <th className="px-6 py-4 font-semibold">Timeline</th>
                      <th className="px-6 py-4 font-semibold">Executive Audit Gate</th>
                      <th className="px-6 py-4 font-semibold">Primary Deliverable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {DELIVERY_PHASES.map((p) => (
                      <tr key={p.step} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-950">Phase {p.step}</td>
                        <td className="px-6 py-4 font-mono-tabular text-slate-600">{p.cadence}</td>
                        <td className="px-6 py-4 font-semibold brand-text">{p.gate}</td>
                        <td className="px-6 py-4 text-slate-700">{p.deliverables[0]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ============================================================
          RESOURCES & PLAYBOOKS PAGE VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'resources' && (
        <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {RESOURCE_PLAYBOOKS.map((pb, idx) => (
                <Reveal key={pb.id} variant={revealVariant} delayMs={idx * 65}>
                  <div className="card-dynamic bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 h-full">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold brand-text">{pb.category}</span>
                        <span>{pb.readTime}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-950">{pb.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{pb.summary}</p>
                    </div>
                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setSelectedPlaybook(pb)}
                        className="btn-dynamic flex-1 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Read Outline</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenQuote(`Playbook Request: ${pb.title}`)}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        PDF Kit
                      </button>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* Interactive Readiness Self-Assessment Scorecard */}
            <div className="bg-white border border-slate-200 rounded-2xl p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-xl font-bold text-slate-950">Interactive Readiness Scorecard</h2>
                <p className="text-xs text-slate-600">
                  Toggle your current engineering & governance controls to compute your operational readiness baseline.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {[
                    { key: 'iac', label: 'Infrastructure managed via Terraform IaC' },
                    { key: 'iam', label: 'Least-privilege MFA & IAM boundaries' },
                    { key: 'finops', label: 'Weekly cloud cluster right-sizing' },
                    { key: 'soc2', label: 'Continuous SOC2 evidence automation' },
                    { key: 'llm', label: 'Schema validation on AI workflows' },
                    { key: 'dr', label: 'Tested <15m disaster recovery failover' }
                  ].map((item) => {
                    const checked = Boolean(readinessChecks[item.key]);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          setReadinessChecks((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                        }
                        className={`text-left p-3 rounded-xl border text-xs flex items-center gap-2.5 cursor-pointer transition-colors ${
                          checked
                            ? 'bg-blue-50/70 border-blue-300 text-slate-950 font-medium'
                            : 'bg-[#FAFBFD] border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            checked ? 'brand-bg text-white' : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 bg-slate-950 text-white rounded-2xl p-7 space-y-5">
                <div className="text-xs text-slate-400">Computed Governance Score</div>
                <div className="text-5xl font-bold tabular-nums">
                  {readinessScore}%
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {readinessScore >= 80
                    ? 'Strong enterprise foundation. Ready for automated scaling and external audit optimization.'
                    : 'Opportunities detected in infrastructure cost governance or continuous audit automation.'}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenQuote(`Readiness Scorecard Follow-up (${readinessScore}%)`)}
                  className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                >
                  Request Remediation Roadmap
                </button>
              </div>
            </div>
          </div>

          {/* Playbook Reader Modal */}
          {selectedPlaybook && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
              <div className="animate-workshop-scale w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
                <div className="px-6 py-4 bg-slate-950 text-white flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-blue-400 font-semibold">{selectedPlaybook.category}</div>
                    <h3 className="text-sm font-bold">{selectedPlaybook.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPlaybook(null)}
                    className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">{selectedPlaybook.summary}</p>
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-900">Key Playbook Chapters</div>
                    {selectedPlaybook.chapters.map((ch) => (
                      <div key={ch} className="p-3 rounded-lg bg-[#FAFBFD] border border-slate-200 text-xs text-slate-700">
                        {ch}
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const t = selectedPlaybook.title;
                      setSelectedPlaybook(null);
                      onOpenQuote(`Download Playbook: ${t}`);
                    }}
                    className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                  >
                    Send Full PDF to My Work Email
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ============================================================
          SECURITY & TRUST CENTER VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'security' && (
        <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-wrap gap-2">
              {SECURITY_FRAMEWORKS.map((fw) => (
                <button
                  key={fw.id}
                  type="button"
                  onClick={() => setActiveFrameworkId(fw.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    activeFrameworkId === fw.id
                      ? 'bg-slate-950 text-white border-slate-950'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {fw.name}
                </button>
              ))}
            </div>

            <div
              key={activeFramework.id}
              className="animate-workshop-hero bg-white border border-slate-200 rounded-2xl p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold brand-text">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{activeFramework.status}</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-950">{activeFramework.name} Controls</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{activeFramework.summary}</p>
                <button
                  type="button"
                  onClick={() => onOpenQuote(`Security Packet Request (${activeFramework.name})`)}
                  className="btn-dynamic px-5 py-2.5 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                >
                  Request {activeFramework.name} Evidence Packet
                </button>
              </div>
              <div className="lg:col-span-7 space-y-3">
                {activeFramework.controls.map((ctrl) => (
                  <div key={ctrl} className="p-4 rounded-xl bg-[#FAFBFD] border border-slate-200 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 brand-text shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-800 leading-relaxed">{ctrl}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { val: '99.99%', label: 'Production Uptime SLA' },
                { val: '< 15 min', label: 'Critical Security Escalation' },
                { val: 'AES-256', label: 'Encryption at Rest & TLS 1.3' },
                { val: '4 Regions', label: 'US · EU · UK · APAC Residency' }
              ].map((stat, idx) => (
                <Reveal key={stat.label} variant={revealVariant} delayMs={idx * 60}>
                  <div className="card-dynamic bg-slate-950 text-white rounded-xl p-6">
                    <div className="text-2xl font-bold font-mono-tabular">
                      <AnimatedCounter value={stat.val} />
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          PARTNER & RESELLER PROGRAM VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'partners' && (
        <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-slate-950">Partner Tracks & Revenue Margin</h2>
                <p className="text-xs text-slate-600">
                  Built for management consultancies, independent agencies, and SaaS integrators scaling enterprise delivery.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    tier: 'Referral Advisor',
                    margin: '15% Rev Share',
                    desc: 'Warm introductions with full lifecycle tracking and zero delivery overhead.'
                  },
                  {
                    tier: 'Agency Reseller',
                    margin: '25% Partner Margin',
                    desc: 'White-label Workshop iT engineering pods embedded directly under your client brand.'
                  },
                  {
                    tier: 'OEM Technology',
                    margin: 'Custom Volume SLA',
                    desc: 'Multi-tenant platform licensing, dedicated architects, and co-branded roadmaps.'
                  }
                ].map((t, idx) => (
                  <Reveal key={t.tier} variant={revealVariant} delayMs={idx * 65}>
                    <div className="card-dynamic bg-white border border-slate-200 rounded-xl p-5 space-y-3 h-full">
                      <Handshake className="w-5 h-5 brand-text" />
                      <h3 className="text-base font-bold text-slate-950">{t.tier}</h3>
                      <div className="text-xs font-mono-tabular font-semibold brand-text">{t.margin}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{t.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-7">
              <h3 className="text-lg font-bold text-slate-950 mb-1">Apply for Partner Access</h3>
              <p className="text-xs text-slate-500 mb-5">Our channel director responds within 24 hours.</p>
              {partnerSent ? (
                <div className="py-10 text-center space-y-2 animate-workshop-scale">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-slate-950">Partner Application Received</h4>
                  <p className="text-xs text-slate-600">We will send the Partner Portal & margin brief shortly.</p>
                </div>
              ) : (
                <form onSubmit={handlePartnerSubmit} className="space-y-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Agency / Company Name"
                    value={partnerForm.company}
                    onChange={(e) => setPartnerForm({ ...partnerForm, company: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      value={partnerForm.name}
                      onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Work Email"
                      value={partnerForm.email}
                      onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <select
                    value={partnerForm.tier}
                    onChange={(e) => setPartnerForm({ ...partnerForm, tier: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option>Referral Advisor</option>
                    <option>Agency Reseller</option>
                    <option>OEM Technology</option>
                  </select>
                  <textarea
                    rows={3}
                    placeholder="Describe your typical client engagements or deployment goals..."
                    value={partnerForm.notes}
                    onChange={(e) => setPartnerForm({ ...partnerForm, notes: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={partnerBusy}
                    className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {partnerBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Submit Partner Application</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          TESTIMONIALS / CLIENT PROOF VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'testimonials' && (
        <>
          <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((t, idx) => (
                  <Reveal key={t.id} variant={revealVariant} delayMs={idx * 65}>
                    <div className="card-dynamic bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between space-y-6 h-full">
                      <div className="space-y-4">
                        <Quote className="w-5 h-5 brand-text" />
                        <p className="text-sm text-slate-700 leading-relaxed">“{t.content}”</p>
                      </div>
                      <div className="pt-4 border-t border-slate-100">
                        <div className="text-sm font-bold text-slate-950">{t.name}</div>
                        <div className="text-xs text-slate-500">
                          {t.role ? `${t.role} · ` : ''}{t.company}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
          <ProjectsSection onOpenQuote={() => onOpenQuote()} projects={projects} />
        </>
      )}

      {/* ============================================================
          ROI & TCO CALCULATOR VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'roi' && (() => {
        const laborSavings = Math.round(roiHoursWk * 50 * 0.72 * 85);
        const cloudSavings = Math.round(roiCloudMonthly * 12 * 0.36);
        const totalSavings = laborSavings + cloudSavings + roiStaff * 320;
        const paybackWeeks = Math.max(4, Math.min(14, Math.round(18 - totalSavings / 55000)));
        return (
          <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-950">Configure Operational Baseline</h2>
                  <Sliders className="w-5 h-5 brand-text" />
                </div>

                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-700">Organization Headcount</span>
                      <span className="font-mono-tabular font-bold text-slate-950">{roiStaff} employees</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={1000}
                      step={5}
                      value={roiStaff}
                      onChange={(e) => setRoiStaff(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-700">Manual Reconciliation / Ops Hours per Week</span>
                      <span className="font-mono-tabular font-bold text-slate-950">{roiHoursWk} hrs/wk</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={500}
                      step={10}
                      value={roiHoursWk}
                      onChange={(e) => setRoiHoursWk(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-700">Monthly Cloud Infrastructure Spend</span>
                      <span className="font-mono-tabular font-bold text-slate-950">${roiCloudMonthly.toLocaleString()}/mo</span>
                    </div>
                    <input
                      type="range"
                      min={2000}
                      max={150000}
                      step={1000}
                      value={roiCloudMonthly}
                      onChange={(e) => setRoiCloudMonthly(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 bg-slate-950 text-white rounded-2xl p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-1">
                  <div className="text-xs text-blue-400 font-semibold">Projected Annual Value</div>
                  <div className="text-4xl sm:text-5xl font-bold font-mono-tabular">
                    ${totalSavings.toLocaleString()}
                  </div>
                  <p className="text-xs text-slate-400">Combined engineering, FinOps, and labor automation impact</p>
                </div>

                <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-800">
                  <div>
                    <div className="text-[11px] text-slate-400">Workflow Savings</div>
                    <div className="text-lg font-bold font-mono-tabular">${laborSavings.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Cloud FinOps Lift</div>
                    <div className="text-lg font-bold font-mono-tabular text-blue-400">${cloudSavings.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Payback Horizon</div>
                    <div className="text-lg font-bold font-mono-tabular text-emerald-400">{paybackWeeks} Weeks</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenQuote(`ROI Model (${roiStaff} staff, $${roiCloudMonthly}/mo cloud · Est $${totalSavings.toLocaleString()}/yr savings)`)
                  }
                  className="btn-dynamic w-full py-3 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                >
                  Request Board-Ready Audit & Validation
                </button>
              </div>
            </div>
          </section>
        );
      })()}

      {/* ============================================================
          ENTERPRISE INTEGRATIONS VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'integrations' && (
        <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-slate-950">Supported Enterprise Connectors</h2>
              <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
                {['All', 'Finance & ERP', 'Cloud & Infra', 'CRM & RevOps', 'Security & IAM', 'AI & Automation'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setIntegrationCat(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      integrationCat === cat ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {INTEGRATION_CONNECTORS.filter((c) => integrationCat === 'All' || c.category === integrationCat).map((conn, idx) => (
                <Reveal key={conn.name} variant={revealVariant} delayMs={idx * 45}>
                  <div className="card-dynamic bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4 h-full">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-semibold brand-text">{conn.category}</span>
                        <Plug className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                      <h3 className="text-base font-bold text-slate-950">{conn.name}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{conn.summary}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-mono-tabular text-slate-500">{conn.latency}</span>
                      <button
                        type="button"
                        onClick={() => onOpenQuote(`Integration Scope: ${conn.name}`)}
                        className="font-semibold brand-text hover:underline cursor-pointer"
                      >
                        Scope Sync
                      </button>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          WORKSHOPS & EXECUTIVE CLINICS VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'workshops' && (
        <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {UPCOMING_WORKSHOPS.map((ws, idx) => {
                const isBooked = registeredWs === ws.id;
                return (
                  <Reveal key={ws.id} variant={revealVariant} delayMs={idx * 65}>
                    <div className="card-dynamic bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 h-full">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Calendar className="w-3.5 h-3.5 brand-text" />
                          <span className="font-mono-tabular">{ws.date}</span>
                        </div>
                        <div className="text-xs font-semibold brand-text">{ws.track}</div>
                        <h3 className="text-lg font-bold text-slate-950">{ws.title}</h3>
                        <p className="text-xs text-slate-600">{ws.host}</p>
                      </div>
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-mono-tabular text-slate-500">{ws.seatsLeft} seats open</span>
                        <button
                          type="button"
                          onClick={() => {
                            setRegisteredWs(ws.id);
                            onOpenQuote(`Workshop Seat: ${ws.title}`);
                          }}
                          className={`btn-dynamic px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                            isBooked ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-white'
                          }`}
                        >
                          {isBooked ? 'Seat Reserved' : 'Reserve Seat'}
                        </button>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          CLIENT SUPPORT & SLA DESK VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'support' && (
        <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl font-bold text-slate-950">Guaranteed SLA Response Tiers</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { sev: 'P1 · Critical Production', sla: '< 15 Minutes (24/7)', desc: 'Complete outage, data security event, or payment pipeline halt.' },
                  { sev: 'P2 · High Impact', sla: '< 2 Hours', desc: 'Degraded throughput, API rate errors, or staging release blocker.' },
                  { sev: 'P3 · Standard Advisory', sla: '< 4 Business Hours', desc: 'Schema adjustments, dashboard updates, or new workflow scopes.' },
                  { sev: 'P4 · Planned Roadmap', sla: 'Next Sprint Cycle', desc: 'Quarterly cloud right-sizing and new feature enhancements.' }
                ].map((tier) => (
                  <div key={tier.sev} className="card-dynamic bg-white border border-slate-200 rounded-xl p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-950">{tier.sev}</span>
                      <LifeBuoy className="w-4 h-4 brand-text" />
                    </div>
                    <div className="text-sm font-mono-tabular font-bold brand-text">{tier.sla}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{tier.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-7">
              <h3 className="text-lg font-bold text-slate-950 mb-1">Open Support Ticket</h3>
              <p className="text-xs text-slate-500 mb-5">Routed directly to the on-call Workshop iT engineering desk.</p>
              {ticketSent ? (
                <div className="py-10 text-center space-y-2 animate-workshop-scale">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-bold text-slate-950">Support Ticket Logged</h4>
                  <p className="text-xs text-slate-600">Our on-call principal engineer has received your escalation.</p>
                </div>
              ) : (
                <form onSubmit={handleSupportSubmit} className="space-y-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={ticketForm.name}
                    onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Corporate Email"
                    value={ticketForm.email}
                    onChange={(e) => setTicketForm({ ...ticketForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                  <select
                    value={ticketForm.severity}
                    onChange={(e) => setTicketForm({ ...ticketForm, severity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option>P1 · Critical (&lt;15m SLA)</option>
                    <option>P2 · High (&lt;2h SLA)</option>
                    <option>P3 · Standard (&lt;4h SLA)</option>
                  </select>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe affected environment, integration, or request..."
                    value={ticketForm.details}
                    onChange={(e) => setTicketForm({ ...ticketForm, details: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={ticketBusy}
                    className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {ticketBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Submit Support Request</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          LEGAL, MSA & PRIVACY HUB VARIANTS (01 - 02)
      ============================================================ */}
      {category === 'legal' && (() => {
        const activeDoc = LEGAL_DOCUMENTS.find((d) => d.id === activeLegalId) || LEGAL_DOCUMENTS[0];
        return (
          <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="flex flex-wrap gap-2">
                {LEGAL_DOCUMENTS.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setActiveLegalId(doc.id)}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      activeLegalId === doc.id
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {doc.title}
                  </button>
                ))}
              </div>

              <div
                key={activeDoc.id}
                className="animate-workshop-hero bg-white border border-slate-200 rounded-2xl p-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold brand-text">
                      <Scale className="w-4 h-4" />
                      <span>{activeDoc.updated}</span>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-950">{activeDoc.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenQuote(`Legal Packet Request: ${activeDoc.title}`)}
                    className="btn-dynamic px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer"
                  >
                    Request Signed Copy
                  </button>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{activeDoc.summary}</p>
                <div className="space-y-3">
                  {activeDoc.clauses.map((clause) => (
                    <div key={clause} className="p-4 rounded-xl bg-[#FAFBFD] border border-slate-200 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 brand-text shrink-0 mt-0.5" />
                      <span className="text-xs text-slate-800 leading-relaxed">{clause}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* ============================================================
          PRICING PAGE VARIANTS (01 - 04)
      ============================================================ */}
      {category === 'pricing' && (
        <>
          {currentPage.styleKey === 'tiers-toggle' && (
            <>
              <PricingSection onSelectPlan={(p) => onOpenQuote(p)} packages={pricing} />
              <BusinessCategoriesSection
                categories={businessCategories}
                onOpenQuote={onOpenQuote}
                onNavigatePage={onNavigatePage}
              />
            </>
          )}

          {currentPage.styleKey === 'comparison-table' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <Reveal variant={revealVariant}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 font-bold text-slate-950">Retainer Specification</th>
                        {pricing.map((p) => (
                          <th key={p.id} className="px-6 py-4 font-bold text-slate-950">
                            {p.name} · <span className="font-mono-tabular brand-text">${p.annualPrice}/mo</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        ['Dedicated Engineering Pod', 'Shared', '1 Full-Stack Pod', 'Multi-Region Pod'],
                        ['Monthly Financial Modeling', 'Monthly Audit', 'Bi-Weekly', 'Executive CFO Embedded'],
                        ['Security & SOC2 Readiness', 'Baseline Scan', 'Continuous', 'Full Audit Defense'],
                        ['Incident Response SLA', '1 Business Day', '< 2 Hours', '< 15 Minutes (24/7)']
                      ].map(([label, ...vals]) => (
                        <tr key={label} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-6 py-4 font-semibold text-slate-900">{label}</td>
                          {vals.map((v, i) => (
                            <td key={i} className="px-6 py-4 text-slate-600 font-mono-tabular">{v}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Reveal>
            </section>
          )}

          {currentPage.styleKey === 'cost-calculator' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <Reveal variant={revealVariant}>
                <div className="card-dynamic max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
                  <h2 className="text-xl font-bold text-slate-950">Interactive Engagement Estimator</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Practice Focus</label>
                      <select
                        value={calcPractice}
                        onChange={(e) => setCalcPractice(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Dedicated Pods ({calcPods})</label>
                      <input
                        type="range"
                        min={1}
                        max={4}
                        value={calcPods}
                        onChange={(e) => setCalcPods(Number(e.target.value))}
                        className="w-full mt-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Term Length</label>
                      <select
                        value={calcMonths}
                        onChange={(e) => setCalcMonths(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-xs bg-white"
                      >
                        <option value={3}>3 Months</option>
                        <option value={6}>6 Months (Discounted)</option>
                        <option value={12}>12 Months (Annual)</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-6 rounded-xl bg-slate-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-slate-400">Estimated Monthly Retainer · {calcPractice}</div>
                      <div className="text-3xl font-bold tabular-nums mt-1">
                        $<AnimatedCounter value={String(estimatedMonthly)} />{' '}
                        <span className="text-sm font-normal text-slate-400">/ month</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenQuote(`${calcPractice} (${calcPods} Pod, ${calcMonths}mo @ $${estimatedMonthly}/mo)`)}
                      className="btn-dynamic px-5 py-2.5 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Lock In Estimate
                    </button>
                  </div>
                </div>
              </Reveal>
            </section>
          )}

          {currentPage.styleKey === 'tiers-with-faq' && (
            <>
              <PricingSection onSelectPlan={(p) => onOpenQuote(p)} packages={pricing} />
              <FAQSection faqs={faqs} />
            </>
          )}

          {currentPage.styleKey === 'sprint-vs-retainer' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-950">Commercial Engagement Models</h2>
                    <p className="text-xs text-slate-600 mt-1">Toggle between fixed milestone sprints and continuous engineering retainers.</p>
                  </div>
                  <div className="inline-flex p-1 bg-white border border-slate-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setCommercialModel('sprint')}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        commercialModel === 'sprint' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      6-Week Milestone Sprints
                    </button>
                    <button
                      type="button"
                      onClick={() => setCommercialModel('retainer')}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        commercialModel === 'retainer' ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Continuous Retainers
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {[
                    {
                      id: 'sprint' as const,
                      title: 'Fixed-Outcome 6-Week Milestone Sprint',
                      price: '$14,500 Fixed Scope',
                      idealFor: 'MVP SaaS builds, ERP API integrations, FinOps migrations, or standalone AI extraction pipelines.',
                      points: [
                        'Signed architectural spec & ROI metrics before sprint kickoff',
                        'Weekly staging builds with automated regression benchmarks',
                        '100% repository & Terraform IP handover on final milestone',
                        'Zero open-ended hourly billing overruns'
                      ]
                    },
                    {
                      id: 'retainer' as const,
                      title: 'Continuous Principal Engineering & CFO Retainer',
                      price: 'From $2,400 / month',
                      idealFor: 'Scaling platforms needing embedded engineering pods, quarterly cost optimization, and 24/7 SLA.',
                      points: [
                        'Dedicated principal architect + full-stack pod continuity',
                        'Priority <15m incident response & SOC2 evidence upkeep',
                        'Monthly executive margin, unit-economics & cloud spend reviews',
                        'Flexible 30-day cancellation with zero lock-in penalties'
                      ]
                    }
                  ].map((model) => {
                    const highlighted = commercialModel === model.id;
                    return (
                      <div
                        key={model.id}
                        className={`card-dynamic rounded-2xl p-8 border transition-all space-y-5 ${
                          highlighted
                            ? 'bg-slate-950 text-white border-slate-950 shadow-xl'
                            : 'bg-white text-slate-900 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-xl font-bold">{model.title}</h3>
                          <span className={`font-mono-tabular text-sm font-bold ${highlighted ? 'text-blue-300' : 'brand-text'}`}>
                            {model.price}
                          </span>
                        </div>
                        <p className={`text-xs leading-relaxed ${highlighted ? 'text-slate-300' : 'text-slate-600'}`}>
                          {model.idealFor}
                        </p>
                        <div className="space-y-2.5 pt-2">
                          {model.points.map((pt) => (
                            <div key={pt} className="flex items-start gap-2 text-xs">
                              <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${highlighted ? 'text-blue-400' : 'brand-text'}`} />
                              <span>{pt}</span>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenQuote(`${model.title} (${model.price})`)}
                          className={`btn-dynamic px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            highlighted ? 'brand-bg text-white' : 'bg-slate-950 text-white'
                          }`}
                        >
                          Select {model.id === 'sprint' ? '6-Week Sprint' : 'Monthly Retainer'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {currentPage.styleKey === 'enterprise-volume' && (() => {
            const volumeDiscount = enterpriseEntities >= 8 ? 22 : enterpriseEntities >= 5 ? 16 : 10;
            const monthlyTotal = Math.round(enterpriseEntities * 4200 * (1 - volumeDiscount / 100));
            return (
              <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
                    <div className="space-y-1">
                      <h2 className="text-xl font-bold text-slate-950">Multi-Entity Enterprise Licensing & SLA</h2>
                      <p className="text-xs text-slate-600">
                        Consolidate engineering pods, FinOps telemetry, and compliance oversight across subsidiaries under one global MSA.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                        <span>Operating Entities / Subsidiaries</span>
                        <span className="font-mono-tabular brand-text">{enterpriseEntities} Entities · {volumeDiscount}% Volume Discount</span>
                      </div>
                      <input
                        type="range"
                        min={2}
                        max={12}
                        value={enterpriseEntities}
                        onChange={(e) => setEnterpriseEntities(Number(e.target.value))}
                        className="w-full"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                      {[
                        { tier: '2–4 Entities', disc: '10% Discount', sla: '< 1h Response' },
                        { tier: '5–7 Entities', disc: '16% Discount', sla: '< 30m Response' },
                        { tier: '8–12+ Entities', disc: '22% Discount', sla: '< 15m Dedicated' }
                      ].map((row) => (
                        <div key={row.tier} className="p-4 rounded-xl bg-[#FAFBFD] border border-slate-200 space-y-1">
                          <div className="text-xs font-bold text-slate-950">{row.tier}</div>
                          <div className="text-sm font-mono-tabular font-bold brand-text">{row.disc}</div>
                          <div className="text-[11px] text-slate-500">{row.sla}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-slate-950 text-white rounded-2xl p-8 space-y-5">
                    <div className="text-xs text-slate-400">Consolidated Enterprise Quote</div>
                    <div className="text-3xl font-bold tabular-nums">
                      $<AnimatedCounter value={String(monthlyTotal)} />
                      <span className="text-sm font-normal text-slate-400"> / month</span>
                    </div>
                    <div className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                      <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Dedicated Account & Security Principal</div>
                      <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Custom Regional VPC & GDPR/SOC2 Residency</div>
                      <div className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Annual PO / Net-30 Wire Procurement Support</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenQuote(`Enterprise MSA (${enterpriseEntities} Entities @ $${monthlyTotal}/mo)`)}
                      className="btn-dynamic w-full py-3 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                    >
                      Request Enterprise Proposal
                    </button>
                  </div>
                </div>
              </section>
            );
          })()}
        </>
      )}

      {/* ============================================================
          PROJECTS / CASE STUDIES VARIANTS (01 - 03)
      ============================================================ */}
      {category === 'projects' && (
        <>
          {currentPage.styleKey === 'cases-grid' && (
            <ProjectsSection onOpenQuote={() => onOpenQuote()} projects={projects} />
          )}

          {currentPage.styleKey === 'cases-wide' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
                {projects.map((p, idx) => (
                  <Reveal key={p.id} variant={revealVariant} delayMs={Math.min(idx * 65, 240)}>
                    <div className="card-dynamic bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                      <img
                        src={p.image}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="lg:col-span-3 w-full h-40 object-cover rounded-lg"
                      />
                      <div className="lg:col-span-6 space-y-2">
                        <div className="text-xs text-slate-500">{p.category} · {p.location} · {p.year}</div>
                        <h3 className="text-lg font-bold text-slate-950">{p.title}</h3>
                        <p className="text-sm text-slate-600">{p.description}</p>
                      </div>
                      <div className="lg:col-span-3 lg:text-right space-y-2">
                        {p.stats && (
                          <div>
                            <div className="text-2xl font-bold brand-text">
                              <AnimatedCounter value={p.stats.value} />
                            </div>
                            <div className="text-xs text-slate-500">{p.stats.label}</div>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenQuote(p.title)}
                          className="btn-dynamic px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer"
                        >
                          Request Case Brief
                        </button>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {currentPage.styleKey === 'cases-with-testimonials' && (
            <>
              <ProjectsSection onOpenQuote={() => onOpenQuote()} projects={projects} />
              <TestimonialsSection testimonials={testimonials} />
            </>
          )}

          {currentPage.styleKey === 'cases-roi-ledger' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <Reveal variant={revealVariant}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-slate-200 rounded-2xl overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Engagement Mandate</th>
                        <th className="px-6 py-4 font-semibold">Client</th>
                        <th className="px-6 py-4 font-semibold">Region</th>
                        <th className="px-6 py-4 font-semibold">Audited Impact</th>
                        <th className="px-6 py-4 font-semibold text-right">Dossier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {projects.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-6 py-4">
                            <div className="font-bold text-slate-950">{p.title}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{p.category} · {p.year}</div>
                          </td>
                          <td className="px-6 py-4 text-slate-700 font-medium">{p.client}</td>
                          <td className="px-6 py-4 text-slate-600">{p.location}</td>
                          <td className="px-6 py-4">
                            {p.stats ? (
                              <span className="font-mono-tabular font-bold brand-text">
                                {p.stats.value} <span className="text-slate-500 font-normal">· {p.stats.label}</span>
                              </span>
                            ) : (
                              <span className="text-slate-500">Verified Delivery</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => onOpenQuote(`Case Dossier: ${p.title}`)}
                              className="font-semibold brand-text hover:underline cursor-pointer"
                            >
                              Request Brief
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Reveal>
            </section>
          )}

          {currentPage.styleKey === 'cases-regions' && (() => {
            const matchRegion = (loc: string) => {
              const l = loc.toLowerCase();
              if (projectRegion === 'All') return true;
              if (projectRegion === 'North America') return l.includes('new york') || l.includes('us') || l.includes('san francisco') || l.includes('toronto');
              if (projectRegion === 'Europe') return l.includes('london') || l.includes('berlin') || l.includes('uk') || l.includes('zurich') || l.includes('europe');
              return l.includes('singapore') || l.includes('apac') || l.includes('tokyo') || l.includes('sydney');
            };
            const regionProjects = projects.filter((p) => matchRegion(p.location));
            const shown = regionProjects.length > 0 ? regionProjects : projects;
            return (
              <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-950">Deployments by Operating Region</h2>
                      <p className="text-xs text-slate-600 mt-1">Filter client case studies across Americas, Europe, and APAC hubs.</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
                      {(['All', 'North America', 'Europe', 'APAC'] as const).map((reg) => (
                        <button
                          key={reg}
                          type="button"
                          onClick={() => setProjectRegion(reg)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            projectRegion === reg ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {reg}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {shown.map((p, idx) => (
                      <Reveal key={p.id} variant={revealVariant} delayMs={idx * 65}>
                        <div className="card-dynamic h-full bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
                          <div>
                            <img
                              src={p.image}
                              alt={p.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-44 object-cover"
                            />
                            <div className="p-6 space-y-2.5">
                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span className="font-semibold brand-text">{p.location}</span>
                                <span className="font-mono-tabular">{p.year}</span>
                              </div>
                              <h3 className="text-base font-bold text-slate-950">{p.title}</h3>
                              <p className="text-xs text-slate-600 leading-relaxed">{p.description}</p>
                            </div>
                          </div>
                          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                            {p.stats ? (
                              <span className="text-xs font-bold text-slate-950 font-mono-tabular">
                                {p.stats.value} · <span className="text-slate-500 font-normal">{p.stats.label}</span>
                              </span>
                            ) : (
                              <span className="text-xs text-slate-500">{p.client}</span>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenQuote(p.title)}
                              className="text-xs font-semibold brand-text hover:underline cursor-pointer"
                            >
                              Request Brief
                            </button>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </section>
            );
          })()}
        </>
      )}

      {/* ============================================================
          CONTACT PAGE VARIANTS (01 - 03)
      ============================================================ */}
      {category === 'contact' && (
        <>
          {currentPage.styleKey === 'contact-split' && <ContactSection settings={settings} />}

          {currentPage.styleKey === 'contact-offices' && (
            <>
              <section className="py-16 bg-[#FAFBFD] border-b border-slate-200/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {[
                    { city: 'New York (HQ)', addr: settings.address, phone: settings.phone, email: settings.email },
                    { city: 'London EMEA', addr: '40 Bank Street, Canary Wharf, London', phone: '+44 20 7946 0192', email: 'emea@workshop-it.com' },
                    { city: 'Berlin Tech Hub', addr: 'Friedrichstraße 114A, 10117 Berlin', phone: '+49 30 901820', email: 'dach@workshop-it.com' },
                    { city: 'Singapore APAC', addr: '8 Marina View, Asia Square Tower 1', phone: '+65 6812 9040', email: 'apac@workshop-it.com' }
                  ].map((o, idx) => (
                    <Reveal key={o.city} variant={revealVariant} delayMs={idx * 60}>
                      <div className="card-dynamic h-full bg-white border border-slate-200 rounded-xl p-5 space-y-2.5 text-xs">
                        <h3 className="text-sm font-bold text-slate-950 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 brand-text" />
                          <span>{o.city}</span>
                        </h3>
                        <p className="text-slate-600">{o.addr}</p>
                        <p className="font-mono-tabular text-slate-800 flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <span>{o.phone}</span>
                        </p>
                        <p className="text-slate-600 flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <span>{o.email}</span>
                        </p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </section>
              <ContactSection settings={settings} />
            </>
          )}

          {currentPage.styleKey === 'contact-scheduler' && (
            <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
              <Reveal variant={revealVariant}>
                <div className="card-dynamic max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 bg-white border border-slate-200 rounded-2xl p-8">
                  {schedSent ? (
                    <div className="py-10 text-center space-y-2 animate-workshop-scale">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                      <h3 className="text-lg font-bold text-slate-950">Discovery Session Scheduled</h3>
                      <p className="text-xs text-slate-600">Check your inbox for principal calendar confirmation.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleSchedulerSubmit} className="space-y-4">
                      <h3 className="text-lg font-bold text-slate-950">Fast-Track Principal Booking</h3>
                      <input type="text" required placeholder="Your Full Name" value={schedName} onChange={(e) => setSchedName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
                      <input type="email" required placeholder="Work Email" value={schedEmail} onChange={(e) => setSchedEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm" />
                      <select value={schedScope} onChange={(e) => setSchedScope(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white">
                        {services.map((s) => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                      <button type="submit" disabled={schedBusy} className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
                        {schedBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>Confirm Discovery Call</span>
                      </button>
                    </form>
                  )}
                </div>
              </Reveal>
            </section>
          )}
        </>
      )}

      {/* DEDICATED INNER PAGES: TEAM, CAREERS, INSIGHTS, FAQ */}
      {category === 'team' && <TeamSection team={team} />}
      {category === 'careers' && <CareersSection careers={careers} />}
      {category === 'insights' && <BlogSection posts={blogPosts} />}
      {category === 'faq' && <FAQSection faqs={faqs} />}
    </div>
  );
};
