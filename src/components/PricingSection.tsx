import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { pricingPackagesData } from '../data/mockData';
import { PricingPackage } from '../types';
import { Reveal, AnimatedCounter } from './MotionPrimitives';

interface PricingSectionProps {
  onSelectPlan: (planName: string) => void;
  packages?: PricingPackage[];
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  onSelectPlan,
  packages
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const activePackages = packages && packages.length > 0 ? packages : pricingPackagesData;

  return (
    <section id="pricing" className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                Retainer Engagement Models
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                Predictable monthly retainers with explicit deliverable SLAs
              </h2>
            </div>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200/80 self-start">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  billingCycle === 'annual'
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Annual Commitment (Save 20%)
              </button>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {activePackages.map((pkg, idx) => {
            const price = billingCycle === 'annual' ? pkg.annualPrice : pkg.monthlyPrice;
            return (
              <Reveal key={pkg.id} delayMs={Math.min(idx * 70, 240)}>
                <div
                  className={`card-dynamic h-full rounded-xl p-8 flex flex-col justify-between ${
                    pkg.isPopular
                      ? 'bg-slate-950 text-white border border-slate-900'
                      : 'bg-[#FAFBFD] text-slate-900 border border-slate-200'
                  }`}
                >
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl font-bold">{pkg.name}</h3>
                        {pkg.isPopular && (
                          <span className="text-xs font-semibold text-blue-400">
                            Recommended
                          </span>
                        )}
                      </div>
                      <p className={`text-sm leading-relaxed ${pkg.isPopular ? 'text-slate-300' : 'text-slate-600'}`}>
                        {pkg.tagline}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-current/10 flex items-baseline gap-2">
                      <span className="text-4xl font-bold tabular-nums tracking-tight">
                        $<AnimatedCounter value={String(price)} />
                      </span>
                      <span className={`text-xs ${pkg.isPopular ? 'text-slate-400' : 'text-slate-500'}`}>
                        / month · billed {billingCycle}
                      </span>
                    </div>

                    <ul className="space-y-3 pt-2">
                      {pkg.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm">
                          <Check className={`w-4 h-4 shrink-0 mt-0.5 ${pkg.isPopular ? 'text-blue-400' : 'brand-text'}`} />
                          <span className={pkg.isPopular ? 'text-slate-200' : 'text-slate-700'}>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-8 mt-8 border-t border-current/10">
                    <button
                      type="button"
                      onClick={() => onSelectPlan(`${pkg.name} ($${price}/mo)`)}
                      className={`btn-dynamic w-full py-3 px-4 rounded-lg text-sm font-semibold cursor-pointer ${
                        pkg.isPopular
                          ? 'brand-bg text-white'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      {pkg.actionText}
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
