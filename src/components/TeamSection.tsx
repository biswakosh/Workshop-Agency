import React from 'react';
import { Mail, MapPin } from 'lucide-react';
import { teamData } from '../data/mockData';
import { TeamMember } from '../types';
import { Reveal } from './MotionPrimitives';

interface TeamSectionProps {
  team?: TeamMember[];
}

export const TeamSection: React.FC<TeamSectionProps> = ({ team }) => {
  const activeTeam = team && team.length > 0 ? team : teamData;

  const gradients = [
    'from-slate-900 via-slate-800 to-blue-950',
    'from-slate-950 via-indigo-950 to-slate-900',
    'from-slate-900 via-teal-950 to-slate-950',
    'from-slate-950 via-slate-800 to-slate-900'
  ];

  return (
    <section id="team" className="py-20 lg:py-28 bg-[#FAFBFD] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold tracking-wider text-slate-500">
              Executive Leadership
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
              Principal architects and financial strategists leading every engagement
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeTeam.map((member, idx) => {
            const initials = member.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            const grad = gradients[idx % gradients.length];

            return (
              <Reveal key={member.id} delayMs={Math.min(idx * 65, 240)}>
                <article
                  className="card-dynamic h-full bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300"
                >
                  <div>
                    {/* Architectural SVG Monogram Header */}
                    <div className={`relative h-44 bg-gradient-to-br ${grad} p-5 flex flex-col justify-between text-white overflow-hidden`}>
                      <svg
                        aria-hidden="true"
                        className="absolute right-0 bottom-0 w-36 h-36 opacity-10 pointer-events-none"
                        viewBox="0 0 100 100"
                        fill="none"
                      >
                        <circle cx="80" cy="80" r="55" stroke="white" strokeWidth="1" />
                        <circle cx="80" cy="80" r="35" stroke="white" strokeWidth="1" />
                        <path d="M20 0V100M50 0V100M0 50H100" stroke="white" strokeWidth="0.6" />
                      </svg>

                      <div className="relative z-10 text-xs text-slate-300 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{member.location}</span>
                      </div>

                      <div className="relative z-10 flex items-center gap-3.5">
                        <div className="w-14 h-14 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-xl font-bold tracking-tight">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-white truncate">{member.name}</h3>
                          <p className="text-xs text-slate-300 truncate">{member.role}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 space-y-4">
                      <p className="text-xs text-slate-600 leading-relaxed">{member.bio}</p>

                      <div className="space-y-2.5 pt-1">
                        {member.skills.map((skill, sIdx) => (
                          <div key={sIdx} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-medium text-slate-700">
                              <span>{skill.name}</span>
                              <span className="tabular-nums text-slate-500">{skill.level}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full brand-bg rounded-full animate-progress-fill"
                                style={{ width: `${skill.level}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <a
                      href={`mailto:${member.email}`}
                      className="inline-flex items-center gap-1.5 hover:text-slate-950 font-medium truncate"
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{member.email}</span>
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
