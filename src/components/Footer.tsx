import React, { useState } from 'react';
import { Send, Check, Mail, Phone, MapPin, ArrowRight, ArrowUp } from 'lucide-react';
import { InnerPageTemplate, SiteSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  settings: SiteSettings;
  innerPages?: InnerPageTemplate[];
  footerStyle: 'dark' | 'light';
  showNewsletter: boolean;
  isVrdesk?: boolean;
  services?: any[];
  onNavigatePage: (route: string) => void;
  onOpenQuote: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  innerPages = [],
  footerStyle,
  showNewsletter,
  isVrdesk = false,
  onNavigatePage,
  onOpenQuote,
  onOpenAdmin
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subError, setSubError] = useState('');

  const isDark = footerStyle === 'dark';

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      setSubError('Please enter a valid email address.');
      return;
    }
    setSubError('');
    setSubscribing(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      });
      if (res.ok) {
        setSubscribed(true);
        setNewsletterEmail('');
        setTimeout(() => setSubscribed(false), 4500);
      } else {
        const d = await res.json().catch(() => ({}));
        setSubError(d.error || 'Subscription failed.');
      }
    } catch {
      setSubError('Connection error. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  if (isVrdesk) {
    return (
      <div className="w-full">
        {/* Vibrant Blue Newsletter Banner matching mockup */}
        {showNewsletter && (
          <section className="bg-[#0066FF] text-white py-9 border-t border-blue-500/40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                    Subscribe to Our Newsletter
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100">
                    Get helpful delegation guides, remote operations tips, and service updates.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 lg:max-w-xl">
                {subscribed ? (
                  <div className="flex-1 px-4 py-2.5 rounded-lg bg-white text-[#0066FF] text-xs font-bold flex items-center gap-2 shadow-xs">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Thanks for subscribing to VRDesk updates!</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex-1 flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Your email address"
                      aria-label="Email address for newsletter"
                      className="flex-1 px-4 py-2.5 rounded-lg bg-white text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-white/80"
                    />
                    <button
                      type="submit"
                      disabled={subscribing}
                      className="px-5 py-2.5 rounded-lg bg-[#0044CC] hover:bg-[#003399] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer shadow-xs"
                    >
                      <span>{subscribing ? 'Saving...' : 'Subscribe'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}

                <div className="hidden xl:flex flex-col items-end pl-3 border-l border-white/20 shrink-0">
                  <span className="text-[11px] font-semibold text-blue-100 mb-1">Follow Us</span>
                  <div className="flex items-center gap-2.5 text-white">
                    <a href={settings.linkedinUrl || 'https://linkedin.com'} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:opacity-80">
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                      </svg>
                    </a>
                    <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:opacity-80">
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                      </svg>
                    </a>
                    <a href={settings.twitterUrl || 'https://x.com'} target="_blank" rel="noopener noreferrer" aria-label="X" className="hover:opacity-80">
                      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
            {subError && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2 text-xs text-blue-100">
                {subError}
              </div>
            )}
          </section>
        )}

        {/* Deep Navy VRDesk Footer (#0A2246) matching mockup */}
        <footer className="bg-[#0A2246] text-slate-300 pt-14 pb-10 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
              {/* Brand Column */}
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center gap-2.5">
                  <BrandLogo size="md" theme="dark" variant="vrdesk" />
                  <span className="text-xl font-bold tracking-tight text-white">
                    {settings.brandName || 'VRDesk'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-blue-200">
                  {settings.tagline || 'Your Remote Team. Your Business Advantage.'}
                </p>
                <p className="text-xs text-slate-300/90 leading-relaxed max-w-xs">
                  Professional virtual assistant services for a smarter, more productive business—flexible remote operations worldwide.
                </p>
                <div className="flex items-center gap-3 pt-1 text-slate-300">
                  <a href={settings.linkedinUrl || 'https://linkedin.com'} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-white transition-colors">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </a>
                  <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-white transition-colors">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                    </svg>
                  </a>
                  <a href={settings.twitterUrl || 'https://x.com'} target="_blank" rel="noopener noreferrer" aria-label="X" className="hover:text-white transition-colors">
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                </div>
              </div>

              {/* Services */}
              <div className="lg:col-span-2 space-y-3">
                <h4 className="text-sm font-bold text-white">Services</h4>
                <ul className="space-y-2 text-xs text-slate-300">
                  {[
                    { label: 'Administrative Assistance', route: '/services?service=administrative-assistance' },
                    { label: 'Digital Marketing', route: '/services?service=digital-marketing' },
                    { label: 'Customer Support', route: '/services?service=customer-support' },
                    { label: 'E-commerce Support', route: '/services?service=ecommerce-support' },
                    { label: 'And More Services', route: '/services' }
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => onNavigatePage(item.route)}
                        className="hover:text-white hover:underline text-left cursor-pointer"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Company */}
              <div className="lg:col-span-2 space-y-3">
                <h4 className="text-sm font-bold text-white">Company</h4>
                <ul className="space-y-2 text-xs text-slate-300">
                  {[
                    { label: 'About Us', route: '/about' },
                    { label: 'How It Works', route: '/process' },
                    { label: 'Become a VA', route: '/become-va' },
                    { label: 'Contact', route: '/contact' },
                    { label: 'Documentation', route: '/docs' }
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => onNavigatePage(item.route)}
                        className="hover:text-white hover:underline text-left cursor-pointer"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Resources */}
              <div className="lg:col-span-2 space-y-3">
                <h4 className="text-sm font-bold text-white">Resources</h4>
                <ul className="space-y-2 text-xs text-slate-300">
                  {[
                    { label: 'Blog & Guides', route: '/insights' },
                    { label: 'FAQ', route: '/faq' },
                    { label: 'Book Consultation', route: '/book-consultation' },
                    { label: 'Request a Quote', route: '/request-quote' },
                    { label: 'Privacy Policy', route: '/legal?tab=privacy' }
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => onNavigatePage(item.route)}
                        className="hover:text-white hover:underline text-left cursor-pointer"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Get in Touch */}
              <div className="lg:col-span-2 space-y-3">
                <h4 className="text-sm font-bold text-white">Get in Touch</h4>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="tabular-nums">{settings.phone || '+1 (555) 123-4567'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span className="truncate">{settings.email || 'hello@vrdesk.com'}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>{settings.address || 'Worldwide'}</span>
                  </li>
                  <li className="pt-1">
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="text-blue-300 hover:text-white underline text-xs font-medium cursor-pointer"
                    >
                      CMS &amp; Admin Portal
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom Legal Bar + Scroll Top */}
            <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
              <p>© {new Date().getFullYear()} {settings.brandName || 'VRDesk'}. All rights reserved.</p>
              <div className="flex flex-wrap items-center gap-4">
                <button type="button" onClick={() => onNavigatePage('/legal?tab=privacy')} className="hover:text-white cursor-pointer">
                  Privacy Policy
                </button>
                <span aria-hidden="true">|</span>
                <button type="button" onClick={() => onNavigatePage('/legal?tab=terms')} className="hover:text-white cursor-pointer">
                  Terms of Service
                </button>
                <span aria-hidden="true">|</span>
                <button type="button" onClick={() => onNavigatePage('/legal?tab=service-agreement')} className="hover:text-white cursor-pointer">
                  Service Agreement
                </button>
                <span aria-hidden="true">|</span>
                <button type="button" onClick={() => onNavigatePage('/legal?tab=cookies')} className="hover:text-white cursor-pointer">
                  Cookie Preferences
                </button>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  aria-label="Scroll to top"
                  className="ml-2 w-8 h-8 rounded-full bg-[#0066FF] hover:bg-blue-500 text-white flex items-center justify-center shadow-md cursor-pointer transition-colors"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  const isRouteActive = (route: string) =>
    innerPages.length === 0 || innerPages.some((p) => p.route === route && p.enabled);

  const practiceLinks = [
    { label: 'Industry Solutions', route: '/solutions' },
    { label: 'Enterprise Integrations', route: '/integrations' },
    { label: 'ROI Calculator', route: '/roi-calculator' },
    { label: 'Advisory & Services', route: '/services' },
    { label: 'Enterprise Case Studies', route: '/projects' },
    { label: 'Retainer Plans', route: '/pricing' }
  ].filter((item) => isRouteActive(item.route));

  const companyLinks = [
    { label: 'About Workshop iT', route: '/about' },
    { label: 'Workshops & Clinics', route: '/workshops' },
    { label: 'Security & Trust Center', route: '/security' },
    { label: 'Support & SLA Desk', route: '/support' },
    { label: 'Partner Program', route: '/partners' },
    { label: 'Client Reviews', route: '/testimonials' },
    { label: 'Resources & Playbooks', route: '/resources' }
  ].filter((item) => isRouteActive(item.route));

  return (
    <footer
      className={`pt-16 pb-12 border-t transition-colors ${
        isDark
          ? 'bg-slate-950 text-slate-400 border-slate-900'
          : 'bg-white text-slate-600 border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="md" theme={isDark ? 'dark' : 'light'} />
              <span className={`text-lg font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-950'}`}>
                {settings.brandName}
              </span>
            </div>

            <p className="text-sm leading-relaxed max-w-sm">
              {settings.description}
            </p>

            <div className="text-xs space-y-1.5 pt-1">
              <p>{settings.address}</p>
              <p className="tabular-nums">{settings.phone} · {settings.email}</p>
              {settings.hours && <p className="opacity-80">{settings.hours}</p>}
              {(settings.linkedinUrl || settings.twitterUrl || settings.githubUrl) && (
                <div className="flex items-center gap-3 pt-1">
                  {settings.linkedinUrl && (
                    <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      LinkedIn
                    </a>
                  )}
                  {settings.twitterUrl && (
                    <a href={settings.twitterUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      X / Twitter
                    </a>
                  )}
                  {settings.githubUrl && (
                    <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      GitHub
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Practice Areas */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-950'}`}>
              Practice Areas
            </h4>
            <ul className="space-y-2 text-xs">
              {practiceLinks.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onNavigatePage(item.route)}
                    className={`hover:underline cursor-pointer text-left ${
                      isDark ? 'hover:text-white' : 'hover:text-slate-950'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Multi-Page Company Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-950'}`}>
              Company
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('/docs')}
                  className={`hover:underline cursor-pointer text-left ${
                    isDark ? 'hover:text-white' : 'hover:text-slate-950'
                  }`}
                >
                  Documentation &amp; Setup Guide
                </button>
              </li>
              {companyLinks.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onNavigatePage(item.route)}
                    className={`hover:underline cursor-pointer text-left ${
                      isDark ? 'hover:text-white' : 'hover:text-slate-950'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & Direct Actions */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-950'}`}>
              Executive Briefing
            </h4>
            {showNewsletter && (
              <>
                <p className="text-xs leading-relaxed">
                  Bi-weekly research notes on enterprise automation benchmarks, cloud efficiency, and corporate advisory.
                </p>

                {subscribed ? (
                  <div className="p-3 rounded-lg bg-emerald-950/90 border border-emerald-800 text-emerald-200 text-xs flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Subscribed to the executive briefing.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Corporate email address"
                      className={`px-3.5 py-2 rounded-lg border text-xs flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        isDark
                          ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500'
                          : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400'
                      }`}
                    />
                    <button
                      type="submit"
                      disabled={subscribing}
                      aria-label="Subscribe"
                      className="btn-dynamic px-4 py-2 rounded-lg brand-bg text-white text-xs font-semibold transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                )}
              </>
            )}

            <div className="pt-1 flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={onOpenQuote}
                className="brand-text hover:underline font-semibold cursor-pointer"
              >
                Schedule Discovery Call
              </button>
              <span aria-hidden="true" className="opacity-40">·</span>
              <button
                type="button"
                onClick={onOpenAdmin}
                className={`hover:underline cursor-pointer ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-950'}`}
              >
                Workshop Admin Panel
              </button>
            </div>
          </div>
        </div>

        {/* Quiet Copyright Footer */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-80">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            {isRouteActive('/legal') && (
              <button type="button" onClick={() => onNavigatePage('/legal')} className="hover:underline cursor-pointer">
                Privacy &amp; MSA Legal
              </button>
            )}
            {isRouteActive('/support') && (
              <button type="button" onClick={() => onNavigatePage('/support')} className="hover:underline cursor-pointer">
                Support &amp; SLA
              </button>
            )}
            {isRouteActive('/faq') && (
              <button type="button" onClick={() => onNavigatePage('/faq')} className="hover:underline cursor-pointer">
                FAQ
              </button>
            )}
            <button type="button" onClick={() => onNavigatePage('/docs')} className="hover:underline cursor-pointer">
              Docs
            </button>
            <button type="button" onClick={onOpenAdmin} className="hover:underline cursor-pointer">
              CMS Login
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
