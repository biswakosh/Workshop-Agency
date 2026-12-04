import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { projectsData } from '../data/mockData';
import { Project } from '../types';
import { Reveal, AnimatedCounter } from './MotionPrimitives';

interface ProjectsSectionProps {
  onOpenQuote: () => void;
  projects?: Project[];
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  onOpenQuote,
  projects
}) => {
  const [activeFilter, setActiveFilter] = useState('All');

  const activeProjects = projects && projects.length > 0 ? projects : projectsData;

  const categories = ['All', ...Array.from(new Set(activeProjects.map((p) => p.category)))];

  const filteredProjects =
    activeFilter === 'All'
      ? activeProjects
      : activeProjects.filter((p) => p.category === activeFilter);

  return (
    <section id="projects" className="py-20 lg:py-28 bg-[#FAFBFD] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-wider text-slate-500">
                Verified Client Outcomes
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
                Production deployments and measurable ROI across industries
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200/70 self-start">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveFilter(cat)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    activeFilter === cat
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

        <div key={activeFilter} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-workshop-scale">
          {filteredProjects.map((project, idx) => (
            <Reveal key={project.id} delayMs={Math.min(idx * 55, 280)}>
              <article
                className="group card-dynamic h-full bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300"
              >
                <div>
                  <div className="relative h-52 bg-slate-200 overflow-hidden">
                    <img
                      src={project.image}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                    {project.stats && (
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-baseline justify-between text-white">
                        <span className="text-xs text-slate-200">{project.stats.label}</span>
                        <span className="text-xl font-bold">
                          <AnimatedCounter value={project.stats.value} />
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="brand-text font-medium">{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{project.location}</span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-950 leading-snug">
                      {project.title}
                    </h3>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {project.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 font-medium truncate">{project.client}</span>
                  <button
                    type="button"
                    onClick={onOpenQuote}
                    className="btn-dynamic inline-flex items-center gap-1 font-semibold brand-text hover:underline underline-offset-4 shrink-0 cursor-pointer"
                  >
                    <span>Case Brief</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
