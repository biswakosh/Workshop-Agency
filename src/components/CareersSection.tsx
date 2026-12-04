import React, { useState } from 'react';
import { ArrowRight, X, CheckCircle2, Loader2 } from 'lucide-react';
import { careersData } from '../data/mockData';
import { Career } from '../types';
import { Reveal } from './MotionPrimitives';

interface CareersSectionProps {
  careers?: Career[];
}

export const CareersSection: React.FC<CareersSectionProps> = ({ careers }) => {
  const [selectedRole, setSelectedRole] = useState<Career | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const activeCareers = careers && careers.length > 0 ? careers : careersData;

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setSubmitting(true);

    try {
      const res = await fetch('/api/careers/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleTitle: selectedRole.title,
          department: selectedRole.department,
          applicantName,
          applicantEmail,
          note
        })
      });

      if (res.ok) {
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setSelectedRole(null);
          setApplicantName('');
          setApplicantEmail('');
          setNote('');
        }, 2000);
      }
    } catch {
      // ignore
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="careers" className="py-20 lg:py-28 bg-[#FAFBFD] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold tracking-wider text-slate-500">
              Open Positions
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
              Join our engineering and corporate advisory teams
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={70}>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
            {activeCareers.map((role) => (
              <div
                key={role.id}
                className="p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="brand-text font-semibold">{role.department}</span>
                    <span aria-hidden="true">·</span>
                    <span>{role.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>{role.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-slate-700">{role.salary}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-950">{role.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{role.description}</p>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className="btn-dynamic inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <span>Apply for Role</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* Application Modal */}
      {selectedRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="animate-workshop-scale w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">{selectedRole.title}</h3>
                <p className="text-xs text-slate-400">
                  {selectedRole.department} · {selectedRole.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                aria-label="Close application form"
                className="p-2 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div className="p-10 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="text-lg font-bold text-slate-950">Application Received</h4>
                <p className="text-sm text-slate-600">Our hiring lead will review your profile within 3 business days.</p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Jordan Taylor"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    placeholder="jordan@domain.com"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Portfolio / Experience Summary</label>
                  <textarea
                    rows={3}
                    required
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Highlight relevant architecture, consulting, or engineering outcomes..."
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRole(null)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-lg brand-bg text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Submit Application</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
