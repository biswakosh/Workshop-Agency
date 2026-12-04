import React, { useState, useRef, useEffect } from 'react';
import { Menu as MenuIcon, X, ChevronDown, Check, ChevronRight, Search, ArrowRight } from 'lucide-react';
import { HomepageSlug, HomepageTemplate, InnerPageCategory, InnerPageTemplate, Service } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  brandName: string;
  primaryCtaLabel?: string;
  showDemoSwitcher?: boolean;
  stickyHeader?: boolean;
  isVrdesk?: boolean;
  services?: Service[];
  templates: HomepageTemplate[];
  innerPages: InnerPageTemplate[];
  activeDemo: HomepageSlug;
  defaultDemo: HomepageSlug;
  navigationMode: 'multi' | 'single';
  currentRoute: string;
  activeVariantId?: string | null;
  activeSection: string;
  onSelectDemo: (slug: HomepageSlug) => void;
  onNavigatePage: (route: string) => void;
  onOpenQuote: (prefillService?: string) => void;
  onOpenAdmin: () => void;
}

const INNER_ROUTES: { category: InnerPageCategory; label: string; route: string; desc?: string }[] = [
  { category: 'about', label: 'About Us', route: '/about', desc: 'Heritage & mission' },
  { category: 'services', label: 'Services', route: '/services', desc: 'Advisory & engineering' },
  { category: 'solutions', label: 'Industry Solutions', route: '/solutions', desc: 'Vertical blueprints' },
  { category: 'integrations', label: 'Integrations', route: '/integrations', desc: 'ERP, Cloud & CRM APIs' },
  { category: 'roi', label: 'ROI Calculator', route: '/roi-calculator', desc: 'Savings & TCO model' },
  { category: 'process', label: 'Delivery Process', route: '/process', desc: '4-phase sprint governance' },
  { category: 'projects', label: 'Case Studies', route: '/projects', desc: 'Verified client outcomes' },
  { category: 'testimonials', label: 'Client Reviews', route: '/testimonials', desc: 'Executive endorsements' },
  { category: 'pricing', label: 'Pricing Plans', route: '/pricing', desc: 'Transparent retainers' },
  { category: 'security', label: 'Security & Trust', route: '/security', desc: 'SOC2, ISO & zero-trust' },
  { category: 'workshops', label: 'Workshops & Clinics', route: '/workshops', desc: 'Live executive sessions' },
  { category: 'resources', label: 'Resources & Playbooks', route: '/resources', desc: 'Guides & scorecards' },
  { category: 'partners', label: 'Partner Program', route: '/partners', desc: 'Reseller & OEM tiers' },
  { category: 'support', label: 'Support & SLA', route: '/support', desc: '24/7 ticket escalation' },
  { category: 'legal', label: 'Legal & MSA', route: '/legal', desc: 'Contracts, IP & privacy' },
  { category: 'team', label: 'Leadership Team', route: '/team', desc: 'Principals & directors' },
  { category: 'careers', label: 'Careers', route: '/careers', desc: 'Open roles & culture' },
  { category: 'insights', label: 'Insights & Blog', route: '/insights', desc: 'Research & benchmarks' },
  { category: 'faq', label: 'Procurement FAQ', route: '/faq', desc: 'Vendor onboarding answers' },
  { category: 'contact', label: 'Contact Us', route: '/contact', desc: 'Global offices & desk' }
];

const SOLUTIONS_DROPDOWN_LINKS: { category: InnerPageCategory; label: string; route: string; note: string }[] = [
  { category: 'solutions', label: 'Vertical Industry Solutions', route: '/solutions', note: 'FinTech, SaaS & Supply blueprints' },
  { category: 'integrations', label: 'Enterprise Integrations', route: '/integrations', note: 'NetSuite, SAP, AWS, Salesforce & APIs' },
  { category: 'roi', label: 'ROI & TCO Calculator', route: '/roi-calculator', note: 'Model annual payback & labor savings' },
  { category: 'process', label: 'Delivery Governance', route: '/process', note: '14-day audit to production SLA' },
  { category: 'security', label: 'Security & Trust Center', route: '/security', note: 'SOC2 Type II, ISO 27001 & GDPR' }
];

const COMPANY_DROPDOWN_LINKS: { category: InnerPageCategory; label: string; route: string; note: string }[] = [
  { category: 'about', label: 'About Workshop iT', route: '/about', note: 'Firm story & balance-sheet philosophy' },
  { category: 'workshops', label: 'Workshops & Clinics', route: '/workshops', note: 'Reserve executive briefings & training' },
  { category: 'resources', label: 'Resources & Playbooks', route: '/resources', note: 'Architecture briefs & readiness scorecards' },
  { category: 'partners', label: 'Partner Program', route: '/partners', note: 'Referral & agency reseller margins' },
  { category: 'testimonials', label: 'Client Reviews & Proof', route: '/testimonials', note: '98.2% retention & executive quotes' },
  { category: 'team', label: 'Leadership Team', route: '/team', note: 'Managing partners & principal architects' },
  { category: 'careers', label: 'Careers', route: '/careers', note: 'Engineering & advisory openings' },
  { category: 'insights', label: 'Insights & Blog', route: '/insights', note: 'Field notes & unit-cost benchmarks' },
  { category: 'support', label: 'Support & SLA Portal', route: '/support', note: 'Priority ticket desk & <15m escalation' },
  { category: 'legal', label: 'Legal, MSA & Privacy', route: '/legal', note: '100% IP ownership & DPA addenda' },
  { category: 'faq', label: 'Procurement FAQ', route: '/faq', note: 'Security, pricing & IP questions' },
  { category: 'contact', label: 'Contact Us', route: '/contact', note: 'Global offices & consultation desk' }
];

export const Navbar: React.FC<NavbarProps> = ({
  brandName,
  primaryCtaLabel = 'Schedule Call',
  showDemoSwitcher = true,
  stickyHeader = true,
  isVrdesk = false,
  services = [],
  templates,
  innerPages,
  activeDemo,
  defaultDemo,
  navigationMode,
  currentRoute,
  activeVariantId,
  activeSection,
  onSelectDemo,
  onNavigatePage,
  onOpenQuote,
  onOpenAdmin
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<
    'demos' | 'pages' | 'solutions' | 'services' | 'projects' | 'pricing' | 'company' | 'vr-services' | 'vr-about' | 'vr-resources' | null
  >(null);
  const [demoGroupFilter, setDemoGroupFilter] = useState<string>('All');
  const [hoveredPageCat, setHoveredPageCat] = useState<InnerPageCategory>('about');

  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const activeMatch = INNER_ROUTES.find((r) => r.route === currentRoute);
    if (activeMatch) {
      setHoveredPageCat(activeMatch.category);
    }
  }, [currentRoute]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const openDropdown = (
    menu: 'demos' | 'pages' | 'solutions' | 'services' | 'projects' | 'pricing' | 'company' | 'vr-services' | 'vr-about' | 'vr-resources'
  ) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(menu);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 170);
  };

  const enabledTemplates = templates.filter((t) => t.enabled);
  const filteredTemplates =
    demoGroupFilter === 'All'
      ? enabledTemplates
      : enabledTemplates.filter((t) => t.categoryGroup === demoGroupFilter);

  const groups = ['All', 'Finance & Legal', 'Tech & AI', 'Agency & Creative', 'Enterprise & Ops'];

  const getEnabledByCategory = (cat: InnerPageCategory) =>
    innerPages.filter((p) => p.category === cat && p.enabled);

  const enabledInnerRoutes = INNER_ROUTES.filter(
    (item) => getEnabledByCategory(item.category).length > 0
  );
  const enabledServices = getEnabledByCategory('services');
  const enabledProjects = getEnabledByCategory('projects');
  const enabledPricing = getEnabledByCategory('pricing');
  const enabledSolutionsLinks = SOLUTIONS_DROPDOWN_LINKS.filter(
    (item) => getEnabledByCategory(item.category).length > 0
  );
  const enabledCompanyLinks = COMPANY_DROPDOWN_LINKS.filter(
    (item) => getEnabledByCategory(item.category).length > 0
  );

  const effectiveHoveredCat =
    getEnabledByCategory(hoveredPageCat).length > 0
      ? hoveredPageCat
      : enabledInnerRoutes[0]?.category || hoveredPageCat;

  const hoveredRouteMeta =
    INNER_ROUTES.find((r) => r.category === effectiveHoveredCat) || INNER_ROUTES[0];
  const hoveredCategoryVariants = getEnabledByCategory(effectiveHoveredCat);

  const handleLinkAction = (route: string, sectionId: string) => {
    setMobileMenuOpen(false);
    setOpenMenu(null);
    if (navigationMode === 'single') {
      if (currentRoute !== '/') {
        onNavigatePage('/');
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      onNavigatePage(route);
    }
  };

  const isSolutionsActive = enabledSolutionsLinks.some((l) => l.route === currentRoute);
  const isCompanyActive = currentRoute === '/docs' || enabledCompanyLinks.some((l) => l.route === currentRoute);
  const vrMode = isVrdesk || activeDemo === 'vrdesk';

  if (vrMode) {
    return (
      <header className={`${stickyHeader ? 'sticky top-0 z-40' : 'relative z-40'} bg-white/95 backdrop-blur-md border-b border-slate-200/80`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4 lg:gap-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setOpenMenu(null);
              onNavigatePage('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
          >
            <BrandLogo size="md" theme="light" variant="vrdesk" />
            <span className="text-xl font-bold tracking-tight text-slate-950">
              {brandName || 'VRDesk'}
            </span>
          </a>

          <nav
            ref={navRef}
            className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-medium text-slate-700"
          >
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePage('/');
              }}
              className={`whitespace-nowrap cursor-pointer transition-colors py-1 ${
                currentRoute === '/' ? 'text-[#0066FF] font-semibold' : 'hover:text-[#0066FF]'
              }`}
            >
              Home
            </button>

            {/* Services Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('vr-services')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => {
                  onNavigatePage('/services');
                  setOpenMenu(null);
                }}
                className={`flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors py-1 ${
                  currentRoute.startsWith('/services') ? 'text-[#0066FF] font-semibold' : 'hover:text-[#0066FF]'
                }`}
              >
                <span>Services</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'vr-services' ? 'rotate-180' : ''}`} />
              </button>
              {openMenu === 'vr-services' && (
                <div className="animate-dropdown-in absolute left-0 top-full w-[440px] bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                    <span>Remote Virtual Assistant Services</span>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigatePage('/services');
                        setOpenMenu(null);
                      }}
                      className="text-[#0066FF] hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 max-h-72 overflow-y-auto">
                    {services.slice(0, 10).map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => {
                          onNavigatePage(`/services?service=${svc.slug || svc.id}`);
                          setOpenMenu(null);
                        }}
                        className="text-left px-2.5 py-2 rounded-lg hover:bg-blue-50/70 transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-slate-900 truncate">{svc.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{svc.tag}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePage('/process');
              }}
              className={`whitespace-nowrap cursor-pointer transition-colors py-1 ${
                currentRoute === '/process' ? 'text-[#0066FF] font-semibold' : 'hover:text-[#0066FF]'
              }`}
            >
              How It Works
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePage('/pricing');
              }}
              className={`whitespace-nowrap cursor-pointer transition-colors py-1 ${
                currentRoute === '/pricing' ? 'text-[#0066FF] font-semibold' : 'hover:text-[#0066FF]'
              }`}
            >
              Pricing
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePage('/solutions');
              }}
              className={`whitespace-nowrap cursor-pointer transition-colors py-1 ${
                currentRoute === '/solutions' ? 'text-[#0066FF] font-semibold' : 'hover:text-[#0066FF]'
              }`}
            >
              Industries
            </button>

            {/* About & Recruitment Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('vr-about')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => {
                  onNavigatePage('/about');
                  setOpenMenu(null);
                }}
                className={`flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors py-1 ${
                  ['/about', '/become-va', '/projects', '/team'].includes(currentRoute)
                    ? 'text-[#0066FF] font-semibold'
                    : 'hover:text-[#0066FF]'
                }`}
              >
                <span>About</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'vr-about' ? 'rotate-180' : ''}`} />
              </button>
              {openMenu === 'vr-about' && (
                <div className="animate-dropdown-in absolute left-0 top-full w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 space-y-1">
                  {[
                    { label: 'About VRDesk', route: '/about', note: 'Remote operations mission' },
                    { label: 'Portfolio (Demo Projects)', route: '/projects', note: 'Sample client workflows' },
                    { label: 'Become a VA', route: '/become-va', note: 'Apply to join our remote talent pool' },
                    { label: 'Leadership & Team', route: '/team', note: 'Operations & onboarding leads' },
                    { label: 'Documentation', route: '/docs', note: 'Setup & CMS platform manual' }
                  ].map((item) => (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => {
                        onNavigatePage(item.route);
                        setOpenMenu(null);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50/70 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-slate-900">{item.label}</div>
                      <div className="text-[11px] text-slate-500">{item.note}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Resources & Conversion Dropdown */}
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('vr-resources')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'vr-resources' ? null : 'vr-resources')}
                className={`flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors py-1 ${
                  ['/insights', '/faq', '/book-consultation', '/request-quote', '/legal'].includes(currentRoute)
                    ? 'text-[#0066FF] font-semibold'
                    : 'hover:text-[#0066FF]'
                }`}
              >
                <span>Resources</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMenu === 'vr-resources' ? 'rotate-180' : ''}`} />
              </button>
              {openMenu === 'vr-resources' && (
                <div className="animate-dropdown-in absolute right-0 top-full w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 space-y-1">
                  {[
                    { label: 'Book Free Consultation', route: '/book-consultation', note: 'Pick a live calendar slot' },
                    { label: 'Request Custom Quote', route: '/request-quote', note: 'Structured remote VA scoping' },
                    { label: 'Blog & Guides', route: '/insights', note: 'Delegation playbooks & tips' },
                    { label: 'Frequently Asked Questions', route: '/faq', note: 'Plans, security & onboarding' },
                    { label: 'Legal & Privacy Templates', route: '/legal', note: 'Privacy, Terms & Service Agreement' }
                  ].map((item) => (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => {
                        onNavigatePage(item.route);
                        setOpenMenu(null);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-blue-50/70 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-slate-900">{item.label}</div>
                      <div className="text-[11px] text-slate-500">{item.note}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePage('/contact');
              }}
              className={`whitespace-nowrap cursor-pointer transition-colors py-1 ${
                currentRoute === '/contact' ? 'text-[#0066FF] font-semibold' : 'hover:text-[#0066FF]'
              }`}
            >
              Contact
            </button>

            {showDemoSwitcher && (
              <div
                className="relative py-2"
                onMouseEnter={() => openDropdown('demos')}
                onMouseLeave={scheduleCloseDropdown}
              >
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === 'demos' ? null : 'demos')}
                  className="flex items-center gap-1 text-slate-500 hover:text-slate-950 transition-colors whitespace-nowrap cursor-pointer py-1"
                >
                  <span>Demos</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${openMenu === 'demos' ? 'rotate-180' : ''}`} />
                </button>
                {openMenu === 'demos' && (
                  <div className="animate-dropdown-in absolute right-0 top-full w-[560px] bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 mb-2 border-b border-slate-100">
                      <span className="text-xs font-semibold text-slate-900">
                        Switch Platform Demo ({enabledTemplates.length})
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {groups.map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setDemoGroupFilter(g)}
                            className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                              demoGroupFilter === g ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {g === 'All' ? 'All' : g.split(' ')[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 max-h-[360px] overflow-y-auto pr-1">
                      {filteredTemplates.map((demo) => {
                        const isCurrent = currentRoute === '/' && activeDemo === demo.id;
                        return (
                          <button
                            key={demo.id}
                            type="button"
                            onClick={() => {
                              onSelectDemo(demo.id);
                              setOpenMenu(null);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between gap-2 cursor-pointer ${
                              isCurrent ? 'bg-[#0066FF] text-white' : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">
                                {demo.number}. {demo.name}
                              </div>
                              <div className={`text-[11px] truncate ${isCurrent ? 'text-blue-100' : 'text-slate-500'}`}>
                                {demo.industry}
                              </div>
                            </div>
                            {isCurrent && <Check className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onNavigatePage('/search');
              }}
              aria-label="Search site"
              className="p-1.5 rounded-lg text-slate-500 hover:text-[#0066FF] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onOpenAdmin();
              }}
              className="whitespace-nowrap text-slate-500 hover:text-slate-950 transition-colors cursor-pointer"
            >
              Admin
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigatePage('/book-consultation')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-xs transition-colors"
            >
              <span>Hire a Virtual Assistant</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: 'Home', route: '/' },
                { label: 'Services', route: '/services' },
                { label: 'How It Works', route: '/process' },
                { label: 'Pricing', route: '/pricing' },
                { label: 'Industries', route: '/solutions' },
                { label: 'About Us', route: '/about' },
                { label: 'Book Consultation', route: '/book-consultation' },
                { label: 'Request Quote', route: '/request-quote' },
                { label: 'Become a VA', route: '/become-va' },
                { label: 'Blog & Guides', route: '/insights' },
                { label: 'FAQ', route: '/faq' },
                { label: 'Search Site', route: '/search' },
                { label: 'Contact', route: '/contact' },
                { label: 'Documentation', route: '/docs' }
              ].map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    onNavigatePage(item.route);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-3 py-2 rounded-lg text-xs font-medium truncate ${
                    currentRoute === item.route ? 'bg-blue-50 text-[#0066FF] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {showDemoSwitcher && (
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <div className="px-1 text-xs font-semibold text-slate-500">Switch Demo</div>
                <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto">
                  {enabledTemplates.map((demo) => (
                    <button
                      key={demo.id}
                      type="button"
                      onClick={() => {
                        onSelectDemo(demo.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`text-left px-2.5 py-2 rounded-lg text-xs font-medium border truncate ${
                        activeDemo === demo.id ? 'border-[#0066FF] bg-[#0066FF] text-white' : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {demo.number}. {demo.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigatePage('/book-consultation');
                }}
                className="flex-1 py-2.5 rounded-lg bg-[#0066FF] text-white text-xs font-semibold"
              >
                Hire a Virtual Assistant
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-800 text-xs font-semibold"
              >
                Admin
              </button>
            </div>
          </div>
        )}
      </header>
    );
  }

  return (
    <header className={`${stickyHeader ? 'sticky top-0 z-40' : 'relative z-40'} bg-white/95 backdrop-blur-md border-b border-slate-200/80`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark + Architectural SVG Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setOpenMenu(null);
            onNavigatePage('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
        >
          <BrandLogo size="md" theme="light" />
          <span className="text-lg font-bold tracking-tight text-slate-950">
            {brandName}
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Business Top Bar Navigation */}
        <nav
          ref={navRef}
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium text-slate-600"
        >
          {/* 1. Demos Hover Dropdown (Exclusive homepage switcher) */}
          {showDemoSwitcher && (
          <div
            className="relative py-2"
            onMouseEnter={() => openDropdown('demos')}
            onMouseLeave={scheduleCloseDropdown}
          >
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'demos' ? null : 'demos')}
              className="flex items-center gap-1 text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
            >
              <span>Demos</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'demos' ? 'rotate-180' : ''}`} />
            </button>

            {openMenu === 'demos' && (
              <div className="animate-dropdown-in absolute left-0 top-full w-[580px] bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50">
                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 mb-2 border-b border-slate-100">
                  <span className="text-xs font-semibold text-slate-900">
                    Industry Homepages ({enabledTemplates.length})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {groups.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setDemoGroupFilter(g)}
                        className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                          demoGroupFilter === g
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {g === 'All' ? 'All' : g.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
                  {filteredTemplates.map((demo) => {
                    const isCurrent = currentRoute === '/' && activeDemo === demo.id;
                    const isDefault = defaultDemo === demo.id;
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => {
                          onSelectDemo(demo.id);
                          setOpenMenu(null);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer ${
                          isCurrent
                            ? 'bg-slate-950 text-white'
                            : 'text-slate-700 hover:bg-slate-50 hover:translate-x-0.5'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className={`text-xs font-semibold truncate ${isCurrent ? 'text-white' : 'text-slate-900'}`}>
                            {demo.number}. {demo.name}
                          </div>
                          <div className={`text-[11px] truncate ${isCurrent ? 'text-slate-300' : 'text-slate-500'}`}>
                            {demo.industry}{isDefault ? ' · Default' : ''}
                          </div>
                        </div>
                        {isCurrent && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          )}

          {/* 2. Complete Multi-Page Directory (Hover Menu) */}
          {enabledInnerRoutes.length > 0 && (
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('pages')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'pages' ? null : 'pages')}
                className="flex items-center gap-1 text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
              >
                <span>Pages</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'pages' ? 'rotate-180' : ''}`} />
              </button>

              {openMenu === 'pages' && (
                <div className="animate-dropdown-in absolute left-0 top-full w-[600px] bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-6 pr-2 border-r border-slate-100 space-y-0.5 max-h-[420px] overflow-y-auto">
                      <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 border-b border-slate-100 mb-1">
                        Active Pages ({enabledInnerRoutes.length})
                      </div>
                      {enabledInnerRoutes.map((item) => {
                        const variants = getEnabledByCategory(item.category);
                        const isCurrent = currentRoute === item.route;
                        const isHovered = effectiveHoveredCat === item.category;
                        return (
                          <button
                            key={item.route}
                            type="button"
                            onMouseEnter={() => setHoveredPageCat(item.category)}
                            onFocus={() => setHoveredPageCat(item.category)}
                            onClick={() => {
                              onNavigatePage(item.route);
                              setOpenMenu(null);
                            }}
                            className={`w-full text-left px-2.5 py-2 rounded-lg transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer ${
                              isCurrent
                                ? 'bg-slate-950 text-white font-semibold'
                                : isHovered
                                ? 'bg-slate-100 text-slate-950 font-medium'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0 truncate text-xs">{item.label}</div>
                            <div className="flex items-center gap-1 shrink-0">
                              {variants.length > 1 && (
                                <span
                                  className={`text-[10px] font-mono-tabular ${
                                    isCurrent ? 'text-slate-300' : 'text-slate-400'
                                  }`}
                                >
                                  {variants.length} layouts
                                </span>
                              )}
                              <ChevronRight className={`w-3 h-3 ${isCurrent ? 'text-blue-400' : 'text-slate-400'}`} />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="col-span-6 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="px-2 py-1.5 text-[11px] font-semibold text-slate-500 border-b border-slate-100">
                          {hoveredRouteMeta.label} · Layout Options
                        </div>
                        <div className="space-y-1 max-h-[345px] overflow-y-auto pr-0.5">
                          {hoveredCategoryVariants.map((variant) => {
                            const isSelectedVariant =
                              currentRoute === hoveredRouteMeta.route &&
                              (activeVariantId === variant.id || (!activeVariantId && variant.isDefault));
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                onClick={() => {
                                  onNavigatePage(`${variant.route}?variant=${variant.id}`);
                                  setOpenMenu(null);
                                }}
                                className={`w-full text-left px-3 py-2.5 rounded-lg border transition-all duration-150 cursor-pointer ${
                                  isSelectedVariant
                                    ? 'bg-slate-950 text-white border-slate-950'
                                    : 'bg-[#FAFBFD] text-slate-700 border-slate-200/80 hover:border-slate-400 hover:bg-white'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className={`text-xs font-semibold truncate ${isSelectedVariant ? 'text-white' : 'text-slate-900'}`}>
                                    {variant.variantNumber}. {variant.name}
                                  </span>
                                  {isSelectedVariant && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
                                </div>
                                <p className={`text-[11px] mt-0.5 line-clamp-2 leading-snug ${isSelectedVariant ? 'text-slate-300' : 'text-slate-500'}`}>
                                  {variant.description}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2 mt-2 border-t border-slate-100 px-1 text-[11px] text-slate-500">
                        Only the active page layout renders in view.
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. Solutions & Conversion Hub (Hover Submenu + Direct Click) */}
          {enabledSolutionsLinks.length > 0 && (
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('solutions')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => {
                  onNavigatePage(enabledSolutionsLinks[0].route);
                  setOpenMenu(null);
                }}
                className={`flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  isSolutionsActive
                    ? 'text-slate-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <span>Solutions</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'solutions' ? 'rotate-180' : ''}`} />
              </button>

              {openMenu === 'solutions' && (
                <div className="animate-dropdown-in absolute left-0 top-full w-80 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 space-y-1">
                  {enabledSolutionsLinks.map((item) => {
                    const isCurrent = currentRoute === item.route;
                    return (
                      <button
                        key={item.route}
                        type="button"
                        onClick={() => {
                          onNavigatePage(item.route);
                          setOpenMenu(null);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                          isCurrent ? 'bg-slate-950 text-white' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div className="text-xs font-semibold">{item.label}</div>
                        <div className={`text-[11px] mt-0.5 ${isCurrent ? 'text-slate-300' : 'text-slate-500'}`}>
                          {item.note}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. Services (Multi-Page Hover Dropdown + Direct Click) */}
          {enabledServices.length > 0 && (
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('services')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => handleLinkAction('/services', 'services')}
                className={`flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentRoute === '/services' || (currentRoute === '/' && activeSection === 'services')
                    ? 'text-slate-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <span>Services</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'services' ? 'rotate-180' : ''}`} />
              </button>

              {openMenu === 'services' && (
                <div className="animate-dropdown-in absolute left-0 top-full w-80 bg-white border border-slate-200 rounded-xl shadow-xl p-2.5 z-50 space-y-1">
                  <div className="px-2 pb-1.5 mb-1 border-b border-slate-100 text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                    <span>Services Pages</span>
                    <span className="font-mono-tabular">{enabledServices.length} Active</span>
                  </div>
                  <div className="max-h-[340px] overflow-y-auto space-y-1">
                    {enabledServices.map((variant) => {
                      const isSelected =
                        currentRoute === '/services' &&
                        (activeVariantId === variant.id || (!activeVariantId && variant.isDefault));
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            onNavigatePage(`${variant.route}?variant=${variant.id}`);
                            setOpenMenu(null);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                            isSelected ? 'bg-slate-950 text-white' : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">
                              {variant.variantNumber}. {variant.name}
                            </div>
                            <div className={`text-[11px] mt-0.5 line-clamp-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                              {variant.description}
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 5. Projects (Multi-Page Hover Dropdown + Direct Click) */}
          {enabledProjects.length > 0 && (
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('projects')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => handleLinkAction('/projects', 'projects')}
                className={`flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentRoute === '/projects' || (currentRoute === '/' && activeSection === 'projects')
                    ? 'text-slate-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <span>Projects</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'projects' ? 'rotate-180' : ''}`} />
              </button>

              {openMenu === 'projects' && (
                <div className="animate-dropdown-in absolute left-0 top-full w-80 bg-white border border-slate-200 rounded-xl shadow-xl p-2.5 z-50 space-y-1">
                  <div className="px-2 pb-1.5 mb-1 border-b border-slate-100 text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                    <span>Case Studies & Projects</span>
                    <span className="font-mono-tabular">{enabledProjects.length} Active</span>
                  </div>
                  <div className="max-h-[340px] overflow-y-auto space-y-1">
                    {enabledProjects.map((variant) => {
                      const isSelected =
                        currentRoute === '/projects' &&
                        (activeVariantId === variant.id || (!activeVariantId && variant.isDefault));
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            onNavigatePage(`${variant.route}?variant=${variant.id}`);
                            setOpenMenu(null);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                            isSelected ? 'bg-slate-950 text-white' : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">
                              {variant.variantNumber}. {variant.name}
                            </div>
                            <div className={`text-[11px] mt-0.5 line-clamp-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                              {variant.description}
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. Pricing (Multi-Page Hover Dropdown + Direct Click) */}
          {enabledPricing.length > 0 && (
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('pricing')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => handleLinkAction('/pricing', 'pricing')}
                className={`flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  currentRoute === '/pricing' || (currentRoute === '/' && activeSection === 'pricing')
                    ? 'text-slate-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <span>Pricing</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'pricing' ? 'rotate-180' : ''}`} />
              </button>

              {openMenu === 'pricing' && (
                <div className="animate-dropdown-in absolute right-0 top-full w-80 bg-white border border-slate-200 rounded-xl shadow-xl p-2.5 z-50 space-y-1">
                  <div className="px-2 pb-1.5 mb-1 border-b border-slate-100 text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                    <span>Pricing & Commercial Pages</span>
                    <span className="font-mono-tabular">{enabledPricing.length} Active</span>
                  </div>
                  <div className="max-h-[340px] overflow-y-auto space-y-1">
                    {enabledPricing.map((variant) => {
                      const isSelected =
                        currentRoute === '/pricing' &&
                        (activeVariantId === variant.id || (!activeVariantId && variant.isDefault));
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            onNavigatePage(`${variant.route}?variant=${variant.id}`);
                            setOpenMenu(null);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                            isSelected ? 'bg-slate-950 text-white' : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">
                              {variant.variantNumber}. {variant.name}
                            </div>
                            <div className={`text-[11px] mt-0.5 line-clamp-1 ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                              {variant.description}
                            </div>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. Company, Workshops, Support & Legal Hover Menu */}
          {enabledCompanyLinks.length > 0 && (
            <div
              className="relative py-2"
              onMouseEnter={() => openDropdown('company')}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'company' ? null : 'company')}
                className={`flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 ${
                  isCompanyActive
                    ? 'text-slate-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <span>Company</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${openMenu === 'company' ? 'rotate-180' : ''}`} />
              </button>

              {openMenu === 'company' && (
                <div className="animate-dropdown-in absolute right-0 top-full w-[520px] bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50">
                  <div className="px-2 pb-2 mb-2 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                    Corporate, Enablement, Support & Governance
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigatePage('/docs');
                        setOpenMenu(null);
                      }}
                      className={`text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                        currentRoute === '/docs' ? 'bg-slate-950 text-white' : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">Documentation &amp; Setup Guide</div>
                      <div className={`text-[11px] truncate ${currentRoute === '/docs' ? 'text-slate-300' : 'text-slate-500'}`}>
                        Hosting setup, admin map &amp; troubleshooting
                      </div>
                    </button>
                    {enabledCompanyLinks.map((item) => {
                      const isCurrent = currentRoute === item.route;
                      return (
                        <button
                          key={item.route}
                          type="button"
                          onClick={() => {
                            onNavigatePage(item.route);
                            setOpenMenu(null);
                          }}
                          className={`text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                            isCurrent ? 'bg-slate-950 text-white' : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="text-xs font-semibold truncate">{item.label}</div>
                          <div className={`text-[11px] truncate ${isCurrent ? 'text-slate-300' : 'text-slate-500'}`}>
                            {item.note}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 8. Admin */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onOpenAdmin();
            }}
            className="whitespace-nowrap shrink-0 text-slate-600 hover:text-slate-950 transition-colors hover:underline underline-offset-4 cursor-pointer"
          >
            Admin
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenQuote()}
            className="btn-dynamic hidden sm:inline-flex items-center px-4 py-2 rounded-lg brand-bg text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600"
          >
            {primaryCtaLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="space-y-1.5">
            <div className="px-1 text-xs font-semibold text-slate-500">
              Demos ({enabledTemplates.length})
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-52 overflow-y-auto">
              {enabledTemplates.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => {
                    onSelectDemo(demo.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors truncate ${
                    currentRoute === '/' && activeDemo === demo.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {demo.number}. {demo.name}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-1">
            <div className="px-1 text-xs font-semibold text-slate-500 pb-1">
              Business Pages ({enabledInnerRoutes.length})
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  onNavigatePage('/docs');
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-2.5 py-2 rounded-lg text-xs font-medium truncate ${
                  currentRoute === '/docs' ? 'bg-slate-100 text-slate-950 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                Documentation
              </button>
              {enabledInnerRoutes.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    onNavigatePage(item.route);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-2.5 py-2 rounded-lg text-xs font-medium truncate ${
                    currentRoute === item.route ? 'bg-slate-100 text-slate-950 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="w-full text-left px-2.5 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Workshop Admin Panel
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenQuote();
            }}
            className="w-full py-3 rounded-lg brand-bg text-white text-sm font-semibold"
          >
            Schedule Call
          </button>
        </div>
      )}
    </header>
  );
};
