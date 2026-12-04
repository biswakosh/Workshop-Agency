import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ShieldCheck,
  Globe,
  Cpu,
  BookOpen,
  Sun,
  Zap,
  Battery,
  Leaf,
  Activity,
  Dna,
  DollarSign,
  Terminal,
  Utensils,
  Clock,
  Flame,
  Radio,
  Video,
  Sliders,
  Layers,
  Building,
  Truck,
  BatteryCharging,
  Gauge,
  Play,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Server,
  FileCode,
  Compass,
  Ruler
} from 'lucide-react';
import { HomepageTemplate } from '../types';
import { siteImages, brandPartners } from '../data/mockData';
import { AnimatedCounter, Reveal } from './MotionPrimitives';

interface ExtendedHeroProps {
  activeTemplate: HomepageTemplate;
  foundedYear: string;
  onOpenQuote: (serviceName?: string) => void;
  onSecondaryAction: (anchor: string, route: string) => void;
}

export const ExtendedHeroLayouts: React.FC<ExtendedHeroProps> = ({
  activeTemplate,
  foundedYear,
  onOpenQuote,
  onSecondaryAction
}) => {
  const variant = activeTemplate.layoutVariant;
  const heroImg = activeTemplate.heroImage || siteImages.heroConsulting;
  const metrics = activeTemplate.metrics?.length
    ? activeTemplate.metrics
    : [
        { value: '450+', label: 'Engagements' },
        { value: '98%', label: 'Retention' },
        { value: '35+', label: 'Principals' },
        { value: '24', label: 'Citations' }
      ];
  const highlights = activeTemplate.highlights?.length
    ? activeTemplate.highlights
    : ['Production Systems', 'Financial Strategy', '24/7 Managed SLA'];

  // Per-variant interactive states
  const [saasTab, setSaasTab] = useState(0);
  const [secControls, setSecControls] = useState<Record<number, boolean>>({ 0: true, 1: true, 2: false, 3: false });
  const [cloudSpend, setCloudSpend] = useState(85000);
  const [cloudClusters, setCloudClusters] = useState(6);
  const [legalJurisdiction, setLegalJurisdiction] = useState(0);
  const [taxEntities, setTaxEntities] = useState(4);
  const [peStage, setPeStage] = useState(0);
  const [brandTokenIdx, setBrandTokenIdx] = useState(0);
  const [commerceStage, setCommerceStage] = useState(0);
  const [funnelStage, setFunnelStage] = useState(0);
  const [supplyRegion, setSupplyRegion] = useState(0);
  const [propAssets, setPropAssets] = useState(42);
  const [talentTrack, setTalentTrack] = useState(0);
  const [academyIdx, setAcademyIdx] = useState(0);

  // Demos 21–28 interactive states
  const [energyKw, setEnergyKw] = useState(650);
  const [batteryHours, setBatteryHours] = useState(4);
  const [gridMode, setGridMode] = useState<'self' | 'bess' | 'island'>('self');

  const [pharmaArea, setPharmaArea] = useState(0);
  const [selectedCandidateIdx, setSelectedCandidateIdx] = useState(0);

  const [fxAmount, setFxAmount] = useState(50000);
  const [fxCurrency, setFxCurrency] = useState<'EUR' | 'GBP' | 'JPY' | 'SGD' | 'AED'>('EUR');
  const [fintechTab, setFintechTab] = useState<'converter' | 'sandbox'>('converter');
  const [apiEndpoint, setApiEndpoint] = useState<'payout' | 'rates' | 'accounts'>('payout');
  const [apiExecuting, setApiExecuting] = useState(false);
  const [apiSuccessTime, setApiSuccessTime] = useState<string | null>(null);

  const [kdsTickets, setKdsTickets] = useState([
    { id: 'T-101', table: 'Order #481', channel: 'UberEats', item: 'Truffle Smash Burger x2 + Parm Fries', status: 'prep', timer: '2:15' },
    { id: 'T-102', table: 'Kiosk #3', channel: 'In-Store', item: 'Artisan Woodfired Margherita + Burrata', status: 'assembly', timer: '1:05' },
    { id: 'T-103', table: 'Order #484', channel: 'DoorDash', item: 'Poke Salmon Bowl + Miso Soup', status: 'ready', timer: '0:20' }
  ]);
  const [cogsPortionCost, setCogsPortionCost] = useState(4.80);

  const [selectedSatIdx, setSelectedSatIdx] = useState(0);
  const [telemetryMode, setTelemetryMode] = useState<'nominal' | 'downlink' | 'safe'>('nominal');

  const [vfxSliderPos, setVfxSliderPos] = useState(54);
  const [activeVfxShot, setActiveVfxShot] = useState(0);

  const [bimFloor, setBimFloor] = useState(1);
  const [bimHotspot, setBimHotspot] = useState(0);

  const [evFleetCount, setEvFleetCount] = useState(45);
  const [evDailyMiles, setEvDailyMiles] = useState(120);

  useEffect(() => {
    setSaasTab(0);
    setLegalJurisdiction(0);
    setPeStage(0);
    setBrandTokenIdx(0);
    setCommerceStage(0);
    setFunnelStage(0);
    setSupplyRegion(0);
    setTalentTrack(0);
    setAcademyIdx(0);
    setEnergyKw(650);
    setBatteryHours(4);
    setGridMode('self');
    setPharmaArea(0);
    setSelectedCandidateIdx(0);
    setFxAmount(50000);
    setFintechTab('converter');
    setApiExecuting(false);
    setApiSuccessTime(null);
    setSelectedSatIdx(0);
    setTelemetryMode('nominal');
    setVfxSliderPos(54);
    setActiveVfxShot(0);
    setBimFloor(1);
    setBimHotspot(0);
    setEvFleetCount(45);
    setEvDailyMiles(120);
  }, [activeTemplate.id]);

  // 7. SAAS WORKSPACE (Demo 07: B2B SaaS Launch Studio)
  if (variant === 'saas-workspace') {
    const modules = [
      {
        title: 'Multi-Tenant RBAC & Organization Isolation',
        spec: 'Row-Level Isolation · SCIM Auto-Sync',
        outcome: 'Clear Enterprise Security Reviews 4x Faster',
        items: ['Per-tenant encrypted keys & audit trails', 'Granular role policies & team invitations', 'Zero-downtime tenant provisioning APIs']
      },
      {
        title: 'Usage-Based & Tiered Billing Engine',
        spec: 'Stripe Webhooks · Idempotent Ledger',
        outcome: 'Automated Proration & Revenue Recognition',
        items: ['Seat-based + metered API quota tracking', 'Automated invoice dunning & tax compliance', 'Self-serve upgrade & procurement PO portal']
      },
      {
        title: 'SAML SSO & Developer Portal APIs',
        spec: 'Okta / Entra ID · OpenAPI Spec',
        outcome: '99.95% Multi-Region Uptime Guarantee',
        items: ['SAML 2.0 & OIDC identity federation out of the box', 'Scoped personal API tokens with rate telemetry', 'Automated webhook signature verification']
      }
    ];
    const activeMod = modules[saasTab] || modules[0];
    return (
      <section className="relative bg-white brand-ambient-glow border-b border-slate-200/80 py-14 lg:py-22 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                {activeTemplate.kicker} · Est. {foundedYear}
              </p>
              <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
                {activeTemplate.headline}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">{activeTemplate.subheadline}</p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — ${activeMod.title}`)}
                  className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('projects', '/projects')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Interactive SaaS Architecture Switcher Panel */}
            <div className="lg:col-span-6 bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 animate-float-slow">
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-900 rounded-xl border border-slate-800">
                {['RBAC Tenants', 'Billing Engine', 'SSO & APIs'].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSaasTab(idx)}
                    className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      saasTab === idx ? 'brand-bg text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div key={activeMod.title} className="animate-workshop-hero space-y-4">
                <div className="text-xs font-mono-tabular text-blue-300">{activeMod.spec}</div>
                <h3 className="text-xl font-bold">{activeMod.title}</h3>
                <p className="text-xs text-emerald-300 font-semibold">{activeMod.outcome}</p>
                <div className="space-y-2.5 pt-2">
                  {activeMod.items.map((item) => (
                    <div key={item} className="flex items-start gap-2.5 text-xs text-slate-200 p-3 rounded-lg bg-slate-900 border border-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3 pt-4 border-t border-slate-800">
                {metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-lg font-bold"><AnimatedCounter value={m.value} /></div>
                    <div className="text-[11px] text-slate-400 truncate">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 8. SECURITY SHIELD (Demo 08: Cybersecurity & Zero-Trust Firm)
  if (variant === 'security-shield') {
    const controls = [
      { label: 'Zero-Trust IAM & Hardware MFA Enforcement', weeks: 2 },
      { label: 'Automated SOC2 Type II Evidence Pipelines', weeks: 3 },
      { label: 'External Red-Team Penetration Audit', weeks: 2 },
      { label: 'CI/CD SAST & Signed Container Provenance', weeks: 2 }
    ];
    const selectedCount = controls.filter((_, i) => secControls[i]).length;
    const estWeeks = controls.reduce((acc, c, i) => (secControls[i] ? acc + c.weeks : acc), 0) || 2;
    return (
      <section className="relative bg-slate-950 text-white py-16 lg:py-24 border-b border-slate-900 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-red-400">{activeTemplate.kicker}</p>
              <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold tracking-tight leading-[1.08]">
                {activeTemplate.headline}
              </h1>
              <p className="text-base text-slate-300 leading-relaxed max-w-xl">{activeTemplate.subheadline}</p>
              <div className="flex flex-wrap gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`Security Hardening (${selectedCount} Controls · ~${estWeeks} Wks)`)}
                  className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('services', '/security')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 hover:bg-slate-900 text-slate-200 text-sm font-semibold cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 animate-breathe-scale">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-red-400">Interactive Audit Scope Builder</div>
                  <div className="text-base font-bold mt-0.5">Select Security Controls to Harden</div>
                </div>
                <ShieldCheck className="w-6 h-6 text-red-400 shrink-0" />
              </div>

              <div className="space-y-2.5">
                {controls.map((ctrl, idx) => {
                  const active = Boolean(secControls[idx]);
                  return (
                    <button
                      key={ctrl.label}
                      type="button"
                      onClick={() => setSecControls((p) => ({ ...p, [idx]: !p[idx] }))}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        active
                          ? 'bg-slate-950 border-red-500/70 text-white'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className="text-xs font-medium">{ctrl.label}</span>
                      <span className="font-mono-tabular text-[11px] shrink-0">+{ctrl.weeks}w</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400">Estimated Hardening Window:</span>
                  <span className="ml-2 font-mono-tabular font-bold text-white">{estWeeks} Weeks</span>
                </div>
                <span className="font-mono-tabular text-emerald-400 font-semibold">100% ISO/SOC2 Ready</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((m) => (
              <div key={m.label}>
                <div className="text-3xl font-bold"><AnimatedCounter value={m.value} /></div>
                <div className="text-xs text-slate-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 9. FINOPS LEDGER (Demo 09: Cloud & FinOps Consultancy)
  if (variant === 'finops-ledger') {
    const monthlySaved = Math.round(cloudSpend * (0.28 + Math.min(0.14, cloudClusters * 0.012)));
    const annualSaved = monthlySaved * 12;
    return (
      <section className="relative bg-[#FAFBFD] brand-ambient-glow border-b border-slate-200/80 py-14 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold tracking-wider text-slate-500">{activeTemplate.kicker}</p>
            <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
              {activeTemplate.headline}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">{activeTemplate.subheadline}</p>

            {/* Interactive Cloud Spend Estimator inside Hero */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">Monthly Cloud Spend</span>
                    <span className="font-mono-tabular brand-text">${(cloudSpend / 1000).toFixed(0)}k / mo</span>
                  </div>
                  <input
                    type="range"
                    min={20000}
                    max={350000}
                    step={5000}
                    value={cloudSpend}
                    onChange={(e) => setCloudSpend(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">Production Clusters</span>
                    <span className="font-mono-tabular brand-text">{cloudClusters} Clusters</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={cloudClusters}
                    onChange={(e) => setCloudClusters(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Projected Annual Compute Savings</div>
                  <div className="text-2xl font-bold font-mono-tabular text-slate-950">
                    ${annualSaved.toLocaleString()}/yr
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQuote(`FinOps Audit ($${(cloudSpend / 1000).toFixed(0)}k/mo spend · Est $${annualSaved.toLocaleString()}/yr savings)`)}
                  className="btn-dynamic px-5 py-2.5 rounded-lg brand-bg text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="animate-drift-x relative h-80 lg:h-full min-h-[390px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-lg">
              <img
                src={heroImg}
                alt={activeTemplate.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-white">
                {metrics.map((m) => (
                  <div key={m.label} className="bg-slate-950/65 backdrop-blur-xs border border-white/10 rounded-xl p-3">
                    <div className="text-lg font-bold"><AnimatedCounter value={m.value} /></div>
                    <div className="text-[11px] text-slate-300">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 10. LEGAL DOSSIER (Demo 10: Corporate Law & Regulatory Advisory)
  if (variant === 'legal-dossier') {
    const jurisdictions = [
      {
        title: 'M&A Commercial & Technical Diligence',
        turnaround: '72h Initial Brief',
        clauses: ['Clean-room source IP chain verification', 'Open-source license & patent indemnity review', 'Post-merger entity consolidation schedule']
      },
      {
        title: 'Cross-Border Data Privacy & AI Act',
        turnaround: '5 Days Full DPA',
        clauses: ['EU Standard Contractual Clauses & UK/US bridges', 'Enterprise LLM zero-retention vendor addenda', 'Automated GDPR deletion & audit log policies']
      },
      {
        title: 'IP Licensing & Enterprise MSAs',
        turnaround: '48h Redline Desk',
        clauses: ['Work-Made-For-Hire full IP ownership terms', 'Mutual liability caps & SLA credit schedules', 'Multi-jurisdiction governing law alignment']
      }
    ];
    const activeLegal = jurisdictions[legalJurisdiction] || jurisdictions[0];
    return (
      <section className="relative bg-[#F8F7F4] border-b border-slate-200 py-16 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold tracking-wider text-slate-600">{activeTemplate.kicker}</p>
              <h1 className="font-serif text-[clamp(2.35rem,4.3vw,3.85rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
                {activeTemplate.headline}
              </h1>
              <p className="text-base sm:text-lg text-slate-700 leading-relaxed max-w-2xl">{activeTemplate.subheadline}</p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — ${activeLegal.title}`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('legal', '/legal')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 cursor-pointer"
                >
                  Review MSA & Privacy Standards
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs">
              <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-4">
                {['M&A Diligence', 'Privacy & AI', 'Enterprise MSA'].map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setLegalJurisdiction(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      legalJurisdiction === idx ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div key={activeLegal.title} className="animate-workshop-hero space-y-3">
                <div className="text-xs font-mono-tabular brand-text font-semibold">{activeLegal.turnaround}</div>
                <h3 className="text-lg font-bold text-slate-950">{activeLegal.title}</h3>
                <div className="space-y-2 pt-1">
                  {activeLegal.clauses.map((c) => (
                    <div key={c} className="flex items-start gap-2.5 text-xs text-slate-700 p-3 rounded-lg bg-[#FAFBFD] border border-slate-200">
                      <Check className="w-3.5 h-3.5 brand-text shrink-0 mt-0.5" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200">
            {metrics.map((m, idx) => (
              <div key={m.label} className={idx % 2 === 0 ? 'animate-wave-bob' : ''}>
                <div className="text-3xl font-bold text-slate-950"><AnimatedCounter value={m.value} /></div>
                <div className="text-xs text-slate-600 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 11. TAX TIMELINE (Demo 11: Accounting, Audit & Tax Practice)
  if (variant === 'tax-timeline') {
    const estCredit = taxEntities * 34000;
    return (
      <section className="relative bg-white brand-ambient-glow border-b border-slate-200/80 py-14 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold text-emerald-700">{activeTemplate.kicker}</p>
            <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
              {activeTemplate.headline}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">{activeTemplate.subheadline}</p>

            {/* 5-Day Close Cadence Strip */}
            <div className="grid grid-cols-5 gap-2 pt-2">
              {['Day 1 · Bank Sync', 'Day 2 · AP/AR', 'Day 3 · Accruals', 'Day 4 · Audit', 'Day 5 · Board'].map((d) => (
                <div key={d} className="p-2.5 rounded-lg bg-[#FAFBFD] border border-slate-200 text-center">
                  <div className="text-[11px] font-bold text-slate-900">{d.split(' · ')[0]}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 truncate">{d.split(' · ')[1]}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenQuote(`${activeTemplate.name} (${taxEntities} Entities · Est $${estCredit.toLocaleString()} R&D Credit)`)}
                className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{activeTemplate.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSecondaryAction('pricing', '/pricing')}
                className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
              >
                {activeTemplate.secondaryCtaText}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="relative h-64 rounded-2xl overflow-hidden border border-slate-200 shadow-md animate-float-slow">
              <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-white text-xs">
                <span className="font-semibold">Automated Multi-Entity Close</span>
                <span className="font-mono-tabular font-bold">5 Business Days SLA</span>
              </div>
            </div>

            <div className="bg-slate-950 text-white rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Subsidiaries & Tax Entities</span>
                <span className="font-mono-tabular font-bold text-emerald-400">{taxEntities} Entities</span>
              </div>
              <input
                type="range"
                min={1}
                max={15}
                value={taxEntities}
                onChange={(e) => setTaxEntities(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-xs text-slate-400">Projected Annual R&amp;D Credit Recovery</span>
                <span className="text-xl font-bold font-mono-tabular text-emerald-400">
                  ${estCredit.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 12. EQUITY PORTFOLIO (Demo 12: Venture Capital & Private Equity)
  if (variant === 'equity-portfolio') {
    const stages = [
      {
        label: 'Day 1–10 · Pre-Close Tech Diligence',
        metric: '72h Risk Score',
        detail: 'Audit target code quality, cloud infrastructure unit costs, SOC2 gaps, and technical debt liabilities prior to IC sign-off.'
      },
      {
        label: 'Day 11–60 · EBITDA Margin Expansion',
        metric: '-38% Cloud OpEx',
        detail: 'Consolidate duplicate SaaS tools, right-size AWS/GCP clusters, and automate back-office manual workflows across portfolio companies.'
      },
      {
        label: 'Day 61–100 · LP & Board Telemetry',
        metric: 'Real-Time NAV/KPI',
        detail: 'Deploy automated NetSuite/Snowflake portfolio dashboards unifying cohort retention, ARR velocity, and gross margin reporting.'
      }
    ];
    return (
      <section className="relative bg-[#0B1026] text-white py-16 lg:py-24 border-b border-indigo-950 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold text-indigo-300">{activeTemplate.kicker}</p>
              <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold tracking-tight leading-[1.08]">
                {activeTemplate.headline}
              </h1>
              <p className="text-base text-slate-300 leading-relaxed max-w-xl">{activeTemplate.subheadline}</p>

              <div className="space-y-3 pt-2">
                {stages.map((st, idx) => (
                  <button
                    key={st.label}
                    type="button"
                    onClick={() => setPeStage(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      peStage === idx
                        ? 'bg-indigo-950/90 border-indigo-400 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{st.label}</span>
                      <span className="font-mono-tabular text-indigo-300">{st.metric}</span>
                    </div>
                    {peStage === idx && (
                      <p className="animate-workshop-hero text-xs text-slate-300 mt-2 leading-relaxed">{st.detail}</p>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="animate-float-slow rounded-2xl overflow-hidden border border-indigo-900/80 h-72 shadow-2xl">
                <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {metrics.map((m) => (
                  <div key={m.label} className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="text-2xl font-bold text-white"><AnimatedCounter value={m.value} /></div>
                    <div className="text-xs text-slate-400 mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onOpenQuote(`${activeTemplate.name} — ${stages[peStage].label}`)}
                className="btn-dynamic w-full py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{activeTemplate.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 13. BRAND MARQUEE (Demo 13: Creative & Brand Identity Studio)
  if (variant === 'brand-marquee') {
    const tokens = [
      { label: 'Editorial Luxury', bg: '#111827', note: 'High-contrast serif display paired with minimal ink spacing.' },
      { label: 'Swiss Precision', bg: '#BE185D', note: 'Tight geometric grids, tabular ratios, and kinetic typographic hierarchy.' },
      { label: 'Product Motion', bg: '#0F766E', note: 'GPU-composited interactive states engineered for sub-second conversion.' }
    ];
    return (
      <section className="relative bg-white border-b border-slate-200 py-14 lg:py-22 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold brand-text">{activeTemplate.kicker}</p>
              <h1 className="text-[clamp(2.35rem,4.4vw,3.9rem)] font-bold text-slate-950 tracking-tight leading-[1.06]">
                {activeTemplate.headline}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">{activeTemplate.subheadline}</p>

              {/* Live Brand Direction Switcher */}
              <div className="flex flex-wrap gap-2">
                {tokens.map((t, idx) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setBrandTokenIdx(idx)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-all ${
                      brandTokenIdx === idx ? 'bg-slate-950 text-white border-slate-950' : 'bg-[#FAFBFD] text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500">{tokens[brandTokenIdx].note}</p>

              <div className="flex flex-wrap gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — ${tokens[brandTokenIdx].label}`)}
                  className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('projects', '/projects')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="animate-float-slow rounded-2xl overflow-hidden border border-slate-200 h-72">
                <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
              <div className="animate-float-alt rounded-2xl overflow-hidden border border-slate-200 h-72 translate-y-4">
                <img src={siteImages.aboutWorkshop} alt="Brand Studio" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          {/* Continuous GPU Marquee Partner & Discipline Ribbon (Pauses on Hover) */}
          <div className="marquee-container overflow-hidden border-y border-slate-200 py-4 bg-[#FAFBFD] rounded-xl">
            <div className="marquee-track items-center gap-10 px-4 text-xs font-semibold text-slate-700">
              {[...highlights, ...brandPartners.map((b) => b.name), ...highlights, ...brandPartners.map((b) => b.name)].map(
                (label, idx) => (
                  <span key={`${label}-${idx}`} className="whitespace-nowrap inline-flex items-center gap-4">
                    <span>{label}</span>
                    <span aria-hidden="true" className="text-slate-300">/</span>
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 14. COMMERCE SHOWCASE (Demo 14: Headless Commerce & Growth Agency)
  if (variant === 'commerce-showcase') {
    const stages = [
      { title: 'Edge Storefront (<0.6s Load)', lift: '+34% Checkout Speed', detail: 'Static edge caching + streaming hydration built for peak Black Friday traffic surges.' },
      { title: 'Composable One-Click Checkout', lift: '+22% Cart Completion', detail: 'Multi-currency wallet flows, instant address autocomplete, and zero-friction upsell hooks.' },
      { title: 'ERP & Warehouse Stock Sync', lift: '99.99% Inventory Accuracy', detail: 'Bi-directional NetSuite/SAP inventory telemetry preventing overselling across regional DCs.' }
    ];
    return (
      <section className="relative bg-[#FAFBFD] brand-ambient-glow border-b border-slate-200 py-14 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold brand-text">{activeTemplate.kicker}</p>
            <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
              {activeTemplate.headline}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">{activeTemplate.subheadline}</p>

            <div className="space-y-2.5">
              {stages.map((st, idx) => (
                <button
                  key={st.title}
                  type="button"
                  onClick={() => setCommerceStage(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                    commerceStage === idx
                      ? 'bg-slate-950 text-white border-slate-950'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{st.title}</span>
                    <span className={`font-mono-tabular ${commerceStage === idx ? 'text-amber-300' : 'brand-text'}`}>
                      {st.lift}
                    </span>
                  </div>
                  {commerceStage === idx && (
                    <p className="animate-workshop-hero text-xs text-slate-300 mt-1.5">{st.detail}</p>
                  )}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onOpenQuote(`${activeTemplate.name} — ${stages[commerceStage].title}`)}
              className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{activeTemplate.ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="animate-breathe-scale relative h-80 rounded-2xl overflow-hidden border border-slate-200 shadow-lg">
              <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 grid grid-cols-2 gap-3 text-white">
                {metrics.slice(0, 2).map((m) => (
                  <div key={m.label} className="bg-slate-950/65 backdrop-blur-xs border border-white/10 rounded-xl p-3">
                    <div className="text-xl font-bold"><AnimatedCounter value={m.value} /></div>
                    <div className="text-[11px] text-slate-300">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {metrics.slice(2, 4).map((m) => (
                <div key={m.label} className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-2xl font-bold text-slate-950"><AnimatedCounter value={m.value} /></div>
                  <div className="text-xs text-slate-500">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 15. GROWTH FUNNEL (Demo 15: B2B Demand & SEO Growth Agency)
  if (variant === 'growth-funnel') {
    const stages = [
      { step: '01. Technical SEO & Intent Hubs', metric: '+140% Organic Traffic', desc: 'Programmatic B2B landing architectures engineered for high-intent commercial search queries.' },
      { step: '02. Multi-Touch CRM Attribution', metric: '100% Pipeline Sync', desc: 'Full-funnel visibility from first ad or organic touchpoint through closed-won Salesforce/HubSpot ARR.' },
      { step: '03. Conversion Rate Optimization', metric: '-31% Blended CAC', desc: 'Interactive calculators, segmented proof pages, and fast scheduling funnels boosting demo bookings.' }
    ];
    return (
      <section className="relative bg-white brand-ambient-glow border-b border-slate-200 py-14 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold brand-text">{activeTemplate.kicker}</p>
              <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
                {activeTemplate.headline}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">{activeTemplate.subheadline}</p>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — ${stages[funnelStage].step}`)}
                  className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('projects', '/projects')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              {stages.map((st, idx) => (
                <Reveal key={st.step} variant="slide-right" delayMs={idx * 70} immediate>
                  <button
                    type="button"
                    onClick={() => setFunnelStage(idx)}
                    className={`card-dynamic w-full text-left p-5 rounded-xl border cursor-pointer transition-all ${
                      funnelStage === idx
                        ? 'bg-slate-950 text-white border-slate-950 shadow-lg'
                        : 'bg-[#FAFBFD] text-slate-800 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{st.step}</span>
                      <span className={`font-mono-tabular ${funnelStage === idx ? 'text-violet-300' : 'brand-text'}`}>
                        {st.metric}
                      </span>
                    </div>
                    <p className={`text-xs mt-2 ${funnelStage === idx ? 'text-slate-300' : 'text-slate-600'}`}>{st.desc}</p>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200">
            {metrics.map((m) => (
              <div key={m.label}>
                <div className="text-3xl font-bold text-slate-950"><AnimatedCounter value={m.value} /></div>
                <div className="text-xs text-slate-500 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 16. SUPPLY TELEMETRY (Demo 17: Logistics & Supply Chain Tech)
  if (variant === 'supply-telemetry') {
    const hubs = [
      { corridor: 'North America Freight Network', latency: 'Real-Time EDI 214/856', savings: '-28% Holding Cost', desc: 'Synchronize port drayage, regional cross-dock warehouses, and demand spikes automatically.' },
      { corridor: 'EU & UK Customs Corridor', latency: 'Automated HS Telemetry', savings: '94.6% Forecast', desc: 'Eliminate customs clearance delays with verified digital packing manifests and carrier webhooks.' },
      { corridor: 'APAC Manufacturing & Cold Chain', latency: 'IoT Sensor Streams', savings: '14 Global Hubs', desc: 'Continuous temperature alerts, container ETA telemetry, and automated supplier reorder triggers.' }
    ];
    const activeHub = hubs[supplyRegion] || hubs[0];
    return (
      <section className="relative bg-slate-950 text-white py-16 lg:py-24 border-b border-slate-900 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold text-sky-400">{activeTemplate.kicker}</p>
            <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold tracking-tight leading-[1.08]">
              {activeTemplate.headline}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">{activeTemplate.subheadline}</p>

            <div className="flex flex-wrap gap-1.5">
              {['Americas Hub', 'EU Corridor', 'APAC Cold-Chain'].map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setSupplyRegion(idx)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    supplyRegion === idx ? 'brand-bg text-white' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div key={activeHub.corridor} className="animate-workshop-hero p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-sky-300">{activeHub.latency}</span>
                <span className="font-mono-tabular font-bold text-emerald-400">{activeHub.savings}</span>
              </div>
              <div className="text-sm font-bold">{activeHub.corridor}</div>
              <p className="text-xs text-slate-300">{activeHub.desc}</p>
            </div>

            <button
              type="button"
              onClick={() => onOpenQuote(`${activeTemplate.name} — ${activeHub.corridor}`)}
              className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{activeTemplate.ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="animate-drift-x relative h-80 rounded-2xl overflow-hidden border border-slate-800">
              <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold"><Globe className="w-4 h-4 text-sky-400" /> Global EDI Telemetry</span>
                <span className="font-mono-tabular text-sky-300">99.99% Sync Uptime</span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {metrics.map((m) => (
                <div key={m.label} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-lg font-bold"><AnimatedCounter value={m.value} /></div>
                  <div className="text-[11px] text-slate-400">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 17. PROPTECH PORTFOLIO (Demo 18: Commercial Real Estate & PropTech)
  if (variant === 'proptech-portfolio') {
    const estHoursSaved = propAssets * 28;
    return (
      <section className="relative bg-[#FAF8F5] border-b border-slate-200 py-14 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold text-amber-800">{activeTemplate.kicker}</p>
            <h1 className="font-serif text-[clamp(2.25rem,4.1vw,3.7rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
              {activeTemplate.headline}
            </h1>
            <p className="text-base text-slate-700 leading-relaxed">{activeTemplate.subheadline}</p>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between text-xs font-semibold">
                <span>Managed Commercial Properties</span>
                <span className="font-mono-tabular text-amber-800">{propAssets} Sites</span>
              </div>
              <input
                type="range"
                min={5}
                max={200}
                value={propAssets}
                onChange={(e) => setPropAssets(Number(e.target.value))}
                className="w-full cursor-pointer"
              />
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-600">Est. Lease Audit Hours Reclaimed / Yr</span>
                <span className="font-mono-tabular font-bold text-slate-950">{estHoursSaved.toLocaleString()} hrs</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenQuote(`${activeTemplate.name} (${propAssets} Commercial Sites)`)}
              className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{activeTemplate.ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="animate-float-slow rounded-2xl overflow-hidden border border-slate-200 h-80 shadow-lg">
              <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {metrics.map((m) => (
                <div key={m.label} className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xl font-bold text-slate-950"><AnimatedCounter value={m.value} /></div>
                  <div className="text-[11px] text-slate-500">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 18. TALENT MATRIX (Demo 19: Executive Search & Talent Advisory)
  if (variant === 'talent-matrix') {
    const roles = [
      { title: 'VP of Engineering & AI Principals', sla: '18-Day Shortlist', retention: '96% 12-Mo Retention', scope: 'Architectural whiteboard + system design vetting by practicing Workshop iT CTOs.' },
      { title: 'Fractional & Full-Time CFOs', sla: '21-Day Shortlist', retention: '94% 12-Mo Retention', scope: 'FP&A unit-economics case diligence and SaaS/PE board reporting verification.' },
      { title: 'Staff Cloud & Security Architects', sla: '14-Day Shortlist', retention: '95% 12-Mo Retention', scope: 'Production Terraform, Kubernetes, and SOC2 compliance architecture vetting.' }
    ];
    return (
      <section className="relative bg-white brand-ambient-glow border-b border-slate-200 py-14 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold brand-text">{activeTemplate.kicker}</p>
              <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
                {activeTemplate.headline}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">{activeTemplate.subheadline}</p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — ${roles[talentTrack].title}`)}
                  className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('careers', '/careers')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              {roles.map((r, idx) => (
                <button
                  key={r.title}
                  type="button"
                  onClick={() => setTalentTrack(idx)}
                  className={`card-dynamic w-full text-left p-5 rounded-xl border cursor-pointer transition-all ${
                    talentTrack === idx
                      ? 'bg-slate-950 text-white border-slate-950'
                      : 'bg-[#FAFBFD] text-slate-800 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{r.title}</span>
                    <span className={`font-mono-tabular ${talentTrack === idx ? 'text-indigo-300' : 'brand-text'}`}>
                      {r.sla}
                    </span>
                  </div>
                  <p className={`text-xs mt-1.5 ${talentTrack === idx ? 'text-slate-300' : 'text-slate-600'}`}>{r.scope}</p>
                  <div className={`text-[11px] font-mono-tabular mt-2 ${talentTrack === idx ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {r.retention}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-200">
            {metrics.map((m) => (
              <div key={m.label}>
                <div className="text-3xl font-bold text-slate-950"><AnimatedCounter value={m.value} /></div>
                <div className="text-xs text-slate-500 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 19. ACADEMY TRACKS (Demo 20: Enterprise Training & EdTech Studio)
  if (variant === 'academy-tracks') {
    const tracks = [
      { name: 'AI Engineering & Guardrails Lab', cohorts: '92% Completion', format: 'Live Sandbox + Certification', outcome: 'Train engineering teams on deterministic LLM extraction & production evaluations.' },
      { name: 'FinOps & Kubernetes Cost Mastery', cohorts: '94% Completion', format: 'Hands-On Cloud Labs', outcome: 'Equip DevOps engineers to cut idle AWS/GCP compute overhead without downtime.' },
      { name: 'SOC2 & Secure Coding Academy', cohorts: '96% Completion', format: 'SCORM + Executive Briefs', outcome: 'Annual enterprise security certification aligned with ISO 27001 and GDPR.' }
    ];
    const activeTrack = tracks[academyIdx] || tracks[0];
    return (
      <section className="relative bg-slate-950 text-white py-16 lg:py-24 border-b border-slate-900 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold text-sky-400">{activeTemplate.kicker}</p>
            <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold tracking-tight leading-[1.08]">
              {activeTemplate.headline}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">{activeTemplate.subheadline}</p>

            <div className="flex flex-wrap gap-2">
              {tracks.map((tr, idx) => (
                <button
                  key={tr.name}
                  type="button"
                  onClick={() => setAcademyIdx(idx)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    academyIdx === idx ? 'brand-bg text-white' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {tr.name.split(' & ')[0]}
                </button>
              ))}
            </div>

            <div key={activeTrack.name} className="animate-workshop-hero p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-sky-300 inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" /> {activeTrack.format}
                </span>
                <span className="font-mono-tabular text-emerald-400">{activeTrack.cohorts}</span>
              </div>
              <div className="text-base font-bold">{activeTrack.name}</div>
              <p className="text-xs text-slate-300">{activeTrack.outcome}</p>
            </div>

            <button
              type="button"
              onClick={() => onOpenQuote(`${activeTemplate.name} — ${activeTrack.name}`)}
              className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{activeTemplate.ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="animate-float-slow relative h-72 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
              <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold"><Cpu className="w-4 h-4 text-sky-400" /> SCORM & Sandbox Ready</span>
                <span className="font-mono-tabular text-sky-300">85K+ Learners</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {metrics.map((m) => (
                <div key={m.label} className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xl font-bold"><AnimatedCounter value={m.value} /></div>
                  <div className="text-[11px] text-slate-400">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 21. CLEAN ENERGY & MICROGRID (Demo 21: CleanTech, Solar & Microgrid)
  if (variant === 'energy-grid') {
    const annualGenMwh = (energyKw * 1.52).toFixed(1);
    const annualSavingsUsd = Math.round(energyKw * 1.52 * 138);
    const co2OffsetTons = Math.round(energyKw * 1.52 * 0.72);
    const paybackYears = (3.4 + (batteryHours > 4 ? 0.4 : 0)).toFixed(1);

    return (
      <section className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white py-14 lg:py-22 border-b border-emerald-950/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Mission & Interactive Yield Calculator */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                  <Sun className="w-3.5 h-3.5 animate-spin-slow" />
                  <span>{activeTemplate.kicker} · Est. {foundedYear}</span>
                </div>
                <h1 className="text-[clamp(2.15rem,3.8vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-white">
                  {activeTemplate.headline}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>
              </div>

              {/* Interactive Microgrid Mode Selector */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-emerald-400" /> Dispatch Mode Simulation
                  </span>
                  <span className="font-mono-tabular text-emerald-400">Autonomous Microgrid OS</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'self', label: 'Day Peak Self-Gen', desc: 'Solar to Load' },
                    { id: 'bess', label: 'BESS Discharge', desc: 'Peak Shaving' },
                    { id: 'island', label: 'Island Resilience', desc: 'Zero Grid Dependency' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setGridMode(m.id as any)}
                      className={`p-2.5 rounded-lg text-left border transition-all cursor-pointer ${
                        gridMode === m.id
                          ? 'bg-emerald-950/80 border-emerald-500 text-white shadow-xs shadow-emerald-500/20'
                          : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold">{m.label}</div>
                      <div className="text-[10px] text-slate-400">{m.desc}</div>
                    </button>
                  ))}
                </div>

                {/* Sliders for Solar & Battery Capacity */}
                <div className="space-y-3 pt-2 border-t border-slate-800/80">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Array Capacity</span>
                      <span className="font-mono-tabular text-emerald-300 font-semibold">{energyKw} kWp Tier 1</span>
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={2000}
                      step={50}
                      value={energyKw}
                      onChange={(e) => setEnergyKw(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">BESS Storage Duration</span>
                      <span className="font-mono-tabular text-emerald-300 font-semibold">{batteryHours} Hours ({energyKw * batteryHours} kWh)</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={8}
                      step={1}
                      value={batteryHours}
                      onChange={(e) => setBatteryHours(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Calculated Results */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                  <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-xs text-slate-400">Annual Gen</div>
                    <div className="text-sm font-bold text-emerald-400 font-mono-tabular">{annualGenMwh} MWh</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-xs text-slate-400">Annual Savings</div>
                    <div className="text-sm font-bold text-emerald-400 font-mono-tabular">${annualSavingsUsd.toLocaleString()}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-xs text-slate-400">CO2 Offset</div>
                    <div className="text-sm font-bold text-emerald-400 font-mono-tabular">{co2OffsetTons} t/yr</div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-xs text-slate-400">Est. Payback</div>
                    <div className="text-sm font-bold text-emerald-400 font-mono-tabular">{paybackYears} Yrs</div>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — Solar Microgrid Audit (${energyKw} kWp)`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('services', '/services')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Right Column: Visual Animated Microgrid Flow */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 relative overflow-hidden">
                <div className="flex items-center justify-between text-xs pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="font-semibold text-slate-200">Live Campus Telemetry (SCADA)</span>
                  </div>
                  <span className="font-mono-tabular text-slate-400">Frequency: 60.01 Hz · Islanding: Ready</span>
                </div>

                {/* Animated Power Flow Diagram */}
                <div className="py-6 space-y-5">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-1">
                      <Sun className="w-5 h-5 text-amber-400 mx-auto animate-pulse" />
                      <div className="text-xs font-bold text-slate-200">Solar Array</div>
                      <div className="text-sm font-mono-tabular text-emerald-400 font-bold">{Math.round(energyKw * 0.84)} kW</div>
                      <div className="text-[10px] text-slate-400">Active Yield</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950 border border-blue-500/30 space-y-1">
                      <BatteryCharging className="w-5 h-5 text-blue-400 mx-auto" />
                      <div className="text-xs font-bold text-slate-200">BESS Battery</div>
                      <div className="text-sm font-mono-tabular text-blue-400 font-bold">88% SoC</div>
                      <div className="text-[10px] text-slate-400">{gridMode === 'bess' ? 'Discharging 240kW' : 'Buffer Reserve'}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-700 space-y-1">
                      <Building className="w-5 h-5 text-purple-400 mx-auto" />
                      <div className="text-xs font-bold text-slate-200">Campus Facility</div>
                      <div className="text-sm font-mono-tabular text-purple-400 font-bold">420 kW</div>
                      <div className="text-[10px] text-slate-400">Current Load</div>
                    </div>
                  </div>

                  {/* Flow Direction Indicator */}
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Grid Feed-in / Export:</span>
                    <span className="font-mono-tabular font-bold text-emerald-400">
                      {gridMode === 'island' ? '0 kW (Islanded Mode)' : `+${Math.max(0, Math.round(energyKw * 0.84 - 420))} kW Net Export`}
                    </span>
                  </div>

                  <div className="relative h-44 rounded-xl overflow-hidden border border-slate-800">
                    <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">Utility Interconnection Protocol IEEE 1547</span>
                      <span className="text-emerald-400 font-mono-tabular">99.98% SLA</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Highlights pills */}
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metric counter footer */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular">
                  <AnimatedCounter value={m.value} />
                </div>
                <div className="text-xs text-slate-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 22. BIOPHARMA & CLINICAL PIPELINE (Demo 22: BioPharma, Clinical Trials & Genomic)
  if (variant === 'clinical-pipeline') {
    const therapeuticAreas = ['Oncology (ADC)', 'Neurodegeneration', 'Rare Metabolic (mRNA)', 'Autoimmune'];
    const candidates = [
      { code: 'WT-402', target: 'KRAS G12D Dual Inhibitor', phase: 'Phase II Pivotal', cohort: 'n=450 Patients', efficacy: '64.2% Confirmed ORR', biomarker: 'ctDNA Clearance -78%', hash: 'SHA-256: 0x9f18a...442b' },
      { code: 'WT-109', target: 'Tau Oligomer Antibody', phase: 'Phase Ib Trial', cohort: 'n=120 Patients', efficacy: 'CSF Biomarker -48%', biomarker: 'PET Tracer Binding -52%', hash: 'SHA-256: 0x3d82c...910e' },
      { code: 'WT-881', target: 'Targeted Radioligand Actinium-225', phase: 'IND Approved', cohort: 'n=80 Patients', efficacy: 'Dosimetry Validated', biomarker: 'High Tumor-to-Organ Ratio', hash: 'SHA-256: 0x7c44e...551a' },
      { code: 'WT-620', target: 'Bispecific T-Cell Engager', phase: 'Lead Optimization', cohort: 'In Silico Screened', efficacy: 'Sub-Nanomolar Affinity', biomarker: 'Minimal Off-Target Cytokine', hash: 'SHA-256: 0x1a90f...822c' }
    ];
    const cand = candidates[selectedCandidateIdx] || candidates[0];

    return (
      <section className="relative bg-gradient-to-b from-slate-950 via-cyan-950/20 to-slate-950 text-white py-14 lg:py-22 border-b border-cyan-950/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Mission & Candidate Explorer */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
                  <Dna className="w-3.5 h-3.5" />
                  <span>{activeTemplate.kicker} · 21 CFR Part 11</span>
                </div>
                <h1 className="text-[clamp(2.15rem,3.8vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-white">
                  {activeTemplate.headline}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>
              </div>

              {/* Therapeutic Areas Switcher */}
              <div className="space-y-3">
                <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Therapeutic Programs</div>
                <div className="flex flex-wrap gap-2">
                  {therapeuticAreas.map((area, idx) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setPharmaArea(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        pharmaArea === idx
                          ? 'bg-cyan-500 text-slate-950 shadow-xs'
                          : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>

              {/* Candidate Card Selector */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-cyan-400" /> Active Clinical Candidate
                  </span>
                  <span className="font-mono-tabular text-cyan-400">{cand.phase}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {candidates.map((c, idx) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setSelectedCandidateIdx(idx)}
                      className={`p-2 rounded-lg text-left border cursor-pointer transition-all ${
                        selectedCandidateIdx === idx
                          ? 'bg-cyan-950/80 border-cyan-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-mono-tabular font-bold text-xs">{c.code}</div>
                      <div className="text-[10px] truncate">{c.target.split(' ')[0]}</div>
                    </button>
                  ))}
                </div>

                {/* Candidate Details */}
                <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Molecule & Target:</span>
                    <span className="font-semibold text-white">{cand.target}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Clinical Endpoint:</span>
                    <span className="text-cyan-300 font-mono-tabular">{cand.efficacy}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Cohort & Biomarker:</span>
                    <span className="text-slate-300 font-mono-tabular">{cand.cohort} · {cand.biomarker}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-800/80 text-[11px]">
                    <span className="text-slate-500">Immutable Trial Audit:</span>
                    <span className="font-mono text-cyan-400/90">{cand.hash}</span>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — ${cand.code} Clinical Protocol`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('projects', '/projects')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Right Column: 5-Stage Clinical Pipeline Tracker */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Dna className="w-4 h-4 text-cyan-400" /> Multi-Center Trial Progression
                  </span>
                  <span className="font-mono-tabular text-emerald-400">14,200 Patient Cohort</span>
                </div>

                {/* 5 Clinical Stages */}
                <div className="space-y-3">
                  {[
                    { stage: 'Discovery & In Silico', pct: 100, status: 'Completed · 48,000 Ligands Screened' },
                    { stage: 'Preclinical IND Enabling', pct: 100, status: 'Completed · Toxicology Cleared' },
                    { stage: 'Phase I First-in-Human', pct: 100, status: 'Completed · Safety Escalation Validated' },
                    { stage: 'Phase II Proof-of-Concept', pct: selectedCandidateIdx === 0 ? 78 : selectedCandidateIdx === 1 ? 45 : 15, status: 'Active Enrollment · 18 Clinical Sites' },
                    { stage: 'Phase III Global Pivotal', pct: selectedCandidateIdx === 0 ? 32 : 0, status: selectedCandidateIdx === 0 ? 'Protocol Approved FDA/EMA' : 'Queued Post Phase II Readout' }
                  ].map((st, i) => (
                    <div key={st.stage} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-300">Phase 0{i + 1} · {st.stage}</span>
                        <span className="font-mono-tabular text-cyan-400">{st.pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                          style={{ width: `${st.pct}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-slate-400">{st.status}</div>
                    </div>
                  ))}
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Electronic Data Capture (EDC):</span>
                  <span className="font-mono-tabular text-cyan-300 font-semibold">CDISC ODM XML Compliant</span>
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-cyan-400" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metric counter footer */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular">
                  <AnimatedCounter value={m.value} />
                </div>
                <div className="text-xs text-slate-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 23. FINTECH & DEFI TREASURY (Demo 23: NeoBank, FX & Treasury API)
  if (variant === 'fintech-terminal') {
    const fxRates: Record<string, number> = {
      EUR: 0.9245,
      GBP: 0.7890,
      JPY: 154.2,
      SGD: 1.341,
      AED: 3.6725
    };
    const rate = fxRates[fxCurrency] || 0.9245;
    const destAmount = (fxAmount * rate * 0.9985).toFixed(fxCurrency === 'JPY' ? 0 : 2);
    const legacyFee = Math.round(fxAmount * 0.0275);
    const apiFee = Math.round(fxAmount * 0.0015);
    const netSavings = legacyFee - apiFee;

    const executeSandbox = () => {
      setApiExecuting(true);
      setTimeout(() => {
        setApiExecuting(false);
        setApiSuccessTime(new Date().toISOString());
      }, 350);
    };

    return (
      <section className="relative bg-slate-950 text-white py-14 lg:py-22 border-b border-indigo-950/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Mission & Interactive Tool (FX vs Sandbox) */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>{activeTemplate.kicker} · Regulated Rails</span>
                </div>
                <h1 className="text-[clamp(2.15rem,3.8vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-white">
                  {activeTemplate.headline}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>
              </div>

              {/* Sub-tab Switcher: FX Calculator vs Developer Sandbox */}
              <div className="flex border-b border-slate-800 gap-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setFintechTab('converter')}
                  className={`pb-2 border-b-2 cursor-pointer transition-colors ${
                    fintechTab === 'converter' ? 'border-indigo-400 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Global FX Rails & Spreads
                </button>
                <button
                  type="button"
                  onClick={() => setFintechTab('sandbox')}
                  className={`pb-2 border-b-2 cursor-pointer transition-colors ${
                    fintechTab === 'sandbox' ? 'border-indigo-400 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  REST API Terminal Sandbox
                </button>
              </div>

              {fintechTab === 'converter' ? (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-semibold">Send Amount (USD)</span>
                    <span className="font-mono-tabular text-indigo-400">Mid-Market Guaranteed</span>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {[10000, 50000, 250000, 1000000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setFxAmount(amt)}
                        className={`py-2 px-2 rounded-lg text-xs font-mono-tabular border cursor-pointer transition-all ${
                          fxAmount === amt
                            ? 'bg-indigo-950/80 border-indigo-500 text-white font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        ${(amt / 1000).toFixed(0)}k
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Receive Currency</span>
                    <div className="flex gap-1.5">
                      {(['EUR', 'GBP', 'JPY', 'SGD', 'AED'] as const).map((curr) => (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => setFxCurrency(curr)}
                          className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-all ${
                            fxCurrency === curr ? 'bg-indigo-500 text-slate-950' : 'bg-slate-950 text-slate-400 hover:text-white'
                          }`}
                        >
                          {curr}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Calculations */}
                  <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-2 text-xs font-mono-tabular">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Recipient Receives:</span>
                      <span className="text-emerald-400 font-bold text-sm">{destAmount} {fxCurrency}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Interbank FX Rate:</span>
                      <span className="text-slate-200">1 USD = {rate} {fxCurrency}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Workshop Spread (0.15%):</span>
                      <span className="text-slate-200">${apiFee}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-800 text-emerald-400">
                      <span>Estimated Savings vs SWIFT:</span>
                      <span className="font-bold">+${netSavings.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300 font-bold">API Endpoint</span>
                    <span className="text-indigo-400">Authorization: Bearer test_sec_key</span>
                  </div>
                  <div className="flex gap-2">
                    {[
                      { id: 'payout', label: 'POST /v1/payouts/instant' },
                      { id: 'rates', label: 'GET /v1/rates/live' },
                      { id: 'accounts', label: 'POST /v1/virtual-accounts' }
                    ].map((ep) => (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => setApiEndpoint(ep.id as any)}
                        className={`px-2 py-1.5 rounded text-[11px] border cursor-pointer transition-all ${
                          apiEndpoint === ep.id
                            ? 'bg-indigo-950/80 border-indigo-500 text-indigo-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {ep.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>

                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1 text-[11px] text-slate-300 overflow-x-auto">
                    <div className="text-slate-500">// Request Payload</div>
                    <div>{`{ "amount": ${fxAmount}, "currency": "${fxCurrency}", "rail": "SEPA_INSTANT", "idempotency": "req_88f9" }`}</div>
                  </div>

                  <button
                    type="button"
                    onClick={executeSandbox}
                    disabled={apiExecuting}
                    className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    {apiExecuting ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                        <span>Dispatching to Settlement Engine...</span>
                      </>
                    ) : (
                      <>
                        <Terminal className="w-3.5 h-3.5" />
                        <span>Execute Sandbox API Request</span>
                      </>
                    )}
                  </button>

                  {apiSuccessTime && (
                    <div className="p-2 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-[11px] space-y-0.5">
                      <div className="font-bold flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" /> HTTP 200 OK · Settled in 11.4 ms
                      </div>
                      <div className="text-slate-400 truncate">tx_id: tx_fx_{Date.now().toString(36)} · ledger_confirmed</div>
                    </div>
                  )}
                </div>
              )}

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — Developer API Key Mandate`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('pricing', '/pricing')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Right Column: Live Telemetry Ticker & Global Clearing Map */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-indigo-400" /> Live Settlement Rails Monitor
                  </span>
                  <span className="font-mono-tabular text-emerald-400">&lt;12ms API Latency</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-slate-400">London Clearing House</div>
                    <div className="font-bold text-white flex items-center justify-between">
                      <span>Faster Payments</span>
                      <span className="text-emerald-400 font-mono-tabular">Online (4ms)</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-slate-400">Frankfurt Hub</div>
                    <div className="font-bold text-white flex items-center justify-between">
                      <span>SEPA Instant</span>
                      <span className="text-emerald-400 font-mono-tabular">Online (8ms)</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-slate-400">New York Federal Reserve</div>
                    <div className="font-bold text-white flex items-center justify-between">
                      <span>FedNow / RTP</span>
                      <span className="text-emerald-400 font-mono-tabular">Online (11ms)</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-slate-400">Singapore MAS</div>
                    <div className="font-bold text-white flex items-center justify-between">
                      <span>FAST / PayNow</span>
                      <span className="text-emerald-400 font-mono-tabular">Online (6ms)</span>
                    </div>
                  </div>
                </div>

                <div className="relative h-44 rounded-xl overflow-hidden border border-slate-800">
                  <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">SOC1 Type II · PCI-DSS Level 1 · FinCEN MSB</span>
                    <span className="text-indigo-400 font-mono-tabular">$4.2B+ Settled</span>
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-indigo-400" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metric counter footer */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular">
                  <AnimatedCounter value={m.value} />
                </div>
                <div className="text-xs text-slate-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 24. CLOUD KITCHEN & HOSPITALITY (Demo 24: Cloud Kitchen, POS & Hospitality)
  if (variant === 'hospitality-kitchen') {
    const advanceTicket = (id: string) => {
      setKdsTickets((prev) =>
        prev.map((t) => {
          if (t.id === id) {
            const nextStatus = t.status === 'prep' ? 'assembly' : t.status === 'assembly' ? 'ready' : 'prep';
            const nextTimer = nextStatus === 'assembly' ? '1:10' : nextStatus === 'ready' ? '0:15' : '3:00';
            return { ...t, status: nextStatus, timer: nextTimer };
          }
          return t;
        })
      );
    };

    const sellingPrice = 18.50;
    const grossMarginPct = (((sellingPrice - cogsPortionCost) / sellingPrice) * 100).toFixed(1);

    return (
      <section className="relative bg-gradient-to-b from-slate-950 via-stone-950 to-slate-950 text-white py-14 lg:py-22 border-b border-orange-950/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Mission & Interactive KDS Order Board */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-semibold">
                  <Utensils className="w-3.5 h-3.5" />
                  <span>{activeTemplate.kicker} · Ghost Kitchen ERP</span>
                </div>
                <h1 className="text-[clamp(2.15rem,3.8vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-white">
                  {activeTemplate.headline}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>
              </div>

              {/* Interactive KDS Tickets Board */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-orange-400" /> Live Kitchen Display System (KDS)
                  </span>
                  <span className="font-mono-tabular text-orange-400">Click to Bump Ticket</span>
                </div>

                <div className="space-y-2">
                  {kdsTickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2 font-mono-tabular">
                          <span className="font-bold text-white">{t.id}</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-orange-300">{t.channel}</span>
                          <span className="text-slate-400">{t.table}</span>
                        </div>
                        <div className="text-slate-300 truncate">{t.item}</div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className={`font-mono-tabular font-bold ${t.status === 'ready' ? 'text-emerald-400' : 'text-orange-400'}`}>
                            {t.timer}
                          </div>
                          <div className="text-[10px] uppercase text-slate-500 font-semibold">{t.status}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => advanceTicket(t.id)}
                          className="px-2.5 py-1.5 rounded bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs cursor-pointer transition-colors"
                        >
                          Bump
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recipe Margin Calculator */}
                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Ingredient Portion COGS</span>
                    <span className="font-mono-tabular text-orange-300 font-semibold">${cogsPortionCost.toFixed(2)} / Dish</span>
                  </div>
                  <input
                    type="range"
                    min={3.50}
                    max={10.00}
                    step={0.25}
                    value={cogsPortionCost}
                    onChange={(e) => setCogsPortionCost(Number(e.target.value))}
                    className="w-full accent-orange-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-xs font-mono-tabular">
                    <span className="text-slate-400">Menu Price: $18.50</span>
                    <span className="font-bold text-emerald-400">Gross Margin: {grossMarginPct}%</span>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — Multi-Unit POS Pilot`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-orange-500 hover:bg-orange-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('services', '/services')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Right Column: Station Routing & Image Frame */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-orange-400" /> Kitchen Station Routing Telemetry
                  </span>
                  <span className="font-mono-tabular text-emerald-400">3.4 min Avg Prep</span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-slate-400">Grill Station #1</div>
                    <div className="font-bold text-white">4 Orders Firing</div>
                    <div className="text-[10px] text-orange-400 font-mono-tabular">2.8m avg</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-slate-400">Pizza Oven #2</div>
                    <div className="font-bold text-white">3 Orders Baking</div>
                    <div className="text-[10px] text-orange-400 font-mono-tabular">3.1m avg</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-slate-400">Expediter Stage</div>
                    <div className="font-bold text-white">2 Bags Ready</div>
                    <div className="text-[10px] text-emerald-400 font-mono-tabular">Courier Arrived</div>
                  </div>
                </div>

                <div className="relative h-44 rounded-xl overflow-hidden border border-slate-800">
                  <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">HACCP Temperature Telemetry & Auto Inventory Depletion</span>
                    <span className="text-orange-400 font-mono-tabular">180+ Franchises</span>
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-orange-400" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metric counter footer */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular">
                  <AnimatedCounter value={m.value} />
                </div>
                <div className="text-xs text-slate-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 25. AVIONICS & SATELLITE TELEMETRY (Demo 25: Aerospace, LEO Satellite IoT & Defense)
  if (variant === 'avionics-telemetry') {
    const satellites = [
      { id: 'AERO-SAT-01', orbit: 'LEO Polar 550km', alt: '554.2 km', speed: '7.61 km/s', snr: '18.6 dB', busVolt: '28.4 V', freq: '8.42 GHz X-Band' },
      { id: 'AERO-SAT-04', orbit: 'Sun-Synch 620km', alt: '621.8 km', speed: '7.54 km/s', snr: '19.2 dB', busVolt: '28.6 V', freq: '26.5 GHz Ka-Band' },
      { id: 'AERO-SAT-09', orbit: 'Equatorial 480km', alt: '482.0 km', speed: '7.69 km/s', snr: '17.8 dB', busVolt: '28.1 V', freq: '2.24 GHz S-Band' }
    ];
    const sat = satellites[selectedSatIdx] || satellites[0];

    return (
      <section className="relative bg-slate-950 text-white py-14 lg:py-22 border-b border-sky-950/80 overflow-hidden font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Mission & Satellite Selector */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-semibold">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  <span>{activeTemplate.kicker} · DO-178C Level A</span>
                </div>
                <h1 className="text-[clamp(2.15rem,3.8vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-white">
                  {activeTemplate.headline}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>
              </div>

              {/* Satellite Selector */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3 font-mono">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-bold flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-sky-400" /> Active LEO Constellation Node
                  </span>
                  <span className="text-emerald-400">Pass: In-Horizon (8m 42s)</span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {satellites.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSatIdx(idx)}
                      className={`p-2.5 rounded-lg text-left border cursor-pointer transition-all ${
                        selectedSatIdx === idx
                          ? 'bg-sky-950/80 border-sky-500 text-white shadow-xs'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-bold text-xs">{s.id}</div>
                      <div className="text-[10px] text-slate-400 truncate">{s.orbit.split(' ')[0]}</div>
                    </button>
                  ))}
                </div>

                {/* Subsystem Telemetry Instrument Box */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 text-xs">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500 text-[10px]">Altitude</div>
                    <div className="font-bold text-sky-300">{sat.alt}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500 text-[10px]">Velocity</div>
                    <div className="font-bold text-sky-300">{sat.speed}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500 text-[10px]">Downlink SNR</div>
                    <div className="font-bold text-emerald-400">{sat.snr}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500 text-[10px]">Bus Voltage</div>
                    <div className="font-bold text-white">{sat.busVolt}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800 sm:col-span-2">
                    <div className="text-slate-500 text-[10px]">Carrier RF Frequency</div>
                    <div className="font-bold text-sky-300">{sat.freq}</div>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — Mission Ops Telemetry Demo`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('about', '/about')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Right Column: Mission Control Telemetry Radar */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 font-mono">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-sky-400" /> Ground Tracking Station (Svalbard Hub)
                  </span>
                  <span className="text-emerald-400">Bit Error Rate &lt; 1e-9</span>
                </div>

                {/* Subsystem Health Matrix */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">ADCS Attitude:</span>
                    <span className="text-emerald-400 font-bold">LOCKED (&lt;0.004°)</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">Star Trackers:</span>
                    <span className="text-emerald-400 font-bold">DUAL SYNC</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">Reaction Wheels:</span>
                    <span className="text-sky-300 font-bold">3,200 RPM</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
                    <span className="text-slate-400">Thermal Radiator:</span>
                    <span className="text-sky-300 font-bold">-14.2°C Nominal</span>
                  </div>
                </div>

                <div className="relative h-44 rounded-xl overflow-hidden border border-slate-800 font-sans">
                  <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">DO-178C Level A Flight Software & ITAR Compliant</span>
                    <span className="text-sky-400 font-mono">42 Satellites</span>
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-sky-400" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metric counter footer */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular">
                  <AnimatedCounter value={m.value} />
                </div>
                <div className="text-xs text-slate-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 26. 3D VFX & MOTION CINEMA (Demo 26: 3D VFX & Virtual Production Studio)
  if (variant === 'motion-cinema') {
    const scenes = [
      { id: 'Scene 01', name: 'Cyberpunk Skybridge Metacity', raw: 'ARRI Alexa LogC3 · Green Screen Keying', final: 'Unreal Engine 5.4 Lumen Global Illumination' },
      { id: 'Scene 02', name: 'Abyss Research Submersible', raw: 'Dry-for-Wet Volume · Track Markers', final: 'Volumetric Caustics & Bioluminescent Sim' },
      { id: 'Scene 03', name: 'Mythic Desert Megastructure', raw: 'LED Stage Wall · 2-Point Perspective', final: 'Raytraced Atmospheric Dust & Anamorphic Flare' }
    ];
    const sc = scenes[activeVfxShot] || scenes[0];

    return (
      <section className="relative bg-black text-white py-14 lg:py-22 border-b border-pink-950/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Mission & Before/After Slider */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-400 text-xs font-semibold">
                  <Video className="w-3.5 h-3.5" />
                  <span>{activeTemplate.kicker} · 8K HDR Pipeline</span>
                </div>
                <h1 className="text-[clamp(2.15rem,3.8vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-white">
                  {activeTemplate.headline}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>
              </div>

              {/* Scene Shots Selector */}
              <div className="space-y-2">
                <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Cinematic Virtual Sets</div>
                <div className="grid grid-cols-3 gap-2">
                  {scenes.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveVfxShot(idx)}
                      className={`p-2 rounded-lg text-left border cursor-pointer transition-all ${
                        activeVfxShot === idx
                          ? 'bg-pink-950/80 border-pink-500 text-white shadow-xs'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold text-pink-300">{s.id}</div>
                      <div className="text-[10px] text-slate-300 truncate">{s.name.split(' ')[0]}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Before/After Visual Slider */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-pink-400" /> Interactive VFX Split Slider ({vfxSliderPos}%)
                  </span>
                  <span className="text-pink-400 font-mono-tabular">Drag to Compare</span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={vfxSliderPos}
                  onChange={(e) => setVfxSliderPos(Number(e.target.value))}
                  className="w-full accent-pink-500 cursor-pointer"
                />

                <div className="grid grid-cols-2 gap-2 text-xs font-mono-tabular">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500 text-[10px]">Left ({vfxSliderPos}%): Plate</div>
                    <div className="text-slate-300 truncate">{sc.raw}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-slate-500 text-[10px]">Right ({100 - vfxSliderPos}%): Master CGI</div>
                    <div className="text-pink-300 truncate">{sc.final}</div>
                  </div>
                </div>

                {/* GPU Render Farm Telemetry */}
                <div className="flex justify-between items-center pt-2 border-t border-slate-800 text-xs">
                  <span className="text-slate-400">Node Cluster Load:</span>
                  <span className="font-mono-tabular text-emerald-400 font-bold">48 Nodes · 1.2s / 8K Frame</span>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — Virtual Production RFP`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-pink-500 hover:bg-pink-400 text-slate-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('projects', '/projects')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Right Column: Visual VFX Split Canvas */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="relative h-96 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl group">
                <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                
                {/* Visual split overlay simulation */}
                <div
                  className="absolute inset-y-0 left-0 bg-emerald-950/60 backdrop-grayscale border-r-2 border-pink-500 transition-all"
                  style={{ width: `${vfxSliderPos}%` }}
                >
                  <div className="absolute top-4 left-4 px-2 py-1 rounded bg-black/80 text-[11px] font-mono text-emerald-400 border border-emerald-500/30">
                    RAW LOG PLATE
                  </div>
                </div>
                <div className="absolute top-4 right-4 px-2 py-1 rounded bg-black/80 text-[11px] font-mono text-pink-400 border border-pink-500/30">
                  FINAL MASTER CGI
                </div>

                <div className="absolute bottom-4 left-4 right-4 p-3 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-800 flex justify-between items-center text-xs">
                  <span className="font-semibold text-white">{sc.name}</span>
                  <span className="font-mono text-pink-300">ACES Color Science · 120 FPS Sync</span>
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-pink-400" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metric counter footer */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular">
                  <AnimatedCounter value={m.value} />
                </div>
                <div className="text-xs text-slate-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 27. SPATIAL ARCHITECTURE & BIM (Demo 27: Spatial Architecture, BIM & Sustainable)
  if (variant === 'spatial-blueprint') {
    const hotspots = [
      { name: 'Daylight Solar Atrium', daylight: '86.4% Autonomy', carbon: '-420 kg CO2e/m³', acoustic: 'NRC 0.88', spec: 'Triple-glazed electrochromic glass' },
      { name: 'Mass Timber Structural Core', daylight: '78.2% Autonomy', carbon: '-640 kg CO2e/m³ (Net Negative)', acoustic: 'NRC 0.92', spec: 'Locally harvested Alaskan Yellow Cedar Glulam' },
      { name: 'Geothermal Radiant Slab', daylight: 'N/A', carbon: 'COP 4.6 Efficiency', acoustic: 'Whisper 22 dBA', spec: 'Sub-slab hydronic heat exchange grid' },
      { name: 'Acoustic Baffle Perforations', daylight: 'N/A', carbon: 'Recycled Wood Fiber', acoustic: 'NRC 0.94', spec: 'Micro-perforated Helmholtz resonance panels' }
    ];
    const spot = hotspots[bimHotspot] || hotspots[0];

    return (
      <section className="relative bg-[#181615] text-stone-100 py-14 lg:py-22 border-b border-stone-800 overflow-hidden font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Mission & Parametric Floorplan Specs */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-700/30 border border-stone-600 text-stone-300 text-xs font-semibold">
                  <Building className="w-3.5 h-3.5" />
                  <span>{activeTemplate.kicker} · LEED Platinum</span>
                </div>
                <h1 className="text-[clamp(2.15rem,3.8vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-white">
                  {activeTemplate.headline}
                </h1>
                <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>
              </div>

              {/* Floor Level Selector */}
              <div className="space-y-2">
                <div className="text-xs text-stone-400 font-semibold uppercase tracking-wider">Parametric BIM Model Levels</div>
                <div className="flex gap-2">
                  {[
                    { lvl: 1, label: 'Level 01: Biophilic Atrium' },
                    { lvl: 2, label: 'Level 02: Advanced R&D Lab Suites' },
                    { lvl: 3, label: 'Level 03: Executive Sky Garden' }
                  ].map((fl) => (
                    <button
                      key={fl.lvl}
                      type="button"
                      onClick={() => setBimFloor(fl.lvl)}
                      className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-semibold border cursor-pointer transition-all ${
                        bimFloor === fl.lvl
                          ? 'bg-stone-200 text-stone-950 border-stone-100 shadow-xs'
                          : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {fl.label.split(':')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Architectural Hotspot Spec Box */}
              <div className="p-4 rounded-xl bg-stone-900/90 border border-stone-800 space-y-3 font-mono">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-stone-200 font-bold flex items-center gap-1.5 font-sans">
                    <Ruler className="w-4 h-4 text-amber-400" /> Architectural Material Spec
                  </span>
                  <span className="text-amber-400">Revit / IFC 4.3</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {hotspots.map((h, idx) => (
                    <button
                      key={h.name}
                      type="button"
                      onClick={() => setBimHotspot(idx)}
                      className={`p-2 rounded text-left border cursor-pointer transition-all ${
                        bimHotspot === idx
                          ? 'bg-stone-800 border-amber-400 text-white'
                          : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <div className="text-xs font-bold truncate">{h.name}</div>
                      <div className="text-[10px] text-stone-500 truncate">{h.carbon}</div>
                    </button>
                  ))}
                </div>

                <div className="p-3 rounded bg-stone-950 border border-stone-800 space-y-1.5 text-xs text-stone-300">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Zone Component:</span>
                    <span className="text-white font-bold">{spot.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Daylight & Carbon:</span>
                    <span className="text-amber-300">{spot.daylight} · {spot.carbon}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Acoustic & Fire:</span>
                    <span className="text-stone-300">{spot.acoustic}</span>
                  </div>
                  <div className="text-[11px] text-stone-400 pt-1 border-t border-stone-800">
                    Spec: {spot.spec}
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2 font-sans">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — Architecture BIM Proposal`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-stone-100 hover:bg-white text-stone-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('services', '/services')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-stone-700 bg-stone-900/60 text-stone-200 text-sm font-semibold hover:bg-stone-800 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Right Column: CAD Floorplan Schematic & LEED Scorecard */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="p-6 rounded-2xl bg-stone-900/90 border border-stone-800 space-y-4 font-mono">
                <div className="flex items-center justify-between text-xs border-b border-stone-800 pb-3 font-sans">
                  <span className="font-semibold text-stone-200 flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-amber-400" /> Parametric BIM Schematic (Level 0{bimFloor})
                  </span>
                  <span className="text-emerald-400">LEED Platinum: 92 / 110 Pts</span>
                </div>

                {/* CAD Schematic Simulation */}
                <div className="h-44 rounded-xl bg-stone-950 border border-stone-800 p-4 relative flex flex-col justify-between overflow-hidden">
                  <div className="grid grid-cols-3 gap-2 h-full">
                    <div className={`rounded-lg border p-2 flex flex-col justify-between transition-colors ${bimHotspot === 0 ? 'bg-amber-500/20 border-amber-400' : 'bg-stone-900/40 border-stone-800'}`}>
                      <div className="text-[10px] text-stone-400">ZONE A</div>
                      <div className="text-xs font-bold text-white">Solar Atrium</div>
                      <div className="text-[9px] text-amber-400">Daylight 86%</div>
                    </div>
                    <div className={`rounded-lg border p-2 flex flex-col justify-between transition-colors ${bimHotspot === 1 ? 'bg-amber-500/20 border-amber-400' : 'bg-stone-900/40 border-stone-800'}`}>
                      <div className="text-[10px] text-stone-400">ZONE B</div>
                      <div className="text-xs font-bold text-white">Mass Timber Core</div>
                      <div className="text-[9px] text-emerald-400">-640 kg CO2</div>
                    </div>
                    <div className={`rounded-lg border p-2 flex flex-col justify-between transition-colors ${bimHotspot === 2 ? 'bg-amber-500/20 border-amber-400' : 'bg-stone-900/40 border-stone-800'}`}>
                      <div className="text-[10px] text-stone-400">ZONE C</div>
                      <div className="text-xs font-bold text-white">Radiant Slab</div>
                      <div className="text-[9px] text-stone-400">COP 4.6</div>
                    </div>
                  </div>
                </div>

                <div className="relative h-36 rounded-xl overflow-hidden border border-stone-800 font-sans">
                  <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <span className="text-stone-300 font-medium">Mass Timber Architectural Landmark</span>
                    <span className="text-amber-400 font-mono">1.2M sqft Built</span>
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="text-xs px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-stone-300 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-amber-400" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metric counter footer */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-stone-800">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-stone-900/60 border border-stone-800">
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular">
                  <AnimatedCounter value={m.value} />
                </div>
                <div className="text-xs text-stone-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 28. EV FLEET & CONNECTED MOBILITY (Demo 28: EV Fleet Management & Connected Telematics)
  if (variant === 'ev-fleet-telematics') {
    const dieselCostYear = Math.round(evFleetCount * evDailyMiles * 300 * 0.42);
    const evElectricityCostYear = Math.round(evFleetCount * evDailyMiles * 300 * 0.11);
    const netSavingsYear = dieselCostYear - evElectricityCostYear;
    const co2TonsSaved = Math.round(evFleetCount * evDailyMiles * 300 * 0.000404);

    return (
      <section className="relative bg-gradient-to-b from-slate-950 via-blue-950/20 to-slate-950 text-white py-14 lg:py-22 border-b border-blue-950/80 overflow-hidden font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Column: Mission & Fleet TCO Calculator */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold">
                  <Truck className="w-3.5 h-3.5" />
                  <span>{activeTemplate.kicker} · Depot Megawatt Control</span>
                </div>
                <h1 className="text-[clamp(2.15rem,3.8vw,3.5rem)] font-bold tracking-tight leading-[1.1] text-white">
                  {activeTemplate.headline}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>
              </div>

              {/* TCO Calculator */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-blue-400" /> Commercial Fleet TCO Savings Simulator
                  </span>
                  <span className="font-mono-tabular text-emerald-400">41% Energy Cut</span>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Fleet Size</span>
                      <span className="font-mono-tabular text-blue-300 font-semibold">{evFleetCount} Commercial Vehicles</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={250}
                      step={5}
                      value={evFleetCount}
                      onChange={(e) => setEvFleetCount(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Avg. Daily Route Distance</span>
                      <span className="font-mono-tabular text-blue-300 font-semibold">{evDailyMiles} Miles / Vehicle</span>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={220}
                      step={10}
                      value={evDailyMiles}
                      onChange={(e) => setEvDailyMiles(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                </div>

                {/* TCO Calculation Output */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center font-mono-tabular">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-slate-400">Diesel Fuel</div>
                    <div className="text-xs font-bold text-red-400">${dieselCostYear.toLocaleString()}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-slate-400">EV Power</div>
                    <div className="text-xs font-bold text-blue-400">${evElectricityCostYear.toLocaleString()}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-slate-400">Net Saved</div>
                    <div className="text-xs font-bold text-emerald-400">+${netSavingsYear.toLocaleString()}</div>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-slate-400">CO2 Cut</div>
                    <div className="text-xs font-bold text-emerald-400">{co2TonsSaved} t/yr</div>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${activeTemplate.name} — Fleet Transition Plan (${evFleetCount} EVs)`)}
                  className="btn-dynamic px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSecondaryAction('pricing', '/pricing')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-200 text-sm font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            {/* Right Column: Connected Fleet Vehicle Telematics */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-3">
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <BatteryCharging className="w-4 h-4 text-blue-400" /> Live Connected Fleet Telematics
                  </span>
                  <span className="font-mono-tabular text-emerald-400">99.4% Range Accurate</span>
                </div>

                <div className="space-y-2">
                  {[
                    { id: 'Unit #104', model: 'Ford E-Transit', battery: '84%', state: 'En Route', dest: '18 mi to East Hub', color: 'text-emerald-400' },
                    { id: 'Unit #208', model: 'Freightliner eCascadia', battery: '96%', state: 'Depot Fast Charger (180 kW)', dest: 'Ready 14:30', color: 'text-blue-400' },
                    { id: 'Unit #315', model: 'Rivian EDV 700', battery: '42%', state: 'En Route (Urban Drop)', dest: 'Route ETA 22 min', color: 'text-amber-400' }
                  ].map((v) => (
                    <div key={v.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                      <div className="space-y-0.5">
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{v.id}</span>
                          <span className="text-slate-400 font-normal">· {v.model}</span>
                        </div>
                        <div className="text-slate-400 text-[11px]">{v.state} · {v.dest}</div>
                      </div>
                      <div className="text-right">
                        <div className={`font-mono-tabular font-bold ${v.color}`}>{v.battery}</div>
                        <div className="text-[10px] text-slate-500 uppercase">SoC</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="relative h-36 rounded-xl overflow-hidden border border-slate-800">
                  <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">Depot Peak Shaving & Vehicle-to-Grid (V2G) Ready</span>
                    <span className="text-blue-400 font-mono-tabular">12,400+ Connected Vehicles</span>
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div className="flex flex-wrap gap-2">
                {highlights.map((h) => (
                  <span key={h} className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-blue-400" /> {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Metric counter footer */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800/80">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-2xl sm:text-3xl font-bold text-white font-mono-tabular">
                  <AnimatedCounter value={m.value} />
                </div>
                <div className="text-xs text-slate-400 mt-1">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Fallback return for standard layout
  return (
    <section className="relative bg-white py-16 lg:py-24 border-b border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-xs font-semibold text-slate-500">{activeTemplate.kicker}</p>
          <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold tracking-tight leading-[1.08] text-slate-950">
            {activeTemplate.headline}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">{activeTemplate.subheadline}</p>

          <button
            type="button"
            onClick={() => onOpenQuote(activeTemplate.name)}
            className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{activeTemplate.ctaText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="relative h-72 rounded-2xl overflow-hidden border border-slate-200 shadow-xl">
            <img src={heroImg} alt={activeTemplate.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {metrics.map((m) => (
              <div key={m.label} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xl font-bold text-slate-950"><AnimatedCounter value={m.value} /></div>
                <div className="text-[11px] text-slate-500">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
