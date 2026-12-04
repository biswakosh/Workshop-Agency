import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { servicesData } from '../data/mockData';
import { Service } from '../types';
import { Reveal } from './MotionPrimitives';

interface ServicesSectionProps {
  onSelectService: (serviceName: string) => void;
  services?: Service[];
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectService,
  services
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDetailService, setSelectedDetailService] = useState<Service | null>(null);

  const activeServices = services && services.length > 0 ? services : servicesData;

  const categories = [
    'All',
    ...Array.from(new Set(activeServices.map((s) => s.category)))
  ];

  const filteredServices =
    selectedCategory === 'All'
      ? activeServices
      : activeServices.filter((s) => s.category === selectedCategory);

  return (
    <section id="services" className="py-20 lg:py-28 bg-white border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Controls */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                Practice Capabilities
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                Specialized advisory and engineering for measurable margins
              </h2>
            </div>

            {/* Interactive Filter Segmented Bar */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Services Grid */}
        <div key={selectedCategory} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-workshop-scale">
          {filteredServices.map((service, idx) => (
            <Reveal key={service.id} delayMs={Math.min(idx * 55, 280)}>
              <article
                className="group card-dynamic h-full bg-[#FAFBFD] border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-slate-300"
              >
                <div className="relative h-48 bg-slate-200 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-medium text-slate-700">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="brand-text font-medium">{service.tag}</span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-950 leading-snug">
                      {service.name}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setSelectedDetailService(service)}
                      className="text-xs font-semibold text-slate-700 hover:text-slate-950 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      View Deliverables
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.name)}
                      className="btn-dynamic inline-flex items-center gap-1.5 text-xs font-semibold brand-text hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      <span>Request Scope</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Deliverable Detail Modal */}
      {selectedDetailService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="animate-workshop-scale w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="relative h-52 bg-slate-900">
              <img
                src={selectedDetailService.image}
                alt={selectedDetailService.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedDetailService(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 p-2 rounded-lg bg-slate-950/70 text-white hover:bg-slate-950 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="text-xs text-slate-300">
                  {selectedDetailService.category} · {selectedDetailService.tag}
                </div>
                <h3 className="text-xl font-bold mt-1">{selectedDetailService.name}</h3>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedDetailService.description}
              </p>

              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                  Included Deliverables
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedDetailService.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                      <Check className="w-4 h-4 brand-text shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDetailService(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const name = selectedDetailService.name;
                    setSelectedDetailService(null);
                    onSelectService(name);
                  }}
                  className="px-5 py-2 rounded-lg brand-bg text-white text-xs font-semibold cursor-pointer"
                >
                  Schedule Call for This Practice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
