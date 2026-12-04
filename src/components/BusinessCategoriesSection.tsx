import React, { useState } from 'react';
import { ArrowRight, Check, Layers, Clock, ArrowUpRight } from 'lucide-react';
import { BusinessCategoryOption } from '../types';
import { defaultBusinessCategories } from '../data/mockData';
import { Reveal, AnimatedCounter } from './MotionPrimitives';

interface BusinessCategoriesSectionProps {
  categories?: BusinessCategoryOption[];
  onOpenQuote: (prefill?: string) => void;
  onNavigatePage: (route: string) => void;
}

export const BusinessCategoriesSection: React.FC<BusinessCategoriesSectionProps> = ({
  categories,
  onOpenQuote,
  onNavigatePage
}) => {
  const activeCategories = (categories && categories.length > 0 ? categories : defaultBusinessCategories).filter(
    (c) => c.enabled
  );

  const sectorGroups = ['All', 'Finance & Legal', 'Tech & AI', 'Agency & Creative', 'Enterprise & Ops'];
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    activeCategories[0]?.id || ''
  );
  const [selectedOptionIdx, setSelectedOptionIdx] = useState<number>(0);

  const visibleCategories =
    selectedSector === 'All'
      ? activeCategories
      : activeCategories.filter((c) => c.sectorGroup === selectedSector);

  const currentCat =
    visibleCategories.find((c) => c.id === selectedCategoryId) ||
    visibleCategories[0] ||
    activeCategories[0];

  if (!currentCat) return null;

  const activeOptionName =
    currentCat.options[selectedOptionIdx] || currentCat.options[0] || currentCat.name;

  return (
    <section className="py-20 lg:py-24 bg-[#FAFBFD] border-b border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                Business Categories & Practice Tracks
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                Interactive workflows tailored to your industry sector
              </h2>
            </div>

            {/* Interactive Sector Filter Segmented Bar */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80 self-start">
              {sectorGroups.map((sector) => (
                <button
                  key={sector}
                  type="button"
                  onClick={() => {
                    setSelectedSector(sector);
                    const nextList =
                      sector === 'All'
                        ? activeCategories
                        : activeCategories.filter((c) => c.sectorGroup === sector);
                    if (nextList[0]) {
                      setSelectedCategoryId(nextList[0].id);
                      setSelectedOptionIdx(0);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    selectedSector === sector
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {sector === 'All' ? 'All Sectors' : sector}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Interactive Category List */}
          <div className="lg:col-span-5 space-y-2.5">
            {visibleCategories.map((cat, idx) => {
              const isSelected = cat.id === currentCat.id;
              return (
                <Reveal key={cat.id} delayMs={Math.min(idx * 45, 240)}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setSelectedOptionIdx(0);
                    }}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-950 text-white border-slate-950 translate-x-1 shadow-md'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:translate-x-0.5'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div
                        className={`text-[11px] font-medium ${
                          isSelected ? 'text-blue-400' : 'text-slate-500'
                        }`}
                      >
                        {cat.sectorGroup} · {cat.timeline}
                      </div>
                      <div className="text-sm font-bold truncate">{cat.name}</div>
                    </div>
                    <span
                      className={`font-mono-tabular text-sm font-bold shrink-0 ${
                        isSelected ? 'text-white' : 'brand-text'
                      }`}
                    >
                      {cat.outcomeMetric}
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {/* Right Animated Active Stage */}
          <div className="lg:col-span-7">
            <div
              key={currentCat.id}
              className="animate-workshop-scale h-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold brand-text">
                      {currentCat.sectorGroup}
                    </div>
                    <h3 className="text-2xl font-bold text-slate-950 tracking-tight">
                      {currentCat.name}
                    </h3>
                    <p className="text-sm text-slate-600">{currentCat.tagline}</p>
                  </div>

                  <div className="bg-slate-950 text-white rounded-xl px-5 py-3.5 text-right shrink-0">
                    <div className="text-2xl font-bold tracking-tight">
                      <AnimatedCounter value={currentCat.outcomeMetric} />
                    </div>
                    <div className="text-[11px] text-slate-300">{currentCat.outcomeLabel}</div>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {currentCat.description}
                </p>

                {/* Interactive Option Selector Controls */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 brand-text" />
                      <span>Select Focus Capability Option</span>
                    </span>
                    <span className="text-slate-500 flex items-center gap-1 font-mono-tabular">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{currentCat.timeline}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentCat.options.map((opt, idx) => {
                      const isOptActive = idx === selectedOptionIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedOptionIdx(idx)}
                          className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all duration-150 flex items-center justify-between gap-2 cursor-pointer ${
                            isOptActive
                              ? 'border-blue-600 bg-blue-50/70 text-slate-950'
                              : 'border-slate-200 bg-[#FAFBFD] text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span className="truncate">{opt}</span>
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                              isOptActive ? 'opacity-100 brand-text' : 'opacity-25 text-slate-400'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onOpenQuote(`${currentCat.name} — ${activeOptionName}`)}
                  className="btn-dynamic px-5 py-2.5 rounded-lg brand-bg text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Scope "{activeOptionName}"</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigatePage(currentCat.targetRoute || '/services')}
                  className="text-xs font-semibold text-slate-700 hover:text-slate-950 inline-flex items-center gap-1 hover:underline underline-offset-4 cursor-pointer"
                >
                  <span>Open Full Practice Directory</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
