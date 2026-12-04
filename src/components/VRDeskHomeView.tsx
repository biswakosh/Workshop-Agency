import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  X,
  Send,
  Calendar,
  Layers,
  Shield,
  MessageSquare,
  Globe,
  Heart,
  Rocket,
  CheckCircle2,
  FileText,
  Clock,
  Sparkles,
  Search,
  ExternalLink
} from 'lucide-react';
import {
  HomepageTemplate,
  Service,
  PricingPackage,
  Project,
  Testimonial,
  FAQ,
  SiteSettings
} from '../types';
import {
  vrdeskIndustriesCards,
  vrdeskDemoProjects,
  vrdeskDemoTestimonials
} from '../data/vrdeskData';

interface VRDeskHomeViewProps {
  activeTemplate: HomepageTemplate;
  services: Service[];
  pricing: PricingPackage[];
  projects: Project[];
  testimonials: Testimonial[];
  faqs: FAQ[];
  settings: SiteSettings;
  onNavigatePage: (route: string) => void;
  onOpenQuote: (serviceName?: string) => void;
}

export const VRDeskHomeView: React.FC<VRDeskHomeViewProps> = ({
  activeTemplate,
  services,
  pricing,
  projects,
  testimonials,
  faqs,
  settings,
  onNavigatePage,
  onOpenQuote
}) => {
  // Service detail modal state
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // Project case study modal state
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // FAQ open item state (defaults to first question open)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Testimonials carousel index
  const [testimonialSlide, setTestimonialSlide] = useState(0);

  // Fallbacks if arrays are empty
  const displayServices = services.length > 0 ? services.slice(0, 10) : [];
  const displayProjects = projects.length > 0 ? projects.slice(0, 3) : vrdeskDemoProjects;
  const displayTestimonials = testimonials.length > 0 ? testimonials.slice(0, 3) : vrdeskDemoTestimonials;
  const displayPricing = pricing.length > 0 ? pricing.slice(0, 4) : [];

  const handleNextTestimonial = () => {
    setTestimonialSlide((prev) => (prev + 1) % displayTestimonials.length);
  };

  const handlePrevTestimonial = () => {
    setTestimonialSlide((prev) => (prev === 0 ? displayTestimonials.length - 1 : prev - 1));
  };

  return (
    <div className="w-full bg-[#FAFBFD] text-slate-800">
      {/* ============================================================
          SECTION 1: HERO (SPLIT WITH REMOTE WORKSPACE VISUAL)
      ============================================================ */}
      <section className="relative bg-white border-b border-slate-200/80 pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-slate-950 tracking-tight leading-[1.12]">
                Get More Done. <br />
                Grow Your Business with Remote{' '}
                <span className="text-[#0066FF]">Virtual Assistants.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                VRDesk helps businesses worldwide save time and simplify daily operations with
                reliable remote support for administration, customer service, digital marketing,
                e-commerce, research, and business operations.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigatePage('/book-consultation')}
                  className="px-6 py-3.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <span>Hire a Virtual Assistant</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('services');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                    else onNavigatePage('/services');
                  }}
                  className="px-5 py-3.5 rounded-lg border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-slate-800 text-sm sm:text-base font-semibold transition-colors cursor-pointer"
                >
                  Explore Our Services
                </button>
              </div>

              {/* 4-Item Trust Badge Row matching mockup */}
              <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                    <Rocket className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-700 leading-tight">
                    Flexible<br /><span className="text-slate-500 font-normal">Support</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-700 leading-tight">
                    Global<br /><span className="text-slate-500 font-normal">Talent</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-700 leading-tight">
                    Secure &amp;<br /><span className="text-slate-500 font-normal">Confidential</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                    <Heart className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-700 leading-tight">
                    Dedicated<br /><span className="text-slate-500 font-normal">Support</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Hero Image + Callout Tag matching mockup */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xl bg-slate-900 group">
                <img
                  src="/images/hero_consulting.jpg"
                  alt="Remote Virtual Assistant Workspace"
                  referrerPolicy="no-referrer"
                  className="w-full h-80 sm:h-[420px] lg:h-[460px] object-cover object-top group-hover:scale-[1.02] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />

                {/* Floating Handwritten Style Badge matching mockup */}
                <div className="absolute top-6 right-6 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-xl px-4 py-2.5 shadow-lg text-slate-900 text-xs sm:text-sm font-bold tracking-tight">
                  <span className="text-blue-700">Your Remote Team.</span>
                  <br />
                  <span>Your Business Advantage.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2: OUR SERVICES (5x2 CARD GRID MATCHING MOCKUP)
      ============================================================ */}
      <section id="services" className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Our Services
            </h2>
            <p className="text-base text-slate-600">
              Comprehensive virtual assistant services to help your business thrive.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {displayServices.map((svc) => (
              <div
                key={svc.id}
                className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between space-y-4 hover:shadow-md hover:border-blue-300 transition-all group"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center group-hover:bg-[#0066FF] group-hover:text-white transition-colors">
                    {svc.slug === 'administrative-assistance' && <FileText className="w-6 h-6" />}
                    {svc.slug === 'customer-support' && <MessageSquare className="w-6 h-6" />}
                    {svc.slug === 'digital-marketing' && <Rocket className="w-6 h-6" />}
                    {svc.slug === 'content-creative' && <Sparkles className="w-6 h-6" />}
                    {svc.slug === 'ecommerce-support' && <Layers className="w-6 h-6" />}
                    {svc.slug === 'crm-sales-support' && <Globe className="w-6 h-6" />}
                    {svc.slug === 'website-cms' && <FileText className="w-6 h-6" />}
                    {svc.slug === 'bookkeeping-admin' && <Clock className="w-6 h-6" />}
                    {svc.slug === 'research-data' && <Search className="w-6 h-6" />}
                    {svc.slug === 'ai-assisted-va' && <Sparkles className="w-6 h-6" />}
                    {!svc.slug && <FileText className="w-6 h-6" />}
                  </div>

                  <h3 className="text-base font-bold text-slate-950 group-hover:text-[#0066FF] transition-colors leading-snug">
                    {svc.name}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {svc.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedService(svc)}
                    className="text-xs font-semibold text-[#0066FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: HOW IT WORKS (4 STEPS + REMOTE CALL FRAME)
      ============================================================ */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              How It Works
            </h2>
            <p className="text-base text-slate-600">
              Get started in four simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* 4 Steps Flow */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                {
                  step: '1',
                  title: 'Tell Us What You Need',
                  desc: 'Share your requirements and delegated task scope with us.'
                },
                {
                  step: '2',
                  title: 'Choose Your Plan',
                  desc: 'Select the best plan for your business volume and growth goals.'
                },
                {
                  step: '3',
                  title: 'Meet Your Assistant',
                  desc: 'Get matched with the right virtual assistant and confirm communication channels.'
                },
                {
                  step: '4',
                  title: 'Work, Review, and Grow',
                  desc: 'Track progress, review completed tasks, and scale up as your business expands.'
                }
              ].map((item) => (
                <div
                  key={item.step}
                  className="bg-[#FAFBFD] border border-slate-200 rounded-xl p-6 space-y-3 relative hover:border-blue-300 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-[#0066FF] text-white font-bold text-sm flex items-center justify-center shadow-xs">
                    {item.step}
                  </div>
                  <h3 className="text-base font-bold text-slate-950">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Right Video Call Visual Frame */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xl bg-slate-900 group">
                <img
                  src="/images/service_web_cloud.jpg"
                  alt="Remote Team Coordination"
                  referrerPolicy="no-referrer"
                  className="w-full h-80 object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center">
                  <div className="bg-white/95 backdrop-blur-md rounded-xl p-4 shadow-xl border border-white/40 max-w-xs text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-[#0066FF] flex items-center justify-center mx-auto">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div className="text-sm font-bold text-slate-950">Remote Collaboration</div>
                    <p className="text-xs text-slate-500">
                      Regular async updates &amp; scheduled weekly check-ins via your favorite workspace apps.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: WHY CHOOSE VRDESK? (2-COLUMN SPLIT WITH VALUE CARDS)
      ============================================================ */}
      <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Photo with Floating Badge */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-xl bg-slate-900">
                <img
                  src="/images/about_workshop.jpg"
                  alt="Productive Business Owner"
                  referrerPolicy="no-referrer"
                  className="w-full h-80 sm:h-[400px] object-cover object-center"
                />
                <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-xl px-4 py-2.5 shadow-lg text-slate-900 text-xs sm:text-sm font-bold tracking-tight">
                  <span className="text-[#0066FF]">More Productivity.</span>
                  <br />
                  <span>Less Overhead.</span>
                </div>
              </div>
            </div>

            {/* Right Value Grid */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                  Why Choose VRDesk?
                </h2>
                <p className="text-base text-slate-600 mt-2">
                  A trusted partner for your remote work needs.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { title: 'Flexible Remote Support', desc: 'Scale hours as tasks evolve.', icon: Rocket },
                  { title: 'Scalable Packages', desc: 'Predictable monthly tiers.', icon: Layers },
                  { title: 'Secure & Reliable', desc: 'Scoped role permissions & NDA.', icon: Shield },
                  { title: 'Clear Communication', desc: 'Daily digests & regular syncs.', icon: MessageSquare },
                  { title: 'Global Talent Pool', desc: 'Multi-timezone coverage.', icon: Globe },
                  { title: 'Customer Focused', desc: 'Tailored to your goals.', icon: Heart }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5 hover:shadow-xs transition-shadow"
                    >
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#0066FF] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-950">{item.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 5: OUR PRICING PLANS (4 CARDS + DEMO DISCLAIMER)
      ============================================================ */}
      <section id="pricing" className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Our Pricing Plans
            </h2>
            <p className="text-base text-slate-600">
              Simple, transparent pricing for every business.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {displayPricing.map((pkg) => {
              const isPopular = pkg.isPopular ?? pkg.popular ?? false;
              const price = pkg.monthlyPrice ?? pkg.price ?? 0;
              return (
                <div
                  key={pkg.id}
                  className={`rounded-2xl p-7 flex flex-col justify-between space-y-6 transition-all relative ${
                    isPopular
                      ? 'bg-white border-2 border-[#0066FF] shadow-xl ring-2 ring-blue-100'
                      : 'bg-[#FAFBFD] border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#0066FF] text-white text-[11px] font-bold tracking-wide uppercase">
                      Most Popular
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-950">{pkg.name}</h3>
                      <div className="flex items-baseline gap-1 mt-2">
                        {price > 0 ? (
                          <>
                            <span className="text-3xl sm:text-4xl font-extrabold text-slate-950">
                              ${price}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">/month</span>
                          </>
                        ) : (
                          <span className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                            Custom Quote
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-[#0066FF] mt-1">
                        {pkg.includedHours ? `Up to ${pkg.includedHours} support hours` : 'Tailored team allocation'}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-3 border-t border-slate-200/80">
                      {pkg.features.map((feat) => (
                        <div key={feat} className="flex items-start gap-2.5 text-xs text-slate-700">
                          <Check className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        price > 0
                          ? onNavigatePage('/book-consultation')
                          : onNavigatePage('/request-quote')
                      }
                      className={`w-full py-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                        isPopular
                          ? 'bg-[#0066FF] hover:bg-[#0052CC] text-white shadow-xs'
                          : 'bg-white hover:bg-slate-100 border border-slate-300 text-slate-800'
                      }`}
                    >
                      <span>{price > 0 ? 'Get Started' : 'Contact Us'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center">
            <p className="text-xs text-slate-500">
              Note: Rates shown are demonstration pricing packages. Final deliverables, hours, and customized scopes are confirmed in your written Service Agreement.
            </p>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 6: OUR PORTFOLIO (DEMO PROJECTS)
      ============================================================ */}
      <section id="portfolio" className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Our Portfolio
            </h2>
            <p className="text-base text-slate-600">
              Trusted by businesses worldwide. (Demo Projects)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayProjects.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="h-48 overflow-hidden bg-slate-100 relative">
                    <img
                      src={p.image}
                      alt={p.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 space-y-2">
                    <h3 className="text-base font-bold text-slate-950 group-hover:text-[#0066FF] transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {p.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(p)}
                    className="text-xs font-semibold text-[#0066FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 7: WHAT OUR CLIENTS SAY (DEMO TESTIMONIALS)
      ============================================================ */}
      <section className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              What Our Clients Say
            </h2>
            <p className="text-base text-slate-600">
              Real stories from our valued clients. (Demo Testimonials)
            </p>
          </div>

          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayTestimonials.map((t, idx) => {
                const isActive = idx === testimonialSlide;
                return (
                  <div
                    key={t.id}
                    className={`bg-[#FAFBFD] border rounded-2xl p-7 flex flex-col justify-between space-y-6 transition-all ${
                      isActive ? 'border-blue-400 shadow-md ring-1 ring-blue-200' : 'border-slate-200 opacity-90'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="text-2xl text-[#0066FF] font-serif">“</div>
                      <p className="text-sm text-slate-700 leading-relaxed italic">
                        {t.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-4 border-t border-slate-200/80">
                      <img
                        src={t.image}
                        alt={t.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-slate-300"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-950">{t.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {t.role ? `${t.role}, ` : ''}{t.company}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Prev / Next Carousel Controls */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                type="button"
                onClick={handlePrevTestimonial}
                aria-label="Previous testimonial"
                className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {displayTestimonials.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTestimonialSlide(i)}
                    aria-label={`Go to testimonial ${i + 1}`}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${
                      i === testimonialSlide ? 'w-6 bg-[#0066FF]' : 'bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={handleNextTestimonial}
                aria-label="Next testimonial"
                className="w-9 h-9 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 8: INDUSTRIES WE SERVE
      ============================================================ */}
      <section className="py-20 bg-[#FAFBFD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Industries We Serve
            </h2>
            <p className="text-base text-slate-600">
              Specialized support for diverse industries.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {vrdeskIndustriesCards.map((ind) => (
              <button
                key={ind.id}
                type="button"
                onClick={() => onNavigatePage('/solutions')}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md hover:border-blue-400 transition-all text-center p-3 space-y-2 cursor-pointer group flex flex-col items-center"
              >
                <div className="w-full h-16 rounded-lg overflow-hidden bg-slate-100">
                  <img
                    src={ind.image}
                    alt={ind.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="text-xs font-bold text-slate-900 group-hover:text-[#0066FF] transition-colors truncate w-full">
                  {ind.name}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 9: FAQ ACCORDION + PORTRAIT + CONSULTATION CALLOUT
      ============================================================ */}
      <section id="faq" className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left Portrait Column with Callout */}
            <div className="lg:col-span-3 flex flex-col justify-between space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 h-64 lg:h-full min-h-[260px]">
                <img
                  src="/images/service_security_finance.jpg"
                  alt="Customer Support Specialist"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl px-3 py-2 shadow-md text-xs font-bold text-slate-900">
                  <span>Have a Question?</span>
                  <br />
                  <span className="text-[#0066FF]">We&apos;re Here to Help!</span>
                </div>
              </div>
            </div>

            {/* Center FAQ Accordion Column */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                  Frequently Asked Questions
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Find quick answers to common questions about hiring, tracking, and plans.
                </p>
              </div>

              <div className="space-y-2.5">
                {faqs.slice(0, 5).map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={faq.id || idx}
                      className="border border-slate-200 rounded-xl overflow-hidden transition-colors bg-[#FAFBFD]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-slate-900 hover:text-[#0066FF] transition-colors cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <span className="text-[#0066FF] shrink-0">
                          {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-white">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigatePage('/faq')}
                  className="text-xs font-semibold text-[#0066FF] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>View All 10 Frequently Asked Questions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Consultation Light-Blue Callout Box */}
            <div className="lg:col-span-3 bg-[#EAF2FF] border border-blue-200 rounded-2xl p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#0066FF] text-white flex items-center justify-center shadow-xs">
                  <Send className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-950 leading-snug">
                  Ready to Spend Less Time on Repetitive Tasks?
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Discover how remote assistance can help you focus on what matters most for your business.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigatePage('/book-consultation')}
                className="w-full py-3 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <span>Book a Free Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          INTERACTIVE SERVICE DETAIL MODAL
      ============================================================ */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="animate-workshop-scale w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 bg-[#0A2246] text-white flex items-center justify-between border-b border-white/10 shrink-0">
              <div>
                <span className="text-[11px] font-semibold text-blue-300">{selectedService.category}</span>
                <h3 className="text-lg font-bold">{selectedService.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto">
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">Overview</h4>
                <p className="text-sm text-slate-600 leading-relaxed">{selectedService.description}</p>
              </div>

              {selectedService.features?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Core Tasks &amp; Deliverables</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedService.features.map((feat) => (
                      <div key={feat} className="flex items-start gap-2 p-2.5 rounded-lg bg-[#FAFBFD] border border-slate-200 text-xs text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedService.benefits?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Key Business Benefits</h4>
                  <div className="space-y-1.5">
                    {selectedService.benefits.map((b) => (
                      <div key={b} className="flex items-start gap-2 text-xs text-slate-600">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedService.workflow?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">3-Step Onboarding Workflow</h4>
                  <div className="space-y-2">
                    {selectedService.workflow.map((wf, idx) => (
                      <div key={wf} className="p-2.5 rounded-lg bg-blue-50/60 border border-blue-100 text-xs text-slate-800 flex items-start gap-2">
                        <span className="font-bold text-[#0066FF] shrink-0">Step {idx + 1}:</span>
                        <span>{wf}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
                <strong>Service Scope Notice:</strong> VRDesk assistants perform remote administrative, marketing, customer care, and operations support. We do not provide physical packing/logistics, legal representation, or regulated CPA audit opinions.
              </div>
            </div>

            <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <span className="text-xs font-bold text-slate-950">
                {selectedService.priceLabel || 'Included in standard packages'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const name = selectedService.name;
                    setSelectedService(null);
                    onOpenQuote(name);
                  }}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Request Quote
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedService(null);
                    onNavigatePage('/book-consultation');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold cursor-pointer"
                >
                  Book Discovery Call
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          INTERACTIVE CASE STUDY MODAL
      ============================================================ */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="animate-workshop-scale w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 bg-[#0A2246] text-white flex items-center justify-between shrink-0">
              <div>
                <span className="text-[11px] text-blue-300 font-semibold">{selectedProject.category} (Demo Project)</span>
                <h3 className="text-base font-bold">{selectedProject.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <p className="text-sm text-slate-600 leading-relaxed">{selectedProject.description}</p>
              {selectedProject.challenge && (
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">Business Challenge</div>
                  <p className="text-xs text-slate-600 leading-relaxed p-3 rounded-lg bg-slate-50 border border-slate-200">
                    {selectedProject.challenge}
                  </p>
                </div>
              )}
              {selectedProject.deliverables && (
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-slate-900 uppercase tracking-wide">Key Deliverables</div>
                  {selectedProject.deliverables.map((d) => (
                    <div key={d} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedProject.title;
                  setSelectedProject(null);
                  onOpenQuote(title);
                }}
                className="px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold cursor-pointer"
              >
                Request Similar Scope
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
