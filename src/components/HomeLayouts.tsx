import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Play,
  Check,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  Loader2,
  Shield,
  TrendingUp,
  Layers,
  Cpu,
  Sliders
} from 'lucide-react';
import {
  HomepageTemplate,
  BusinessCategoryOption,
  SiteSettings,
  ThemeOptions,
  Service,
  Project,
  PricingPackage,
  TeamMember,
  Testimonial,
  Career,
  BlogPost,
  FAQ
} from '../types';
import { siteImages, brandPartners } from '../data/mockData';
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
import { ExtendedHeroLayouts } from './ExtendedHeroLayouts';
import { DemoFacilitiesSection } from './DemoFacilitiesSection';
import { VRDeskHomeView } from './VRDeskHomeView';

interface HomeLayoutsProps {
  activeTemplate: HomepageTemplate;
  navigationMode: 'multi' | 'single';
  onNavigatePage: (route: string) => void;
  businessCategories: BusinessCategoryOption[];
  settings: SiteSettings;
  themeOptions: ThemeOptions;
  services: Service[];
  projects: Project[];
  pricing: PricingPackage[];
  team: TeamMember[];
  testimonials: Testimonial[];
  careers: Career[];
  blogPosts: BlogPost[];
  faqs: FAQ[];
  onOpenQuote: (serviceName?: string) => void;
}

const DELIVERY_STEPS = [
  {
    code: '01',
    title: '14-Day Discovery & Unit-Cost Audit',
    cadence: 'Weeks 1–2',
    detail: 'Audit legacy compute waste, manual spreadsheet bottlenecks, and compliance perimeter gaps with principal architects.'
  },
  {
    code: '02',
    title: 'Architecture Blueprint & ROI Contract',
    cadence: 'Weeks 3–4',
    detail: 'Approve data schemas, Terraform IaC boundaries, and exact margin lift targets before production builds begin.'
  },
  {
    code: '03',
    title: 'Iterative Production Sprints',
    cadence: 'Weeks 5–8',
    detail: 'Ship tested web applications, ERP webhooks, and schema-validated AI workflows weekly to isolated staging.'
  },
  {
    code: '04',
    title: 'Zero-Downtime Launch & 24/7 SLA',
    cadence: 'Week 9+',
    detail: '100% repository & IP handover paired with continuous SOC2 monitoring and <15 minute critical escalation.'
  }
];

export const HomeLayouts: React.FC<HomeLayoutsProps> = ({
  activeTemplate,
  navigationMode,
  onNavigatePage,
  businessCategories,
  settings,
  themeOptions,
  services,
  projects,
  pricing,
  team,
  testimonials,
  careers,
  blogPosts,
  faqs,
  onOpenQuote
}) => {
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [businessSlide, setBusinessSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [selectedCapabilityIdx, setSelectedCapabilityIdx] = useState(0);
  const [activeSprintIdx, setActiveSprintIdx] = useState(0);

  // Interactive ROI & Automation Savings Simulator state
  const [roiTeamSize, setRoiTeamSize] = useState(85);
  const [roiWeeklyHours, setRoiWeeklyHours] = useState(110);
  const [roiScope, setRoiScope] = useState<'AI Workflow Automation' | 'Cloud FinOps & Infra' | 'Financial Ledger Sync'>('AI Workflow Automation');

  // Inline Risk & Estimate Form state
  const [riskQuote, setRiskQuote] = useState({
    name: '',
    email: '',
    coverageType: activeTemplate.highlights?.[0] || 'Cyber & Data Liability',
    headcount: '50 - 250 Employees'
  });
  const [riskSubmitting, setRiskSubmitting] = useState(false);
  const [riskSent, setRiskSent] = useState(false);

  // Reset interactive indices cleanly when template changes
  useEffect(() => {
    setBusinessSlide(0);
    setSelectedCapabilityIdx(0);
    setActiveSprintIdx(0);
    setRiskQuote((prev) => ({
      ...prev,
      coverageType: activeTemplate.highlights?.[0] || 'Cyber & Data Liability'
    }));
  }, [activeTemplate.id, activeTemplate.highlights]);

  // Smooth auto-advance on carousel-enterprise hero variant
  useEffect(() => {
    if (activeTemplate.layoutVariant !== 'carousel-enterprise' || carouselPaused) return;
    const timer = setInterval(() => {
      setBusinessSlide((prev) => (prev === 1 ? 0 : 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [activeTemplate.layoutVariant, carouselPaused]);

  const handleRiskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRiskSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: riskQuote.name,
          email: riskQuote.email,
          service: `${activeTemplate.name} (${riskQuote.coverageType})`,
          budget: riskQuote.headcount,
          message: `Inline estimate request from ${activeTemplate.name} homepage.`
        })
      });
      if (res.ok) {
        setRiskSent(true);
        setRiskQuote({
          name: '',
          email: '',
          coverageType: activeTemplate.highlights?.[0] || 'Cyber & Data Liability',
          headcount: '50 - 250 Employees'
        });
        setTimeout(() => setRiskSent(false), 4000);
      }
    } finally {
      setRiskSubmitting(false);
    }
  };

  const handleSecondaryAction = (fallbackAnchor: string, targetRoute: string) => {
    if (navigationMode === 'multi') {
      onNavigatePage(targetRoute);
      return;
    }
    const el = document.getElementById(fallbackAnchor);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const variant = activeTemplate.layoutVariant;
  const heroImg = activeTemplate.heroImage || siteImages.heroConsulting;
  const metrics = activeTemplate.metrics?.length ? activeTemplate.metrics : [
    { value: '450+', label: 'Engagements' },
    { value: '98%', label: 'Retention' },
    { value: '35+', label: 'Principals' },
    { value: '24', label: 'Awards' }
  ];
  const highlights = activeTemplate.highlights?.length ? activeTemplate.highlights : [
    'Production Systems Architecture',
    'Financial & Margin Advisory',
    '24/7 SLA Managed Delivery'
  ];

  const activeHighlight = highlights[selectedCapabilityIdx] || highlights[0];
  const scopeMultiplier =
    roiScope === 'AI Workflow Automation' ? 1.18 : roiScope === 'Cloud FinOps & Infra' ? 1.08 : 1.12;
  const reclaimedHoursYear = Math.round(roiWeeklyHours * 50 * 0.72);
  const annualSavingsUsd = Math.round((reclaimedHoursYear * 82 + roiTeamSize * 460) * scopeMultiplier);
  const paybackWeeks = Math.max(4, Math.min(14, Math.round(18 - annualSavingsUsd / 45000)));

  const carouselSlides = [
    {
      kicker: activeTemplate.kicker,
      headline: activeTemplate.headline,
      description: activeTemplate.subheadline,
      image: heroImg,
      cta: activeTemplate.ctaText
    },
    {
      kicker: `${activeTemplate.number} · Venture Acceleration`,
      headline: `Scale ${activeTemplate.industry} Workflows With Predictable ROI`,
      description: 'Replace fragmented manual tooling with audited enterprise software, financial telemetry, and 99.99% uptime.',
      image: siteImages.caseStudyEnterprise,
      cta: 'Schedule Briefing'
    }
  ];

  const sec = activeTemplate.sections || {
    businessCategories: true,
    about: true,
    services: true,
    projects: true,
    pricing: true,
    team: true,
    testimonials: true,
    careers: true,
    blog: true,
    faq: true,
    contact: true
  };

  const isFloatPreset =
    activeTemplate.animationPreset === 'kinetic-float' ||
    activeTemplate.animationPreset === 'stagger-wave';

  const revealVariant: 'up' | 'scale' | 'slide-left' | 'slide-right' =
    activeTemplate.animationPreset === 'editorial-glide'
      ? 'slide-right'
      : activeTemplate.animationPreset === 'stagger-wave'
      ? 'slide-left'
      : activeTemplate.animationPreset === 'kinetic-float'
      ? 'scale'
      : 'up';

  const heroMotionClass =
    activeTemplate.animationPreset === 'kinetic-float'
      ? 'animate-float-slow'
      : activeTemplate.animationPreset === 'stagger-wave'
      ? 'animate-wave-bob'
      : activeTemplate.animationPreset === 'editorial-glide'
      ? 'animate-drift-x'
      : 'animate-breathe-scale';

  const coreHeroVariants = [
    'split-video',
    'editorial-center',
    'risk-estimator',
    'dual-gallery',
    'carousel-enterprise',
    'tech-bento'
  ];

  if (variant === 'vrdesk-startup') {
    return (
      <VRDeskHomeView
        activeTemplate={activeTemplate}
        services={services}
        pricing={pricing}
        projects={projects}
        testimonials={testimonials}
        faqs={faqs}
        settings={settings}
        onNavigatePage={onNavigatePage}
        onOpenQuote={onOpenQuote}
      />
    );
  }

  return (
    <div key={activeTemplate.id} className="animate-workshop-hero">
      {/* ============================================================
          LAYOUT VARIANT 1: SPLIT VIDEO + HERITAGE + PROGRESS BAND
      ============================================================ */}
      {variant === 'split-video' && (
        <>
          <section className="relative bg-[#FAFBFD] brand-ambient-glow border-b border-slate-200/80 py-14 lg:py-24 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <p className="text-xs font-semibold tracking-wider text-slate-500">
                    {activeTemplate.kicker} · Est. {settings.foundedYear}
                  </p>
                  <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
                    {activeTemplate.headline}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                    {activeTemplate.subheadline}
                  </p>

                  {/* Interactive Practice Focus Selector + Dynamic Capability Brief */}
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-wrap gap-2">
                      {highlights.map((item, idx) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSelectedCapabilityIdx(idx)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 cursor-pointer ${
                            selectedCapabilityIdx === idx
                              ? 'bg-slate-950 text-white border-slate-950 shadow-xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>

                    <div
                      key={activeHighlight}
                      className="animate-workshop-hero p-3.5 rounded-xl bg-white border border-slate-200/90 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-950">{activeHighlight}</span>
                        <span className="text-slate-500 ml-2">· Principal Pod Blueprint</span>
                      </div>
                      <div className="font-mono-tabular text-slate-700">
                        SLA: &lt;4h · Avg Ship: 6 Wks
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenQuote(`${activeTemplate.name} — ${activeHighlight}`)}
                      className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>{activeTemplate.ctaText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoModalOpen(true)}
                      className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Play className="w-4 h-4 brand-text" />
                      <span>{activeTemplate.secondaryCtaText}</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div
                    className={`relative h-80 lg:h-full min-h-[380px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 group shadow-lg ${heroMotionClass}`}
                  >
                    <img
                      src={heroImg}
                      alt={activeTemplate.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 text-white grid grid-cols-2 gap-4">
                      {metrics.slice(0, 2).map((m) => (
                        <div key={m.label} className="bg-slate-950/55 backdrop-blur-xs border border-white/10 rounded-xl p-3.5">
                          <div className="text-xs text-slate-300">{m.label}</div>
                          <div className="text-2xl font-bold mt-0.5">
                            <AnimatedCounter value={m.value} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-14 pt-8 border-t border-slate-200 flex flex-wrap items-center justify-between gap-6">
                <span className="text-xs font-medium text-slate-500">
                  {activeTemplate.trustNote || 'Trusted by corporate partner teams'}
                </span>
                <div className="flex flex-wrap items-center gap-8">
                  {brandPartners.map((bp, idx) => (
                    <div
                      key={bp.code}
                      className="flex items-center gap-2 text-slate-600 font-semibold text-sm hover:text-slate-950 transition-colors"
                      style={{ transitionDelay: `${idx * 40}ms` }}
                    >
                      <span className="w-7 h-7 rounded-md bg-slate-200/80 text-slate-800 text-xs font-bold flex items-center justify-center">
                        {bp.code}
                      </span>
                      <span>{bp.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <Reveal>
            <section className="py-16 bg-slate-950 text-white border-b border-slate-900">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-6 space-y-4">
                  <p className="text-xs font-semibold text-blue-400">Practice Performance</p>
                  <h2 className="text-3xl font-bold tracking-tight">
                    Structured execution across {activeTemplate.industry.toLowerCase()}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                    {settings.description}
                  </p>
                </div>
                <div className="lg:col-span-6 space-y-5">
                  {highlights.map((label, idx) => {
                    const pct = 86 + ((idx * 4) % 10);
                    return (
                      <div key={label} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-slate-200">{label}</span>
                          <span className="font-mono-tabular text-blue-400">{pct}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full brand-bg rounded-full animate-progress-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </Reveal>
        </>
      )}

      {/* ============================================================
          LAYOUT VARIANT 2: EDITORIAL CENTER + 4-COL MATRIX
      ============================================================ */}
      {variant === 'editorial-center' && (
        <section className="relative bg-white brand-ambient-glow border-b border-slate-200/80 pt-14 pb-20 lg:pt-20 lg:pb-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                {activeTemplate.kicker}
              </p>
              <h1 className="text-[clamp(2.25rem,4.2vw,3.75rem)] font-bold text-slate-950 tracking-tight leading-[1.08] mx-auto">
                {activeTemplate.headline}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {activeTemplate.subheadline}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenQuote(activeTemplate.name)}
                  className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{activeTemplate.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSecondaryAction('projects', '/projects')}
                  className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {activeTemplate.secondaryCtaText}
                </button>
              </div>
            </div>

            <div className="relative h-72 sm:h-96 lg:h-[440px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 group shadow-lg">
              <img
                src={heroImg}
                alt={activeTemplate.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-white">
                {metrics.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className={`bg-slate-950/65 backdrop-blur-xs border border-white/15 rounded-lg p-3.5 transition-transform duration-300 hover:-translate-y-1 ${
                      isFloatPreset && idx % 2 === 1 ? 'animate-float-alt' : ''
                    }`}
                  >
                    <div className="text-2xl font-bold">
                      <AnimatedCounter value={stat.value} />
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
              {[
                { icon: TrendingUp, num: '01.', title: highlights[0] || 'Strategy Alignment', desc: 'Restructure unit economics and multi-region execution.' },
                { icon: Cpu, num: '02.', title: highlights[1] || 'Workflow Systems', desc: 'Eliminate manual handoffs across ERP and finance tools.' },
                { icon: Shield, num: '03.', title: highlights[2] || 'Governance & SLA', desc: 'Enforce compliance and audit readiness across entities.' },
                { icon: Layers, num: '04.', title: 'Dedicated Principals', desc: 'Direct senior architect involvement every sprint.' }
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.num} delayMs={idx * 60}>
                    <div className="card-dynamic p-6 rounded-xl border border-slate-200 bg-[#FAFBFD] space-y-3 h-full">
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-xs font-semibold text-slate-500">{item.num}</span>
                        <Icon className="w-4 h-4 brand-text" />
                      </div>
                      <h3 className="text-base font-bold text-slate-950">{item.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          LAYOUT VARIANT 3: RISK & COMPLIANCE + INLINE QUOTE ESTIMATOR
      ============================================================ */}
      {variant === 'risk-estimator' && (
        <>
          <section className="relative bg-[#FAFBFD] brand-ambient-glow border-b border-slate-200/80 py-14 lg:py-24 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <p className="text-xs font-semibold tracking-wider text-slate-500">
                    {activeTemplate.kicker}
                  </p>
                  <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
                    {activeTemplate.headline}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                    {activeTemplate.subheadline}
                  </p>
                  <div className="space-y-2.5 pt-1">
                    {highlights.map((point) => (
                      <div key={point} className="flex items-center gap-2.5 text-sm text-slate-700">
                        <Check className="w-4 h-4 brand-text shrink-0" />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById('risk-estimator');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>{activeTemplate.ctaText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div
                    className={`relative h-80 lg:h-full min-h-[380px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 group shadow-lg ${heroMotionClass}`}
                  >
                    <img
                      src={heroImg}
                      alt={activeTemplate.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 gap-4 text-white">
                      {metrics.slice(0, 2).map((m) => (
                        <div key={m.label} className="bg-slate-950/55 backdrop-blur-xs border border-white/10 rounded-xl p-3.5">
                          <div className="text-2xl font-bold">
                            <AnimatedCounter value={m.value} />
                          </div>
                          <div className="text-xs text-slate-300">{m.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <Reveal>
            <section id="risk-estimator" className="py-20 bg-slate-950 text-white border-b border-slate-900">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <p className="text-xs font-semibold text-blue-400">Compliance & Coverage Assessment</p>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    Quantified compliance posture before external audits
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {activeTemplate.subheadline}
                  </p>
                  <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-800">
                    {metrics.slice(0, 3).map((m) => (
                      <div key={m.label}>
                        <div className="text-2xl font-bold">
                          <AnimatedCounter value={m.value} />
                        </div>
                        <div className="text-xs text-slate-400">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 bg-white text-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-800">
                  <h3 className="text-lg font-bold text-slate-950">Instant Scope & Risk Estimate</h3>
                  <p className="text-xs text-slate-500 mt-1 mb-5">
                    Submit your organization size and focus area for a tailored readiness brief.
                  </p>

                  {riskSent ? (
                    <div className="py-10 text-center space-y-2 animate-workshop-scale">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                      <h4 className="text-base font-bold text-slate-950">Estimate Request Saved</h4>
                      <p className="text-xs text-slate-600">Our advisory team will follow up within 1 business day.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleRiskSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                          <input
                            type="text"
                            required
                            value={riskQuote.name}
                            onChange={(e) => setRiskQuote({ ...riskQuote, name: e.target.value })}
                            placeholder="Jordan Taylor"
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Corporate Email</label>
                          <input
                            type="email"
                            required
                            value={riskQuote.email}
                            onChange={(e) => setRiskQuote({ ...riskQuote, email: e.target.value })}
                            placeholder="jordan@company.com"
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Focus Area</label>
                          <select
                            value={riskQuote.coverageType}
                            onChange={(e) => setRiskQuote({ ...riskQuote, coverageType: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                          >
                            {highlights.map((h) => (
                              <option key={h}>{h}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Team Size</label>
                          <select
                            value={riskQuote.headcount}
                            onChange={(e) => setRiskQuote({ ...riskQuote, headcount: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                          >
                            <option>10 - 50 Employees</option>
                            <option>50 - 250 Employees</option>
                            <option>250 - 1,000 Employees</option>
                            <option>1,000+ Enterprise</option>
                          </select>
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={riskSubmitting}
                        className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {riskSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>{riskSubmitting ? 'Submitting...' : activeTemplate.ctaText}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </section>
          </Reveal>
        </>
      )}

      {/* ============================================================
          LAYOUT VARIANT 4: DARK DUAL-GALLERY AGENCY
      ============================================================ */}
      {variant === 'dual-gallery' && (
        <section className="bg-slate-950 text-white py-16 lg:py-24 border-b border-slate-900 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <p className="text-xs font-semibold text-blue-400">
                  {activeTemplate.kicker}
                </p>
                <h1 className="text-[clamp(2.25rem,4.2vw,3.75rem)] font-bold tracking-tight leading-[1.08]">
                  {activeTemplate.headline}
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>

                <div className="flex flex-wrap gap-2">
                  {highlights.map((item, idx) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setSelectedCapabilityIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        selectedCapabilityIdx === idx
                          ? 'bg-white text-slate-950 border-white'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenQuote(`${activeTemplate.name} — ${activeHighlight}`)}
                    className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>{activeTemplate.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSecondaryAction('projects', '/projects')}
                    className="btn-dynamic px-5 py-3 rounded-lg border border-slate-700 hover:bg-slate-900 text-slate-200 text-sm font-semibold cursor-pointer"
                  >
                    {activeTemplate.secondaryCtaText}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-center">
                <div className="animate-float-slow rounded-xl overflow-hidden border border-slate-800 bg-slate-900 h-64 sm:h-80 group">
                  <img
                    src={heroImg}
                    alt={activeTemplate.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="animate-wave-bob rounded-xl overflow-hidden border border-slate-800 bg-slate-900 h-64 sm:h-80 group sm:translate-y-4">
                  <img
                    src={siteImages.caseStudyEnterprise}
                    alt="Enterprise Systems Delivery"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </div>

            <div className="mt-14 pt-8 border-t border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
              {metrics.map((m) => (
                <div key={m.label}>
                  <div className="text-3xl font-bold text-white">
                    <AnimatedCounter value={m.value} />
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          LAYOUT VARIANT 5: INTERACTIVE CAROUSEL ENTERPRISE (AUTO-ADVANCE + HOVER PAUSE)
      ============================================================ */}
      {variant === 'carousel-enterprise' && (
        <section
          className="relative bg-[#FAFBFD] brand-ambient-glow border-b border-slate-200/80 py-14 lg:py-24 overflow-hidden"
          onMouseEnter={() => setCarouselPaused(true)}
          onMouseLeave={() => setCarouselPaused(false)}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div
                key={`slide-text-${businessSlide}`}
                className="animate-workshop-hero lg:col-span-6 flex flex-col justify-between space-y-8"
              >
                <div className="space-y-5">
                  <p className="text-xs font-semibold tracking-wider text-slate-500">
                    {carouselSlides[businessSlide].kicker}
                  </p>
                  <h1 className="text-[clamp(2.25rem,4vw,3.65rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
                    {carouselSlides[businessSlide].headline}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                    {carouselSlides[businessSlide].description}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenQuote(activeTemplate.name)}
                      className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>{carouselSlides[businessSlide].cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSecondaryAction('pricing', '/pricing')}
                      className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      {activeTemplate.secondaryCtaText}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBusinessSlide((prev) => (prev === 0 ? 1 : 0))}
                      aria-label="Previous slide"
                      className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBusinessSlide((prev) => (prev === 1 ? 0 : 1))}
                      aria-label="Next slide"
                      className="p-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-xs font-mono-tabular text-slate-500">
                    Slide 0{businessSlide + 1} / 02
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div
                  key={`slide-img-${businessSlide}`}
                  className="animate-workshop-scale relative h-80 lg:h-full min-h-[380px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 group shadow-lg"
                >
                  <img
                    src={carouselSlides[businessSlide].image}
                    alt={carouselSlides[businessSlide].headline}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 gap-4 text-white">
                    {metrics.slice(0, 2).map((m) => (
                      <div key={m.label} className="bg-slate-950/55 backdrop-blur-xs border border-white/10 rounded-xl p-3.5">
                        <div className="text-2xl font-bold">
                          <AnimatedCounter value={m.value} />
                        </div>
                        <div className="text-xs text-slate-300">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          LAYOUT VARIANT 6: TECH & AI BENTO STUDIO
      ============================================================ */}
      {variant === 'tech-bento' && (
        <section className="relative bg-white brand-ambient-glow border-b border-slate-200/80 py-14 lg:py-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                <p className="text-xs font-semibold tracking-wider text-slate-500">
                  {activeTemplate.kicker}
                </p>
                <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] font-bold text-slate-950 tracking-tight leading-[1.08]">
                  {activeTemplate.headline}
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  {activeTemplate.subheadline}
                </p>

                {/* Interactive Practice Focus Selector + Live Stage */}
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {highlights.map((item, idx) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSelectedCapabilityIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 cursor-pointer ${
                          selectedCapabilityIdx === idx
                            ? 'bg-slate-950 text-white border-slate-950 shadow-xs'
                            : 'bg-[#FAFBFD] text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  <div
                    key={activeHighlight}
                    className="animate-workshop-hero p-3.5 rounded-xl bg-[#FAFBFD] border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-semibold text-slate-950">{activeHighlight}</span>
                    <span className="font-mono-tabular brand-text">Full IP Transfer · Weekly Telemetry</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenQuote(`${activeTemplate.name} — ${activeHighlight}`)}
                    className="btn-dynamic px-6 py-3 rounded-lg brand-bg text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>{activeTemplate.ctaText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSecondaryAction('services', '/services')}
                    className="btn-dynamic px-5 py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    {activeTemplate.secondaryCtaText}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div
                  className={`relative h-80 lg:h-full min-h-[380px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 group shadow-lg ${heroMotionClass}`}
                >
                  <img
                    src={heroImg}
                    alt={activeTemplate.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 text-white grid grid-cols-2 gap-4">
                    {metrics.slice(0, 2).map((m) => (
                      <div key={m.label} className="bg-slate-950/55 backdrop-blur-xs border border-white/10 rounded-xl p-3.5">
                        <div className="text-xs text-slate-300">{m.label}</div>
                        <div className="text-2xl font-bold mt-0.5">
                          <AnimatedCounter value={m.value} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
              {metrics.map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-950">
                    <AnimatedCounter value={stat.value} />
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          LAYOUT VARIANTS 7–19: BESPOKE SECTOR-SPECIFIC INTERACTIVE HEROES
      ============================================================ */}
      {!coreHeroVariants.includes(variant) && (
        <ExtendedHeroLayouts
          activeTemplate={activeTemplate}
          foundedYear={settings.foundedYear}
          onOpenQuote={onOpenQuote}
          onSecondaryAction={handleSecondaryAction}
        />
      )}

      {/* ============================================================
          INTERACTIVE ENGAGEMENT BENCHMARK & ROI SIMULATOR (ALL HOMEPAGES)
      ============================================================ */}
      <Reveal variant={revealVariant}>
        <section className="py-16 lg:py-20 bg-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Interactive 4-Stage Sprint Governance */}
            <div className="lg:col-span-6 flex flex-col justify-between bg-[#FAFBFD] border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold brand-text">Interactive Delivery Blueprint</p>
                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
                  From discovery audit to production launch
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DELIVERY_STEPS.map((st, idx) => (
                  <button
                    key={st.code}
                    type="button"
                    onClick={() => setActiveSprintIdx(idx)}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      activeSprintIdx === idx
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className={`text-[11px] font-mono-tabular ${activeSprintIdx === idx ? 'text-blue-400' : 'brand-text'}`}>
                      Phase {st.code}
                    </div>
                    <div className="text-xs font-semibold truncate mt-0.5">{st.cadence}</div>
                  </button>
                ))}
              </div>

              <div
                key={DELIVERY_STEPS[activeSprintIdx].code}
                className="animate-workshop-hero bg-white border border-slate-200 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold brand-text">Phase {DELIVERY_STEPS[activeSprintIdx].code}</span>
                  <span className="font-mono-tabular">{DELIVERY_STEPS[activeSprintIdx].cadence}</span>
                </div>
                <h3 className="text-base font-bold text-slate-950">
                  {DELIVERY_STEPS[activeSprintIdx].title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {DELIVERY_STEPS[activeSprintIdx].detail}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => onNavigatePage('/process')}
                  className="font-semibold text-slate-900 hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <span>Explore full methodology</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePage('/security')}
                  className="text-slate-600 hover:text-slate-950 hover:underline cursor-pointer"
                >
                  SOC2 & SLA Controls
                </button>
              </div>
            </div>

            {/* Right: Real-Time ROI & Automation Impact Simulator */}
            <div className="lg:col-span-6 bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-blue-400">Live ROI Simulator</p>
                  <h2 className="text-2xl font-bold tracking-tight mt-1">
                    Project your annual operating savings
                  </h2>
                </div>
                <Sliders className="w-5 h-5 text-blue-400 shrink-0 mt-1" />
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {(['AI Workflow Automation', 'Cloud FinOps & Infra', 'Financial Ledger Sync'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setRoiScope(mode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        roiScope === mode
                          ? 'bg-white text-slate-950 border-white'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Operating Team Size</span>
                      <span className="font-mono-tabular font-semibold">{roiTeamSize} staff</span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={500}
                      step={5}
                      value={roiTeamSize}
                      onChange={(e) => setRoiTeamSize(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">Manual Hours / Week</span>
                      <span className="font-mono-tabular font-semibold">{roiWeeklyHours} hrs</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={400}
                      step={10}
                      value={roiWeeklyHours}
                      onChange={(e) => setRoiWeeklyHours(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800">
                <div>
                  <div className="text-[11px] text-slate-400">Est. Annual Savings</div>
                  <div className="text-xl sm:text-2xl font-bold font-mono-tabular text-white mt-0.5">
                    ${annualSavingsUsd.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Hours Reclaimed / Yr</div>
                  <div className="text-xl sm:text-2xl font-bold font-mono-tabular text-blue-400 mt-0.5">
                    {reclaimedHoursYear.toLocaleString()}h
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Payback Horizon</div>
                  <div className="text-xl sm:text-2xl font-bold font-mono-tabular text-emerald-400 mt-0.5">
                    {paybackWeeks} Wks
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenQuote(
                    `${roiScope} (${roiTeamSize} staff, ${roiWeeklyHours}h/wk · Est $${annualSavingsUsd.toLocaleString()}/yr savings)`
                  )
                }
                className="btn-dynamic w-full py-2.5 rounded-lg brand-bg text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Lock In ROI Blueprint & Request Audit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Interactive Executive Facilities Suite (Readiness Audit, Stack Connectors, Sprint Planner, Global Desks) */}
      {themeOptions.showFacilities !== false && (
        <Reveal variant={revealVariant}>
          <DemoFacilitiesSection
            activeTemplate={activeTemplate}
            onOpenQuote={onOpenQuote}
            onNavigatePage={onNavigatePage}
          />
        </Reveal>
      )}

      {/* Interactive Dynamic Business Categories & Options Showcase */}
      {sec.businessCategories !== false && (
        <BusinessCategoriesSection
          categories={businessCategories}
          onOpenQuote={onOpenQuote}
          onNavigatePage={onNavigatePage}
        />
      )}

      {/* Modular Configurable Sections with Dynamic Scroll Reveals */}
      {sec.services && (
        <Reveal variant={revealVariant}>
          <ServicesSection onSelectService={(s) => onOpenQuote(s)} services={services} />
        </Reveal>
      )}
      {sec.about && (
        <Reveal variant={revealVariant}>
          <AboutSection onOpenQuote={() => onOpenQuote()} settings={settings} />
        </Reveal>
      )}
      {sec.projects && (
        <Reveal variant={revealVariant}>
          <ProjectsSection onOpenQuote={() => onOpenQuote()} projects={projects} />
        </Reveal>
      )}
      {sec.pricing && themeOptions.showPricing && (
        <Reveal variant={revealVariant}>
          <PricingSection onSelectPlan={(p) => onOpenQuote(p)} packages={pricing} />
        </Reveal>
      )}
      {sec.team && (
        <Reveal variant={revealVariant}>
          <TeamSection team={team} />
        </Reveal>
      )}
      {sec.testimonials && (
        <Reveal variant={revealVariant}>
          <TestimonialsSection testimonials={testimonials} />
        </Reveal>
      )}
      {sec.careers && themeOptions.showCareers && (
        <Reveal variant={revealVariant}>
          <CareersSection careers={careers} />
        </Reveal>
      )}
      {sec.blog && (
        <Reveal variant={revealVariant}>
          <BlogSection posts={blogPosts} />
        </Reveal>
      )}
      {sec.faq && (
        <Reveal variant={revealVariant}>
          <FAQSection faqs={faqs} />
        </Reveal>
      )}
      {sec.contact && (
        <Reveal variant={revealVariant}>
          <ContactSection settings={settings} />
        </Reveal>
      )}

      {/* Video Briefing Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="animate-workshop-scale w-full max-w-2xl bg-slate-900 text-white rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold">{activeTemplate.name} · Executive Overview</h3>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                aria-label="Close briefing"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <div className="relative h-64 rounded-xl overflow-hidden border border-slate-800">
                <img
                  src={siteImages.aboutWorkshop}
                  alt="Executive Briefing Preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/55 flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <p className="text-xs font-semibold text-blue-400">{settings.brandName}</p>
                  <h4 className="text-xl font-bold max-w-md">{activeTemplate.headline}</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setVideoModalOpen(false);
                      onOpenQuote(activeTemplate.name);
                    }}
                    className="btn-dynamic px-5 py-2.5 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                  >
                    Book Live Walkthrough
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
