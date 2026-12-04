import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  Plug,
  ShieldCheck,
  SlidersHorizontal
} from 'lucide-react';
import { HomepageTemplate } from '../types';
import { AnimatedCounter } from './MotionPrimitives';

interface DemoFacilitiesSectionProps {
  activeTemplate: HomepageTemplate;
  onOpenQuote: (serviceName?: string) => void;
  onNavigatePage: (route: string) => void;
}

type FacilityTab = 'diagnostic' | 'integrations' | 'timeline' | 'regional';

const STACK_CONNECTORS = [
  {
    id: 'netsuite',
    name: 'NetSuite & SAP ERP',
    group: 'Finance',
    cadence: 'Real-Time Webhook',
    setup: '10 Days',
    summary: 'Automated general ledger sync, invoice reconciliation, and multi-entity consolidation without manual CSV exports.'
  },
  {
    id: 'aws-gcp',
    name: 'AWS & Google Cloud',
    group: 'Cloud',
    cadence: 'Terraform IaC',
    setup: '7 Days',
    summary: 'Cross-account FinOps telemetry, automated right-sizing policies, and zero-downtime Kubernetes rollouts.'
  },
  {
    id: 'stripe',
    name: 'Stripe Billing & Treasury',
    group: 'Finance',
    cadence: '< 200ms Event',
    setup: '5 Days',
    summary: 'Usage-based metering, automated revenue recognition, and multi-currency subscription dunning hooks.'
  },
  {
    id: 'snowflake',
    name: 'Snowflake & BigQuery',
    group: 'Data & AI',
    cadence: 'Streaming CDC',
    setup: '12 Days',
    summary: 'Zero-ETL operational warehouse sync feeding board-level margin and predictive cohort models.'
  },
  {
    id: 'okta',
    name: 'Okta & Microsoft Entra ID',
    group: 'Security',
    cadence: 'SAML 2.0 / OIDC',
    setup: '3 Days',
    summary: 'Enterprise single sign-on, SCIM directory auto-deprovisioning, and hardware-key admin enforcement.'
  },
  {
    id: 'llm-vpc',
    name: 'Private VPC LLM Pipelines',
    group: 'Data & AI',
    cadence: 'Isolated VPC',
    setup: '14 Days',
    summary: 'Schema-validated contract and document extraction pipelines with zero external data retention.'
  }
];

const REGIONAL_DESKS = [
  {
    city: 'New York (HQ)',
    tz: 'America/New_York',
    hours: '08:00 – 18:00 EST',
    lead: 'Enterprise Finance & SaaS',
    sla: '< 15m Priority SLA'
  },
  {
    city: 'London (EMEA)',
    tz: 'Europe/London',
    hours: '08:30 – 18:00 GMT',
    lead: 'Cross-Border Legal & Risk',
    sla: '< 15m Priority SLA'
  },
  {
    city: 'Berlin (DACH)',
    tz: 'Europe/Berlin',
    hours: '09:00 – 18:30 CET',
    lead: 'Cybersecurity & FinOps',
    sla: '< 15m Priority SLA'
  },
  {
    city: 'Singapore (APAC)',
    tz: 'Asia/Singapore',
    hours: '09:00 – 18:30 SGT',
    lead: 'Supply Chain & Cloud Infra',
    sla: '< 15m Priority SLA'
  }
];

export const DemoFacilitiesSection: React.FC<DemoFacilitiesSectionProps> = ({
  activeTemplate,
  onOpenQuote,
  onNavigatePage
}) => {
  const [activeTab, setActiveTab] = useState<FacilityTab>('diagnostic');

  // Diagnostic Assessment State
  const [checks, setChecks] = useState<Record<number, boolean>>({
    0: true,
    1: false,
    2: true,
    3: false,
    4: false
  });

  // Integrations Explorer State
  const [selectedStackId, setSelectedStackId] = useState(STACK_CONNECTORS[0].id);
  const [stackFilter, setStackFilter] = useState('All');

  // Timeline Planner State
  const [horizonWeeks, setHorizonWeeks] = useState<4 | 8 | 12>(8);
  const [squadSize, setSquadSize] = useState<'core' | 'dual' | 'enterprise'>('core');

  // Regional Hub State + Live Local Clock
  const [selectedCity, setSelectedCity] = useState(REGIONAL_DESKS[0].city);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  const diagnosticItems = [
    ...(activeTemplate.highlights || []).slice(0, 3),
    'Automated Security & Audit Telemetry',
    'Unified Multi-System API & ERP Sync'
  ];

  const completedCount = diagnosticItems.filter((_, idx) => checks[idx]).length;
  const maturityPct = Math.round((completedCount / diagnosticItems.length) * 100);
  const selectedConnector =
    STACK_CONNECTORS.find((c) => c.id === selectedStackId) || STACK_CONNECTORS[0];
  const visibleConnectors =
    stackFilter === 'All'
      ? STACK_CONNECTORS
      : STACK_CONNECTORS.filter((c) => c.group === stackFilter);

  const squadMultiplier = squadSize === 'enterprise' ? 3 : squadSize === 'dual' ? 2 : 1;
  const timelineMilestones = [
    {
      window: horizonWeeks === 4 ? 'Week 1' : 'Weeks 1–2',
      title: `${activeTemplate.industry} Discovery & Baseline Audit`,
      output: `${squadMultiplier * 2} Senior Principals Assigned`
    },
    {
      window: horizonWeeks === 4 ? 'Week 2' : horizonWeeks === 8 ? 'Weeks 3–4' : 'Weeks 3–5',
      title: 'Architecture Blueprint & Data Contracts',
      output: 'SOC2 Controls & Schema Sign-Off'
    },
    {
      window: horizonWeeks === 4 ? 'Week 3' : horizonWeeks === 8 ? 'Weeks 5–7' : 'Weeks 6–10',
      title: 'Production Engineering & Integration Sprints',
      output: `${squadMultiplier * 14} Production Milestones Shipped`
    },
    {
      window: horizonWeeks === 4 ? 'Week 4' : horizonWeeks === 8 ? 'Week 8' : 'Weeks 11–12',
      title: 'Zero-Downtime Cutover & 100% IP Handover',
      output: '24/7 SLA Telemetry Active'
    }
  ];

  const formatZoneTime = (tz: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(now);
    } catch {
      return '09:00 AM';
    }
  };

  return (
    <section className="py-16 lg:py-20 bg-[#FAFBFD] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold brand-text">
              Interactive Platform Facilities · {activeTemplate.name}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 tracking-tight">
              Configure readiness, integrations, and sprint rollout live
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-slate-200 rounded-xl">
            {(
              [
                { id: 'diagnostic', label: 'Readiness Audit', icon: SlidersHorizontal },
                { id: 'integrations', label: 'Stack Connectors', icon: Plug },
                { id: 'timeline', label: 'Sprint Planner', icon: Layers },
                { id: 'regional', label: 'Global Desks', icon: Clock }
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-slate-950 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: DIAGNOSTIC READINESS AUDIT */}
        {activeTab === 'diagnostic' && (
          <div
            key="tab-diagnostic"
            className="animate-workshop-hero grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
          >
            <div className="lg:col-span-7 space-y-4">
              <div className="text-sm font-bold text-slate-950">
                Toggle capabilities already deployed in your organization
              </div>
              <div className="space-y-2.5">
                {diagnosticItems.map((item, idx) => {
                  const checked = Boolean(checks[idx]);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setChecks((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        checked
                          ? 'bg-[#FAFBFD] border-slate-950 text-slate-950'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <span className="text-xs font-semibold">{item}</span>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                          checked ? 'brand-bg border-transparent text-white' : 'border-slate-300 bg-white'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-950 text-white rounded-xl p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="text-xs text-slate-400">Operational Maturity Index</div>
                <div className="text-4xl font-bold font-mono-tabular">
                  <AnimatedCounter value={`${maturityPct}%`} />
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full brand-bg rounded-full transition-transform duration-500 origin-left"
                    style={{ transform: `scaleX(${Math.max(0.08, maturityPct / 100)})` }}
                  />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">
                  {maturityPct >= 80
                    ? `Strong baseline. Focus next sprint on margin optimization and zero-downtime scaling for ${activeTemplate.industry}.`
                    : `Found ${diagnosticItems.length - completedCount} high-leverage modernization gaps where Workshop iT delivers measurable ROI in 6 weeks.`}
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onOpenQuote(
                      `${activeTemplate.name} Readiness Audit (${maturityPct}% baseline · ${diagnosticItems.length - completedCount} gaps)`
                    )
                  }
                  className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Request Tailored Gap Roadmap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePage('/roi-calculator')}
                  className="w-full py-2 rounded-lg border border-slate-700 hover:bg-slate-900 text-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Open Full ROI Calculator
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STACK & INTEGRATION EXPLORER */}
        {activeTab === 'integrations' && (
          <div
            key="tab-integrations"
            className="animate-workshop-hero grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"
          >
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-950">Enterprise System Connectors</span>
                <div className="flex flex-wrap gap-1">
                  {['All', 'Finance', 'Cloud', 'Data & AI', 'Security'].map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setStackFilter(grp)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                        stackFilter === grp
                          ? 'bg-slate-950 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleConnectors.map((conn) => {
                  const selected = conn.id === selectedConnector.id;
                  return (
                    <button
                      key={conn.id}
                      type="button"
                      onClick={() => setSelectedStackId(conn.id)}
                      className={`card-dynamic text-left p-4 rounded-xl border cursor-pointer transition-all ${
                        selected
                          ? 'bg-slate-950 text-white border-slate-950'
                          : 'bg-[#FAFBFD] text-slate-800 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={selected ? 'text-blue-300 font-semibold' : 'brand-text font-semibold'}>
                          {conn.group}
                        </span>
                        <span className="font-mono-tabular opacity-80">{conn.setup}</span>
                      </div>
                      <div className="text-xs font-bold mt-1">{conn.name}</div>
                      <div className={`text-[11px] mt-1 ${selected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {conn.cadence}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#FAFBFD] border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold brand-text">{selectedConnector.group}</span>
                  <span className="font-mono-tabular">Deployment: {selectedConnector.setup}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-950">{selectedConnector.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{selectedConnector.summary}</p>
                <div className="pt-2 space-y-2 text-xs text-slate-700">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 brand-text shrink-0" />
                    <span>Zero-trust scoped credentials & audit trail</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Sync protocol: {selectedConnector.cadence}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`Integration Scope: ${selectedConnector.name}`)}
                  className="btn-dynamic flex-1 py-2.5 px-4 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                >
                  Scope Integration
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePage('/integrations')}
                  className="py-2.5 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  All APIs
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: INTERACTIVE SPRINT TIMELINE PLANNER */}
        {activeTab === 'timeline' && (
          <div
            key="tab-timeline"
            className="animate-workshop-hero bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 mr-1">Launch Window:</span>
                {([4, 8, 12] as const).map((wk) => (
                  <button
                    key={wk}
                    type="button"
                    onClick={() => setHorizonWeeks(wk)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      horizonWeeks === wk ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {wk} Weeks
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 mr-1">Squad Capacity:</span>
                {(
                  [
                    { id: 'core', label: '1 Core Pod' },
                    { id: 'dual', label: '2 Parallel Pods' },
                    { id: 'enterprise', label: 'Enterprise Scale' }
                  ] as const
                ).map((sq) => (
                  <button
                    key={sq.id}
                    type="button"
                    onClick={() => setSquadSize(sq.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      squadSize === sq.id ? 'brand-bg text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {sq.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {timelineMilestones.map((m, idx) => (
                <div
                  key={`${m.window}-${idx}`}
                  className="card-dynamic p-5 rounded-xl bg-[#FAFBFD] border border-slate-200 space-y-2"
                >
                  <div className="text-xs font-mono-tabular font-bold brand-text">{m.window}</div>
                  <h4 className="text-sm font-bold text-slate-950">{m.title}</h4>
                  <p className="text-xs text-slate-600">{m.output}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="text-xs text-slate-600">
                Includes full repository handover, runbooks, and 30-day flexibility clause.
              </span>
              <button
                type="button"
                onClick={() =>
                  onOpenQuote(`${activeTemplate.name} Rollout (${horizonWeeks} Weeks · ${squadSize.toUpperCase()})`)
                }
                className="btn-dynamic px-5 py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Lock In {horizonWeeks}-Week Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: GLOBAL REGIONAL DESKS & LIVE CLOCKS */}
        {activeTab === 'regional' && (
          <div
            key="tab-regional"
            className="animate-workshop-hero grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {REGIONAL_DESKS.map((desk) => {
              const selected = desk.city === selectedCity;
              return (
                <div
                  key={desk.city}
                  onClick={() => setSelectedCity(desk.city)}
                  className={`card-dynamic p-6 rounded-2xl border cursor-pointer flex flex-col justify-between space-y-5 transition-all ${
                    selected
                      ? 'bg-slate-950 text-white border-slate-950 shadow-lg'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className={selected ? 'text-blue-300 font-semibold' : 'brand-text font-semibold'}>
                        {desk.sla}
                      </span>
                      <span className="font-mono-tabular font-bold">{formatZoneTime(desk.tz)}</span>
                    </div>
                    <h3 className="text-base font-bold">{desk.city}</h3>
                    <p className={`text-xs ${selected ? 'text-slate-300' : 'text-slate-600'}`}>{desk.lead}</p>
                    <p className={`text-[11px] font-mono-tabular ${selected ? 'text-slate-400' : 'text-slate-500'}`}>
                      Desk: {desk.hours}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenQuote(`Regional Briefing — ${desk.city} (${activeTemplate.name})`);
                    }}
                    className={`w-full py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      selected
                        ? 'brand-bg text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                    }`}
                  >
                    Route to {desk.city.split(' ')[0]} Desk
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
