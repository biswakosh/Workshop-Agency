import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { siteImages } from '../data/mockData';
import { SiteSettings } from '../types';
import { Reveal, AnimatedCounter } from './MotionPrimitives';

interface AboutSectionProps {
  onOpenQuote: () => void;
  settings?: SiteSettings;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onOpenQuote, settings }) => {
  const founded = settings?.foundedYear || '1993';

  return (
    <section id="about" className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <Reveal className="lg:col-span-6">
            <div className="card-dynamic relative h-80 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={siteImages.aboutWorkshop}
                alt="Workshop iT Advisory Strategy Session"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white flex items-end justify-between">
                <div>
                  <p className="text-xs text-slate-300">Established Heritage</p>
                  <p className="text-2xl font-bold tabular-nums mt-0.5">Since {founded}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-300">Client Retention</p>
                  <p className="text-2xl font-bold tabular-nums mt-0.5">
                    <AnimatedCounter value="98.2%" />
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={90} className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                Advisory Philosophy
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                Three decades aligning corporate finance with production software
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Most consultancies stop at slide decks. Our joint teams of financial analysts, cloud architects, and automation engineers stay accountable through deployment and post-launch unit-economics audits.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                'Direct principal-level involvement on every engagement',
                'Deterministic automation pipelines with audit trails',
                'Fixed-scope milestones with weekly executive reporting',
                '100% client ownership of code and infrastructure modules'
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Check className="w-4 h-4 brand-text shrink-0 mt-1" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={onOpenQuote}
                className="btn-dynamic inline-flex items-center gap-2 px-5 py-2.5 rounded-lg brand-bg text-white text-sm font-semibold cursor-pointer"
              >
                <span>Schedule Executive Briefing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
