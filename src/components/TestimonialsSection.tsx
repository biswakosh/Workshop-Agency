import React from 'react';
import { Star } from 'lucide-react';
import { testimonialsData } from '../data/mockData';
import { Testimonial } from '../types';
import { Reveal } from './MotionPrimitives';

interface TestimonialsSectionProps {
  testimonials?: Testimonial[];
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ testimonials }) => {
  const activeTestimonials = testimonials && testimonials.length > 0 ? testimonials : testimonialsData;

  return (
    <section className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                Client Outcomes
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                Verified results from enterprise engineering and finance leaders
              </h2>
            </div>

            <div className="text-xs text-slate-600 tabular-nums">
              4.9 / 5.0 Average Engagement Rating · 150+ Enterprise Audits
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activeTestimonials.map((item, idx) => {
            const initials = item.name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <Reveal key={item.id} delayMs={Math.min(idx * 65, 220)}>
                <blockquote
                  className="card-dynamic h-full bg-[#FAFBFD] border border-slate-200 rounded-xl p-7 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1 text-amber-500" aria-label={`${item.rating} out of 5 stars`}>
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      "{item.content}"
                    </p>
                  </div>

                  <footer className="pt-5 border-t border-slate-200/80 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-950 truncate">{item.name}</div>
                      <div className="text-xs text-slate-500 truncate">
                        {item.role ? `${item.role} · ` : ''}{item.company}
                      </div>
                    </div>
                  </footer>
                </blockquote>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
