import React, { useState, useEffect, useCallback } from 'react';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Navbar } from './components/Navbar';
import { HomeLayouts } from './components/HomeLayouts';
import { InnerPageView } from './components/InnerPageView';
import { Footer } from './components/Footer';
import { QuoteModal } from './components/QuoteModal';
import { AdminPanel } from './components/AdminPanel';
import { DocsPage } from './components/DocsPage';
import { InstallerWizard, InstallStatusPayload } from './components/InstallerWizard';
import {
  BookConsultationPage,
  RequestQuotePage,
  BecomeVAPage,
  SearchResultsPage,
  NotFoundPage
} from './components/VRDeskPages';
import {
  HomepageSlug,
  HomepageTemplate,
  InnerPageTemplate,
  InnerPageCategory,
  BusinessCategoryOption,
  SiteSettings,
  ThemeOptions,
  Announcement,
  Service,
  Project,
  PricingPackage,
  TeamMember,
  Testimonial,
  Career,
  BlogPost,
  FAQ
} from './types';
import {
  defaultSettings,
  defaultThemeOptions,
  defaultHomepageTemplates,
  defaultInnerPageTemplates,
  defaultBusinessCategories,
  defaultAnnouncements,
  servicesData,
  projectsData,
  pricingPackagesData,
  teamData,
  testimonialsData,
  careersData,
  blogPostsData,
  faqsData
} from './data/mockData';

interface SitePayload {
  settings: SiteSettings;
  themeOptions: ThemeOptions;
  homepageTemplates: HomepageTemplate[];
  innerPages: InnerPageTemplate[];
  businessCategories: BusinessCategoryOption[];
  announcements: Announcement[];
  services: Service[];
  projects: Project[];
  pricing: PricingPackage[];
  team: TeamMember[];
  testimonials: Testimonial[];
  careers: Career[];
  blogPosts: BlogPost[];
  faqs: FAQ[];
}

const ROUTE_TO_CATEGORY: Record<string, InnerPageCategory> = {
  '/about': 'about',
  '/services': 'services',
  '/pricing': 'pricing',
  '/projects': 'projects',
  '/contact': 'contact',
  '/team': 'team',
  '/careers': 'careers',
  '/insights': 'insights',
  '/blog': 'insights',
  '/faq': 'faq',
  '/solutions': 'solutions',
  '/industries': 'solutions',
  '/process': 'process',
  '/how-it-works': 'process',
  '/resources': 'resources',
  '/security': 'security',
  '/partners': 'partners',
  '/testimonials': 'testimonials',
  '/roi-calculator': 'roi',
  '/integrations': 'integrations',
  '/workshops': 'workshops',
  '/support': 'support',
  '/legal': 'legal'
};

function getUrlParam(name: string): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function getInitialDemoSelection(): HomepageSlug | null {
  const fromUrl = getUrlParam('demo');
  if (fromUrl) {
    try {
      sessionStorage.setItem('workshop_selected_demo', fromUrl);
    } catch {
      // ignore storage failure
    }
    return fromUrl;
  }
  try {
    return sessionStorage.getItem('workshop_selected_demo');
  } catch {
    return null;
  }
}

function darkenHex(hex: string, factor = 0.84): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#0044CC';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [previewDemo, setPreviewDemo] = useState<HomepageSlug | null>(() => getInitialDemoSelection());
  const [previewVariant, setPreviewVariant] = useState<string | null>(() => getUrlParam('variant'));
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [quotePrefill, setQuotePrefill] = useState<string | undefined>(undefined);
  const [activeSection, setActiveSection] = useState('services');
  const [cookieDismissed, setCookieDismissed] = useState(false);
  const [siteData, setSiteData] = useState<SitePayload>({
    settings: defaultSettings,
    themeOptions: defaultThemeOptions,
    homepageTemplates: defaultHomepageTemplates,
    innerPages: defaultInnerPageTemplates,
    businessCategories: defaultBusinessCategories,
    announcements: defaultAnnouncements,
    services: servicesData,
    projects: projectsData,
    pricing: pricingPackagesData,
    team: teamData,
    testimonials: testimonialsData,
    careers: careersData,
    blogPosts: blogPostsData,
    faqs: faqsData
  });

  const [installStatus, setInstallStatus] = useState<InstallStatusPayload | null>(null);
  const [checkingInstall, setCheckingInstall] = useState(true);

  const fetchInstallStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/install/status');
      if (res.ok) {
        const data = await res.json();
        setInstallStatus(data);
        return data as InstallStatusPayload;
      }
    } catch {
      // Fallback safely if server status check fails
    } finally {
      setCheckingInstall(false);
    }
    return null;
  }, []);

  const fetchSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/site-data');
      if (res.ok) {
        const data = await res.json();
        setSiteData((prev) => ({
          ...prev,
          ...data,
          settings: { ...defaultSettings, ...(data.settings || {}) },
          themeOptions: { ...defaultThemeOptions, ...(data.themeOptions || {}) },
          homepageTemplates:
            Array.isArray(data.homepageTemplates) && data.homepageTemplates.length > 0
              ? data.homepageTemplates
              : defaultHomepageTemplates,
          innerPages:
            Array.isArray(data.innerPages) && data.innerPages.length > 0
              ? data.innerPages
              : defaultInnerPageTemplates,
          businessCategories:
            Array.isArray(data.businessCategories) && data.businessCategories.length > 0
              ? data.businessCategories
              : defaultBusinessCategories
        }));
      }
    } catch {
      // Static defaults remain active if offline
    }
  }, []);

  useEffect(() => {
    fetchInstallStatus();
    fetchSiteData();
  }, [fetchInstallStatus, fetchSiteData]);

  const enabledHomepages = siteData.homepageTemplates.filter((t) => t.enabled);
  const activeDemoSlug = previewDemo || siteData.themeOptions.activeHomepage || 'finance';
  const activeTemplate =
    enabledHomepages.find((t) => t.id === activeDemoSlug) ||
    siteData.homepageTemplates.find((t) => t.id === activeDemoSlug) ||
    enabledHomepages[0] ||
    siteData.homepageTemplates[0];

  const effectiveNavigationMode: 'multi' | 'single' =
    (previewDemo ? activeTemplate?.pageMode : siteData.themeOptions.navigationMode) || 'multi';

  const isVrdesk = activeDemoSlug === 'vrdesk' || activeTemplate?.layoutVariant === 'vrdesk-startup';

  const innerCategory = ROUTE_TO_CATEGORY[currentPath];
  const activeInnerPage = innerCategory
    ? siteData.innerPages.find((p) => p.category === innerCategory && p.enabled && p.id === previewVariant) ||
      siteData.innerPages.find((p) => p.category === innerCategory && p.enabled && p.isDefault) ||
      siteData.innerPages.find((p) => p.category === innerCategory && p.enabled)
    : undefined;

  // Apply dynamic theme accent, page SEO title & meta description
  useEffect(() => {
    const primary =
      (activeInnerPage?.accentColor || '') ||
      (previewDemo && activeTemplate?.accentColor) ||
      siteData.themeOptions.primaryColor ||
      '#0055FF';
    const root = document.documentElement;
    root.style.setProperty('--brand-accent', primary);
    root.style.setProperty('--brand-accent-hover', darkenHex(primary, 0.84));
    root.style.setProperty('--brand-accent-soft', `${primary}14`);

    const resolvedTitle =
      currentPath === '/docs'
        ? `Documentation & Setup Guide — ${siteData.settings.brandName}`
        : activeInnerPage?.seoTitle ||
          (currentPath === '/' && activeTemplate?.seoTitle) ||
          siteData.settings.site_title;
    if (resolvedTitle) {
      document.title = resolvedTitle;
    }

    const resolvedDescription =
      activeInnerPage?.seoDescription ||
      (currentPath === '/' && activeTemplate?.seoDescription) ||
      siteData.settings.seo_description;
    if (resolvedDescription) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', resolvedDescription);
      }
    }
  }, [
    currentPath,
    previewDemo,
    activeInnerPage,
    activeTemplate?.accentColor,
    activeTemplate?.seoTitle,
    activeTemplate?.seoDescription,
    siteData.themeOptions.primaryColor,
    siteData.settings.site_title,
    siteData.settings.seo_description
  ]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      const demoFromUrl = getUrlParam('demo');
      if (demoFromUrl !== null) {
        setPreviewDemo(demoFromUrl);
      }
      setPreviewVariant(getUrlParam('variant'));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (targetUrlWithQuery: string, demoSlug?: HomepageSlug) => {
    const [pathOnly, queryPart] = targetUrlWithQuery.split('?');
    const path = pathOnly || '/';
    const urlParams = new URLSearchParams(queryPart || '');
    const variantFromUrl = urlParams.get('variant');

    let nextDemo = previewDemo;
    if (demoSlug !== undefined) {
      nextDemo = demoSlug;
      try {
        if (demoSlug === siteData.themeOptions.activeHomepage) {
          sessionStorage.removeItem('workshop_selected_demo');
        } else {
          sessionStorage.setItem('workshop_selected_demo', demoSlug);
        }
      } catch {
        // ignore
      }
    }

    const finalUrl =
      demoSlug && demoSlug !== siteData.themeOptions.activeHomepage
        ? `${path}?demo=${demoSlug}`
        : path === '/' && nextDemo && nextDemo !== siteData.themeOptions.activeHomepage
        ? `/?demo=${nextDemo}`
        : targetUrlWithQuery;

    if (window.location.pathname + window.location.search !== finalUrl) {
      window.history.pushState({}, '', finalUrl);
    }
    setCurrentPath(path);
    setPreviewDemo(nextDemo);
    setPreviewVariant(variantFromUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectDemo = (slug: HomepageSlug) => {
    setPreviewDemo(slug);
    try {
      if (slug === siteData.themeOptions.activeHomepage) {
        sessionStorage.removeItem('workshop_selected_demo');
      } else {
        sessionStorage.setItem('workshop_selected_demo', slug);
      }
    } catch {
      // ignore
    }
    const nextUrl = slug === siteData.themeOptions.activeHomepage ? '/' : `/?demo=${slug}`;
    window.history.pushState({}, '', nextUrl);
    setCurrentPath('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuote = (serviceName?: string) => {
    setQuotePrefill(serviceName);
    setIsQuoteOpen(true);
  };

  useEffect(() => {
    if (currentPath.startsWith('/admin') || currentPath !== '/') return;
    const sections = ['services', 'projects', 'pricing', 'contact'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 200;
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPath]);

  const fontPairClass = `font-pair-${siteData.themeOptions.fontPair || 'urbanist-jakarta'}`;

  if (checkingInstall) {
    return (
      <div className={`min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-xs font-medium ${fontPairClass}`}>
        Initializing Workshop iT Runtime...
      </div>
    );
  }

  if (installStatus && !installStatus.installed) {
    return (
      <div className={fontPairClass}>
        <InstallerWizard
          status={installStatus}
          onInstallationComplete={async (redirectPath = '/') => {
            await fetchInstallStatus();
            await fetchSiteData();
            if (redirectPath && window.location.pathname !== redirectPath) {
              window.history.pushState({}, '', redirectPath);
              setCurrentPath(redirectPath);
            } else {
              setCurrentPath('/');
            }
          }}
        />
      </div>
    );
  }

  if (currentPath.startsWith('/admin')) {
    return (
      <div className={fontPairClass}>
        <AdminPanel
          onExitAdmin={(demoSlug, routePath) => {
            if (routePath) {
              navigateTo(routePath);
            } else {
              navigateTo('/', demoSlug || siteData.themeOptions.activeHomepage);
            }
          }}
          onSiteDataChanged={fetchSiteData}
        />
      </div>
    );
  }

  if (siteData.themeOptions.maintenanceMode) {
    return (
      <div className={`min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center ${fontPairClass}`}>
        <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-5">
          <p className="text-xs font-semibold text-blue-400">{siteData.settings.brandName}</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {siteData.themeOptions.maintenanceTitle || 'Scheduled Platform Maintenance'}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            {siteData.themeOptions.maintenanceMessage ||
              'We are deploying infrastructure upgrades. Client portals remain accessible shortly.'}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
            <span>{siteData.settings.email}</span>
            <span aria-hidden="true">·</span>
            <span>{siteData.settings.phone}</span>
          </div>
          <div className="pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={() => navigateTo('/admin')}
              className="px-4 py-2 rounded-lg bg-white text-slate-950 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
            >
              Administrator Sign-In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#FAFBFD] flex flex-col text-slate-800 ${fontPairClass}`}>
      {siteData.themeOptions.showAnnouncements && (
        <AnnouncementBar
          announcements={siteData.announcements}
          isVrdesk={isVrdesk}
          onNavigatePage={(route) => navigateTo(route)}
          onActionClick={() => handleOpenQuote('Advisory Audit')}
        />
      )}

      <Navbar
        brandName={siteData.settings.brandName}
        primaryCtaLabel={siteData.settings.primaryCtaLabel}
        showDemoSwitcher={siteData.themeOptions.showDemoSwitcher !== false}
        stickyHeader={siteData.themeOptions.stickyHeader !== false}
        templates={siteData.homepageTemplates}
        innerPages={siteData.innerPages}
        activeDemo={activeDemoSlug}
        defaultDemo={siteData.themeOptions.activeHomepage}
        navigationMode={effectiveNavigationMode}
        currentRoute={currentPath}
        activeVariantId={previewVariant}
        activeSection={activeSection}
        onSelectDemo={handleSelectDemo}
        onNavigatePage={(route) => navigateTo(route)}
        onOpenQuote={handleOpenQuote}
        onOpenAdmin={() => navigateTo('/admin')}
        isVrdesk={isVrdesk}
        services={siteData.services}
      />

      <main className="flex-1">
        {currentPath === '/docs' ? (
          <DocsPage
            brandName={siteData.settings.brandName}
            onNavigateHome={() => navigateTo('/')}
            onOpenAdmin={() => navigateTo('/admin')}
            onOpenQuote={handleOpenQuote}
          />
        ) : currentPath === '/book-consultation' ? (
          <BookConsultationPage
            services={siteData.services}
            onNavigatePage={(route) => navigateTo(route)}
            onOpenQuote={handleOpenQuote}
          />
        ) : currentPath === '/request-quote' ? (
          <RequestQuotePage
            services={siteData.services}
            onNavigatePage={(route) => navigateTo(route)}
          />
        ) : currentPath === '/become-va' ? (
          <BecomeVAPage onNavigatePage={(route) => navigateTo(route)} />
        ) : currentPath === '/search' ? (
          <SearchResultsPage
            services={siteData.services}
            projects={siteData.projects}
            faqs={siteData.faqs}
            onNavigatePage={(route) => navigateTo(route)}
            onOpenQuote={handleOpenQuote}
          />
        ) : innerCategory ? (
          <InnerPageView
            category={innerCategory}
            innerPages={siteData.innerPages}
            businessCategories={siteData.businessCategories}
            activeVariantId={previewVariant}
            onNavigateHome={() => navigateTo('/')}
            onNavigatePage={(route) => navigateTo(route)}
            onOpenQuote={handleOpenQuote}
            settings={siteData.settings}
            services={siteData.services}
            projects={siteData.projects}
            pricing={siteData.pricing}
            team={siteData.team}
            testimonials={siteData.testimonials}
            careers={siteData.careers}
            blogPosts={siteData.blogPosts}
            faqs={siteData.faqs}
          />
        ) : currentPath === '/' ? (
          <HomeLayouts
            activeTemplate={activeTemplate}
            navigationMode={effectiveNavigationMode}
            onNavigatePage={(route) => navigateTo(route)}
            businessCategories={siteData.businessCategories}
            settings={siteData.settings}
            themeOptions={siteData.themeOptions}
            services={siteData.services}
            projects={siteData.projects}
            pricing={siteData.pricing}
            team={siteData.team}
            testimonials={siteData.testimonials}
            careers={siteData.careers}
            blogPosts={siteData.blogPosts}
            faqs={siteData.faqs}
            onOpenQuote={handleOpenQuote}
          />
        ) : (
          <NotFoundPage onNavigatePage={(route) => navigateTo(route)} />
        )}
      </main>

      <Footer
        settings={siteData.settings}
        innerPages={siteData.innerPages}
        footerStyle={siteData.themeOptions.footerStyle}
        showNewsletter={siteData.themeOptions.showNewsletter}
        onNavigatePage={(route) => navigateTo(route)}
        onOpenQuote={() => handleOpenQuote()}
        onOpenAdmin={() => navigateTo('/admin')}
        isVrdesk={isVrdesk}
        services={siteData.services}
      />

      <QuoteModal
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        prefillService={quotePrefill}
        services={siteData.services}
      />

      {siteData.themeOptions.cookieBannerEnabled && !cookieDismissed && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 bg-slate-950 text-white border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col sm:flex-row sm:items-center gap-3">
          <p className="text-xs text-slate-300 leading-relaxed flex-1">
            {siteData.themeOptions.cookieBannerText ||
              'We use essential session cookies to deliver secure advisory workflows and analytics.'}
          </p>
          <button
            type="button"
            onClick={() => setCookieDismissed(true)}
            className="px-3.5 py-1.5 rounded-lg brand-bg text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Acknowledge
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
