import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { faqsData } from '../data/mockData';
import { FAQ } from '../types';
import { Reveal } from './MotionPrimitives';

interface FAQSectionProps {
  faqs?: FAQ[];
}

export const FAQSection: React.FC<FAQSectionProps> = ({ faqs }) => {
  const activeFaqs = faqs && faqs.length > 0 ? faqs : faqsData;
  const [openId, setOpenId] = useState<number | null>(activeFaqs[0]?.id ?? null);

  return (
    <section id="faq" className="py-20 lg:py-28 bg-[#FAFBFD] border-b border-slate-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="space-y-3 mb-10">
            <p className="text-xs font-semibold tracking-wider text-slate-500">
              Frequently Asked Questions
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
              Engagement governance, IP ownership, and platform setup
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
            {activeFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-medium brand-text">{faq.category}</span>
                      <h3 className="text-sm sm:text-base font-bold text-slate-950">{faq.question}</h3>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="animate-workshop-scale px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
