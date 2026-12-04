import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Copy,
  Check,
  FileText,
  X,
  Lock,
  Printer,
  MessageSquare,
  Phone,
  Calendar,
  Mail,
  LayoutGrid,
  List,
  ArrowRight,
  ArrowLeft,
  Search,
  Edit3,
  ShieldCheck,
  KeyRound,
  Database,
  Globe,
  RefreshCw,
  Ban,
  CheckCircle2
} from 'lucide-react';
import {
  Deal,
  ClientEngagement,
  Invoice,
  OpsTask,
  MediaAsset,
  AuditLogEntry
} from '../types';

export function exportCsvFile(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const stageDotColor: Record<Deal['stage'], string> = {
  qualification: 'bg-slate-400',
  proposal: 'bg-blue-600',
  negotiation: 'bg-amber-500',
  won: 'bg-emerald-600',
  lost: 'bg-red-500'
};

const stageLabel: Record<Deal['stage'], string> = {
  qualification: 'Qualification',
  proposal: 'Proposal Sent',
  negotiation: 'Negotiation',
  won: 'Closed Won',
  lost: 'Closed Lost'
};

/* ============================================================================
   1. CRM PIPELINE & DEAL TRACKER
============================================================================ */
interface CrmPipelinePanelProps {
  deals: Deal[];
  currencySymbol: string;
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const CrmPipelinePanel: React.FC<CrmPipelinePanelProps> = ({
  deals,
  currencySymbol,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [selectedDealForActivities, setSelectedDealForActivities] = useState<Deal | null>(null);
  const [activityForm, setActivityForm] = useState({
    type: 'note' as 'note' | 'call' | 'meeting' | 'email',
    title: '',
    note: '',
    date: new Date().toISOString().slice(0, 10)
  });
  const [isSubmittingActivity, setIsSubmittingActivity] = useState(false);

  const [form, setForm] = useState({
    title: '',
    company: '',
    contactName: '',
    contactEmail: '',
    value: '25000',
    stage: 'qualification' as Deal['stage'],
    owner: 'Brooklyn Simmons',
    expectedClose: '2026-12-30',
    notes: ''
  });

  const openDeals = deals.filter((d) => d.stage !== 'lost' && d.stage !== 'won');
  const totalPipeline = openDeals.reduce((sum, d) => sum + d.value, 0);
  const weightedForecast = Math.round(
    deals.filter((d) => d.stage !== 'lost').reduce((sum, d) => sum + d.value * ((d.probability || 50) / 100), 0)
  );
  const wonRevenue = deals.filter((d) => d.stage === 'won').reduce((sum, d) => sum + d.value, 0);
  const winRate = deals.filter((d) => d.stage === 'won' || d.stage === 'lost').length > 0
    ? Math.round((deals.filter((d) => d.stage === 'won').length / deals.filter((d) => d.stage === 'won' || d.stage === 'lost').length) * 100)
    : 100;

  const filteredDeals = deals.filter((d) => {
    const matchesStage = stageFilter === 'all' || d.stage === stageFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.company.toLowerCase().includes(q) ||
      d.contactName.toLowerCase().includes(q) ||
      d.owner.toLowerCase().includes(q);
    return matchesStage && matchesSearch;
  });

  const KANBAN_STAGES: { id: Deal['stage']; label: string; prob: number }[] = [
    { id: 'qualification', label: 'Qualification', prob: 25 },
    { id: 'proposal', label: 'Proposal Sent', prob: 50 },
    { id: 'negotiation', label: 'Negotiation', prob: 75 },
    { id: 'won', label: 'Closed Won', prob: 100 },
    { id: 'lost', label: 'Closed Lost', prob: 0 }
  ];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/deals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ ...form, value: Number(form.value || 0) })
    });
    if (res.ok) {
      setForm({
        title: '',
        company: '',
        contactName: '',
        contactEmail: '',
        value: '25000',
        stage: 'qualification',
        owner: 'Brooklyn Simmons',
        expectedClose: '2026-12-30',
        notes: ''
      });
      setShowCreateModal(false);
      await onRefresh();
      onNotice('Opportunity added to CRM pipeline.');
    } else {
      onError('Could not add deal.');
    }
  };

  const handleSaveEditDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDeal) return;
    const res = await fetch(`/api/admin/deals/${editingDeal.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingDeal)
    });
    if (res.ok) {
      setEditingDeal(null);
      await onRefresh();
      onNotice(`Updated deal "${editingDeal.title}".`);
    } else {
      onError('Could not update deal.');
    }
  };

  const handleStageChange = async (id: string, stage: Deal['stage']) => {
    const res = await fetch(`/api/admin/deals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ stage })
    });
    if (res.ok) {
      await onRefresh();
      onNotice(`Deal moved to ${stageLabel[stage]}.`);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/deals/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token }
    });
    if (res.ok) {
      if (selectedDealForActivities?.id === id) setSelectedDealForActivities(null);
      if (editingDeal?.id === id) setEditingDeal(null);
      await onRefresh();
      onNotice('Deal removed from pipeline.');
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDealForActivities) return;
    setIsSubmittingActivity(true);
    try {
      const res = await fetch(`/api/admin/deals/${selectedDealForActivities.id}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify(activityForm)
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedDealForActivities(data.deal);
        setActivityForm({
          type: 'note',
          title: '',
          note: '',
          date: new Date().toISOString().slice(0, 10)
        });
        await onRefresh();
        onNotice('Activity logged to deal timeline.');
      } else {
        onError('Failed to log activity.');
      }
    } finally {
      setIsSubmittingActivity(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Active Open Pipeline</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">
            {currencySymbol}{totalPipeline.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">{openDeals.length} open opportunities</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Weighted Forecast</div>
          <div className="text-2xl font-bold text-blue-700 font-mono-tabular mt-1.5">
            {currencySymbol}{weightedForecast.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">Probability-adjusted yield</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Closed Won Revenue</div>
          <div className="text-2xl font-bold text-emerald-700 font-mono-tabular mt-1.5">
            {currencySymbol}{wonRevenue.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono-tabular">{winRate}% closed win rate</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Tracked Opportunities</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">{deals.length}</div>
          <div className="text-xs text-slate-500 mt-1">Across 5 funnel stages</div>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-slate-100 p-1 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'kanban' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Pipeline Board</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'table' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Deal Ledger</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, account, owner..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 w-56 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              exportCsvFile(
                'workshop-crm-deals.csv',
                ['ID', 'Title', 'Company', 'Contact', 'Owner', 'Value', 'Stage', 'Probability%', 'CloseDate'],
                deals.map((d) => [d.id, d.title, d.company, d.contactName, d.owner, d.value, d.stage, d.probability, d.expectedClose])
              )
            }
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Opportunity</span>
          </button>
        </div>
      </div>

      {/* KANBAN BOARD VIEW (Full Width 5 Columns) */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {KANBAN_STAGES.map((col) => {
            const stageDeals = filteredDeals.filter((d) => d.stage === col.id);
            const stageValue = stageDeals.reduce((sum, d) => sum + d.value, 0);

            return (
              <div key={col.id} className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 flex flex-col min-h-[480px]">
                <div className="pb-2.5 mb-2.5 border-b border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 inline-flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${stageDotColor[col.id]}`} />
                      <span>{col.label}</span>
                    </span>
                    <span className="text-xs font-mono-tabular font-semibold text-slate-500">
                      {stageDeals.length}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-tabular text-slate-500 mt-1">
                    {currencySymbol}{stageValue.toLocaleString()} · {col.prob}% weight
                  </div>
                </div>

                <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[620px] pr-0.5">
                  {stageDeals.length === 0 ? (
                    <div className="h-28 border border-dashed border-slate-300 rounded-lg flex items-center justify-center text-xs text-slate-400">
                      No deals in stage
                    </div>
                  ) : (
                    stageDeals.map((d) => (
                      <div
                        key={d.id}
                        className="bg-white border border-slate-200 hover:border-slate-300 rounded-lg p-3.5 space-y-2.5 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-950 truncate">{d.title}</h4>
                            <div className="text-[11px] font-medium text-blue-700 truncate mt-0.5">{d.company}</div>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingDeal({ ...d })}
                              className="text-slate-400 hover:text-blue-700 p-1 cursor-pointer"
                              aria-label="Edit deal"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(d.id)}
                              className="text-slate-300 hover:text-red-600 p-1 cursor-pointer"
                              aria-label="Delete deal"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                          <span className="text-xs font-bold text-slate-950 font-mono-tabular">
                            {currencySymbol}{d.value.toLocaleString()}
                          </span>
                          <span className="text-[11px] font-mono-tabular text-slate-500">{d.expectedClose}</span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="truncate max-w-[110px]">{d.contactName || d.owner}</span>
                          <button
                            type="button"
                            onClick={() => setSelectedDealForActivities(d)}
                            className="text-blue-700 hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>{(d.activities || []).length} logs</span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                          {col.id !== 'qualification' && (
                            <button
                              type="button"
                              onClick={() => {
                                const prevIdx = KANBAN_STAGES.findIndex((s) => s.id === col.id) - 1;
                                if (prevIdx >= 0) handleStageChange(d.id, KANBAN_STAGES[prevIdx].id);
                              }}
                              className="text-slate-600 hover:text-slate-950 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <ArrowLeft className="w-3 h-3" />
                              <span>Back</span>
                            </button>
                          )}
                          {col.id !== 'lost' && (
                            <button
                              type="button"
                              onClick={() => {
                                const nextIdx = KANBAN_STAGES.findIndex((s) => s.id === col.id) + 1;
                                if (nextIdx < KANBAN_STAGES.length) handleStageChange(d.id, KANBAN_STAGES[nextIdx].id);
                              }}
                              className="text-blue-700 hover:text-blue-900 font-semibold inline-flex items-center gap-1 ml-auto cursor-pointer"
                            >
                              <span>Advance</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap gap-1 bg-slate-50 text-xs">
            {['all', 'qualification', 'proposal', 'negotiation', 'won', 'lost'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`px-3 py-1 rounded-md capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                  stageFilter === st ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {st === 'all' ? 'All Stages' : stageLabel[st as Deal['stage']]}
              </button>
            ))}
          </div>

          {filteredDeals.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">No opportunities match your criteria</div>
              <p className="text-xs text-slate-500">Adjust your stage filter or log a new enterprise deal.</p>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer"
              >
                New Opportunity
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Opportunity</th>
                    <th className="px-5 py-3 font-semibold">Account &amp; Contact</th>
                    <th className="px-5 py-3 font-semibold">Owner</th>
                    <th className="px-5 py-3 font-semibold">Expected Close</th>
                    <th className="px-5 py-3 font-semibold">Stage</th>
                    <th className="px-5 py-3 font-semibold text-right">Value</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDeals.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <div className="font-semibold text-slate-950">{d.title}</div>
                        {d.notes && <div className="text-[11px] text-slate-500 truncate max-w-xs">{d.notes}</div>}
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-slate-900">{d.company}</div>
                        <div className="text-[11px] text-slate-500">{d.contactName}</div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{d.owner}</td>
                      <td className="px-5 py-3 font-mono-tabular text-slate-600">{d.expectedClose}</td>
                      <td className="px-5 py-3">
                        <select
                          value={d.stage}
                          onChange={(e) => handleStageChange(d.id, e.target.value as Deal['stage'])}
                          className="px-2.5 py-1 rounded-md border border-slate-300 text-xs bg-white"
                        >
                          <option value="qualification">Qualification</option>
                          <option value="proposal">Proposal Sent</option>
                          <option value="negotiation">Negotiation</option>
                          <option value="won">Closed Won</option>
                          <option value="lost">Closed Lost</option>
                        </select>
                      </td>
                      <td className="px-5 py-3 text-right font-mono-tabular">
                        <div className="font-bold text-slate-950">{currencySymbol}{d.value.toLocaleString()}</div>
                        <div className="text-[11px] text-slate-500">{d.probability}% prob</div>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedDealForActivities(d)}
                            className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-blue-700 hover:bg-blue-50 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>{(d.activities || []).length}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDeal({ ...d })}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label="Edit deal"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(d.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label="Delete deal"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* CREATE OPPORTUNITY MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-950">New CRM Opportunity</h3>
                <p className="text-xs text-slate-500">Add a qualified opportunity to the enterprise sales pipeline.</p>
              </div>
              <button type="button" onClick={() => setShowCreateModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Opportunity Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Multi-Region ERP Modernization"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Account / Company</label>
                  <input
                    type="text"
                    required
                    placeholder="Acme Corp"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Deal Owner</label>
                  <input
                    type="text"
                    value={form.owner}
                    onChange={(e) => setForm({ ...form, owner: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Primary Contact</label>
                  <input
                    type="text"
                    placeholder="Decision Maker"
                    value={form.contactName}
                    onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    placeholder="name@company.com"
                    value={form.contactEmail}
                    onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Deal Value ({currencySymbol})</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Stage</label>
                  <select
                    value={form.stage}
                    onChange={(e) => setForm({ ...form, stage: e.target.value as Deal['stage'] })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="qualification">Qualification</option>
                    <option value="proposal">Proposal Sent</option>
                    <option value="negotiation">Negotiation</option>
                    <option value="won">Closed Won</option>
                    <option value="lost">Closed Lost</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Close Date</label>
                  <input
                    type="date"
                    value={form.expectedClose}
                    onChange={(e) => setForm({ ...form, expectedClose: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deal Notes &amp; Next Step</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer">
                Create Opportunity
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT OPPORTUNITY MODAL */}
      {editingDeal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditDeal} className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-950">Edit Opportunity</h3>
                <p className="text-xs text-slate-500">{editingDeal.company} · {editingDeal.title}</p>
              </div>
              <button type="button" onClick={() => setEditingDeal(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={editingDeal.title}
                    onChange={(e) => setEditingDeal({ ...editingDeal, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Company</label>
                  <input
                    type="text"
                    required
                    value={editingDeal.company}
                    onChange={(e) => setEditingDeal({ ...editingDeal, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Name</label>
                  <input
                    type="text"
                    value={editingDeal.contactName}
                    onChange={(e) => setEditingDeal({ ...editingDeal, contactName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Owner</label>
                  <input
                    type="text"
                    value={editingDeal.owner}
                    onChange={(e) => setEditingDeal({ ...editingDeal, owner: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Value ({currencySymbol})</label>
                  <input
                    type="number"
                    min={0}
                    value={editingDeal.value}
                    onChange={(e) => setEditingDeal({ ...editingDeal, value: Number(e.target.value || 0) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Probability (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editingDeal.probability}
                    onChange={(e) => setEditingDeal({ ...editingDeal, probability: Number(e.target.value || 0) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Close Date</label>
                  <input
                    type="date"
                    value={editingDeal.expectedClose}
                    onChange={(e) => setEditingDeal({ ...editingDeal, expectedClose: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pipeline Stage</label>
                <select
                  value={editingDeal.stage}
                  onChange={(e) => setEditingDeal({ ...editingDeal, stage: e.target.value as Deal['stage'] })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="qualification">Qualification</option>
                  <option value="proposal">Proposal Sent</option>
                  <option value="negotiation">Negotiation</option>
                  <option value="won">Closed Won</option>
                  <option value="lost">Closed Lost</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={editingDeal.notes || ''}
                  onChange={(e) => setEditingDeal({ ...editingDeal, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingDeal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DEAL ACTIVITY & TIMELINE MODAL */}
      {selectedDealForActivities && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-blue-700">Deal Activity &amp; Follow-up Timeline</div>
                <h3 className="text-base font-bold text-slate-950 mt-0.5">{selectedDealForActivities.title}</h3>
                <p className="text-xs text-slate-500 font-mono-tabular">
                  {selectedDealForActivities.company} · {currencySymbol}{selectedDealForActivities.value.toLocaleString()} · {stageLabel[selectedDealForActivities.stage]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDealForActivities(null)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-6 flex-1">
              <form onSubmit={handleAddActivity} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="text-xs font-bold text-slate-900">Record New Interaction</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={activityForm.type}
                    onChange={(e) => setActivityForm({ ...activityForm, type: e.target.value as any })}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="note">Internal Note</option>
                    <option value="call">Phone Call</option>
                    <option value="meeting">Executive Meeting</option>
                    <option value="email">Email Follow-up</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Subject or milestone"
                    value={activityForm.title}
                    onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Summary notes, commitments, or objections..."
                  value={activityForm.note}
                  onChange={(e) => setActivityForm({ ...activityForm, note: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <div className="flex items-center justify-between">
                  <input
                    type="date"
                    value={activityForm.date}
                    onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-tabular bg-white"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingActivity}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    {isSubmittingActivity ? 'Logging...' : 'Save Interaction'}
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                <div className="text-xs font-bold text-slate-900">Activity Stream ({(selectedDealForActivities.activities || []).length})</div>
                {(!selectedDealForActivities.activities || selectedDealForActivities.activities.length === 0) ? (
                  <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-lg">
                    No interactions logged yet.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {selectedDealForActivities.activities.map((act) => {
                      const Icon =
                        act.type === 'call' ? Phone : act.type === 'meeting' ? Calendar : act.type === 'email' ? Mail : MessageSquare;
                      return (
                        <div key={act.id} className="p-4 bg-white space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                              <Icon className="w-3.5 h-3.5 text-blue-600" />
                              <span>{act.title}</span>
                              <span className="text-[11px] font-normal text-slate-400">· {act.type}</span>
                            </span>
                            <span className="text-[11px] text-slate-500 font-mono-tabular">{act.date}</span>
                          </div>
                          <p className="text-xs text-slate-700 whitespace-pre-wrap">{act.note}</p>
                          <div className="text-[11px] text-slate-400">Logged by {act.author}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDealForActivities(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   2. INVOICES & BILLING LEDGER
============================================================================ */
interface BillingInvoicesPanelProps {
  invoices: Invoice[];
  brandName: string;
  brandAddress: string;
  brandEmail: string;
  currencySymbol: string;
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const BillingInvoicesPanel: React.FC<BillingInvoicesPanelProps> = ({
  invoices,
  brandName,
  brandAddress,
  brandEmail,
  currencySymbol,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [form, setForm] = useState({
    clientName: '',
    clientEmail: '',
    serviceDescription: 'Monthly Advisory & Systems Retainer',
    amount: '4800',
    dueDate: '2026-12-20',
    status: 'sent' as Invoice['status']
  });

  const paidTotal = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0);
  const pendingTotal = invoices.filter((i) => i.status === 'sent').reduce((s, i) => s + i.amount, 0);
  const overdueTotal = invoices.filter((i) => i.status === 'overdue').reduce((s, i) => s + i.amount, 0);

  const visibleInvoices = invoices.filter((i) => {
    const matchesStatus = statusFilter === 'all' || i.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      i.invoiceNumber.toLowerCase().includes(q) ||
      i.clientName.toLowerCase().includes(q) ||
      i.serviceDescription.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ ...form, amount: Number(form.amount || 0) })
    });
    if (res.ok) {
      setForm({
        clientName: '',
        clientEmail: '',
        serviceDescription: 'Monthly Advisory & Systems Retainer',
        amount: '4800',
        dueDate: '2026-12-20',
        status: 'sent'
      });
      setShowCreateModal(false);
      await onRefresh();
      onNotice('Invoice generated & logged.');
    } else {
      onError('Could not generate invoice.');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvoice) return;
    const res = await fetch(`/api/admin/invoices/${editingInvoice.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingInvoice)
    });
    if (res.ok) {
      setEditingInvoice(null);
      await onRefresh();
      onNotice(`Updated ${editingInvoice.invoiceNumber}.`);
    } else {
      onError('Could not update invoice.');
    }
  };

  const handleStatusChange = async (id: string, status: Invoice['status']) => {
    const res = await fetch(`/api/admin/invoices/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      await onRefresh();
      onNotice(`Invoice marked ${status}.`);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/invoices/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': token }
    });
    if (res.ok) {
      await onRefresh();
      onNotice('Invoice deleted.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Collected Revenue (Paid)</div>
          <div className="text-2xl font-bold text-emerald-700 font-mono-tabular mt-1.5">
            {currencySymbol}{paidTotal.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">{invoices.filter((i) => i.status === 'paid').length} settled invoices</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Awaiting Settlement (Sent)</div>
          <div className="text-2xl font-bold text-blue-700 font-mono-tabular mt-1.5">
            {currencySymbol}{pendingTotal.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">{invoices.filter((i) => i.status === 'sent').length} open receivables</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Overdue Receivables</div>
          <div className="text-2xl font-bold text-red-700 font-mono-tabular mt-1.5">
            {currencySymbol}{overdueTotal.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">{invoices.filter((i) => i.status === 'overdue').length} requiring follow-up</div>
        </div>
      </div>

      {/* Invoices Full-Width Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              {['all', 'draft', 'sent', 'paid', 'overdue'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-md capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                    statusFilter === st ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter invoice #, client..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs w-52"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                exportCsvFile(
                  'workshop-invoices.csv',
                  ['Invoice#', 'Client', 'Email', 'Description', 'Amount', 'DueDate', 'Status'],
                  invoices.map((i) => [i.invoiceNumber, i.clientName, i.clientEmail, i.serviceDescription, i.amount, i.dueDate, i.status])
                )
              }
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Issue Invoice</span>
            </button>
          </div>
        </div>

        {visibleInvoices.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="text-sm font-semibold text-slate-900">No invoices found</div>
            <p className="text-xs text-slate-500">Issue a new client invoice or clear your status filters.</p>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer"
            >
              Issue Invoice
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Invoice #</th>
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-5 py-3 font-semibold">Description</th>
                  <th className="px-5 py-3 font-semibold">Due Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Amount</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono-tabular font-bold text-slate-950 whitespace-nowrap">{inv.invoiceNumber}</td>
                    <td className="px-5 py-3">
                      <div className="font-semibold text-slate-950">{inv.clientName}</div>
                      <div className="text-[11px] text-slate-500">{inv.clientEmail}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600 max-w-xs truncate">{inv.serviceDescription}</td>
                    <td className="px-5 py-3 font-mono-tabular text-slate-600 whitespace-nowrap">{inv.dueDate}</td>
                    <td className="px-5 py-3">
                      <select
                        value={inv.status}
                        onChange={(e) => handleStatusChange(inv.id, e.target.value as Invoice['status'])}
                        className={`px-2 py-1 rounded-md border text-xs bg-white font-medium ${
                          inv.status === 'paid'
                            ? 'border-emerald-300 text-emerald-800'
                            : inv.status === 'overdue'
                            ? 'border-red-300 text-red-700'
                            : 'border-slate-300 text-slate-700'
                        }`}
                      >
                        <option value="draft">Draft</option>
                        <option value="sent">Sent</option>
                        <option value="paid">Paid</option>
                        <option value="overdue">Overdue</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right font-mono-tabular font-bold text-slate-950 whitespace-nowrap">
                      {currencySymbol}{inv.amount.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewInvoice(inv)}
                          className="px-2.5 py-1 rounded-md border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Receipt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingInvoice({ ...inv })}
                          className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                          aria-label="Edit invoice"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(inv.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label="Delete invoice"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE INVOICE MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Issue Client Invoice</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <input
                type="text"
                required
                placeholder="Client / Company Name"
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
              <input
                type="email"
                placeholder="Accounts Payable Email"
                value={form.clientEmail}
                onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Line Item / Retainer Description"
                value={form.serviceDescription}
                onChange={(e) => setForm({ ...form, serviceDescription: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Amount ({currencySymbol})</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Initial Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as Invoice['status'] })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
                Generate Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT INVOICE MODAL */}
      {editingInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEdit} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950 font-mono-tabular">Edit {editingInvoice.invoiceNumber}</h3>
              <button type="button" onClick={() => setEditingInvoice(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={editingInvoice.clientName}
                onChange={(e) => setEditingInvoice({ ...editingInvoice, clientName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
              <input
                type="email"
                value={editingInvoice.clientEmail}
                onChange={(e) => setEditingInvoice({ ...editingInvoice, clientEmail: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
              <input
                type="text"
                required
                value={editingInvoice.serviceDescription}
                onChange={(e) => setEditingInvoice({ ...editingInvoice, serviceDescription: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min={1}
                  value={editingInvoice.amount}
                  onChange={(e) => setEditingInvoice({ ...editingInvoice, amount: Number(e.target.value || 0) })}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
                <input
                  type="date"
                  value={editingInvoice.dueDate}
                  onChange={(e) => setEditingInvoice({ ...editingInvoice, dueDate: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
              <select
                value={editingInvoice.status}
                onChange={(e) => setEditingInvoice({ ...editingInvoice, status: e.target.value as Invoice['status'] })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingInvoice(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RECEIPT PREVIEW MODAL */}
      {previewInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-semibold text-blue-700">{brandName}</div>
                <h3 className="text-lg font-bold text-slate-950 font-mono-tabular mt-0.5">
                  {previewInvoice.invoiceNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewInvoice(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-slate-500">Billed To</div>
                <div className="font-bold text-slate-950 mt-0.5">{previewInvoice.clientName}</div>
                <div className="text-slate-600">{previewInvoice.clientEmail}</div>
              </div>
              <div className="text-right">
                <div className="text-slate-500">Status &amp; Due Date</div>
                <div className="font-bold text-slate-950 capitalize mt-0.5">{previewInvoice.status}</div>
                <div className="font-mono-tabular text-slate-600">Due {previewInvoice.dueDate}</div>
              </div>
            </div>

            <div className="border-y border-slate-200 py-4 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-800">{previewInvoice.serviceDescription}</span>
              <span className="font-bold font-mono-tabular text-base text-slate-950">
                {currencySymbol}{previewInvoice.amount.toLocaleString()}
              </span>
            </div>

            <div className="text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
              <span>{brandAddress} · {brandEmail}</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   3. OPERATIONS: CLIENT ENGAGEMENTS & TASK BOARD
============================================================================ */
interface OperationsPanelProps {
  engagements: ClientEngagement[];
  tasks: OpsTask[];
  currencySymbol: string;
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const OperationsPanel: React.FC<OperationsPanelProps> = ({
  engagements,
  tasks,
  currencySymbol,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [opsTab, setOpsTab] = useState<'engagements' | 'tasks'>('engagements');
  const [taskStatusFilter, setTaskStatusFilter] = useState<string>('all');
  const [showAddEngModal, setShowAddEngModal] = useState(false);
  const [editingEng, setEditingEng] = useState<ClientEngagement | null>(null);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<OpsTask | null>(null);

  const [engForm, setEngForm] = useState({
    clientName: '',
    projectTitle: '',
    practiceArea: 'AI & Automation Engineering',
    leadConsultant: 'Brooklyn Simmons',
    mrr: '4500',
    nextMilestone: 'Architecture Sign-Off'
  });
  const [taskForm, setTaskForm] = useState({
    title: '',
    clientOrProject: '',
    assignee: 'Devon Lane',
    priority: 'medium' as OpsTask['priority'],
    dueDate: '2026-12-10'
  });

  const activeMrr = engagements.filter((e) => e.status !== 'on-hold').reduce((s, e) => s + e.mrr, 0);
  const openTasks = tasks.filter((t) => t.status !== 'done').length;
  const visibleTasks = tasks.filter((t) => taskStatusFilter === 'all' || t.status === taskStatusFilter);

  const handleAddEngagement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/engagements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ ...engForm, mrr: Number(engForm.mrr || 0) })
    });
    if (res.ok) {
      setEngForm({
        clientName: '',
        projectTitle: '',
        practiceArea: 'AI & Automation Engineering',
        leadConsultant: 'Brooklyn Simmons',
        mrr: '4500',
        nextMilestone: 'Architecture Sign-Off'
      });
      setShowAddEngModal(false);
      await onRefresh();
      onNotice('Client retainer engagement tracked.');
    } else {
      onError('Could not add engagement.');
    }
  };

  const handleSaveEditEngagement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEng) return;
    const res = await fetch(`/api/admin/engagements/${editingEng.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingEng)
    });
    if (res.ok) {
      setEditingEng(null);
      await onRefresh();
      onNotice('Engagement updated.');
    } else {
      onError('Could not update engagement.');
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(taskForm)
    });
    if (res.ok) {
      setTaskForm({
        title: '',
        clientOrProject: '',
        assignee: 'Devon Lane',
        priority: 'medium',
        dueDate: '2026-12-10'
      });
      setShowAddTaskModal(false);
      await onRefresh();
      onNotice('Operations task added.');
    } else {
      onError('Could not add task.');
    }
  };

  const handleSaveEditTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    const res = await fetch(`/api/admin/tasks/${editingTask.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingTask)
    });
    if (res.ok) {
      setEditingTask(null);
      await onRefresh();
      onNotice('Task updated.');
    } else {
      onError('Could not update task.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-1 p-1 bg-slate-100 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setOpsTab('engagements')}
            className={`px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
              opsTab === 'engagements' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            Client Engagements ({engagements.length}) · MRR {currencySymbol}{activeMrr.toLocaleString()}
          </button>
          <button
            type="button"
            onClick={() => setOpsTab('tasks')}
            className={`px-3 py-1.5 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
              opsTab === 'tasks' ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
            }`}
          >
            Delivery Task Board ({openTasks} Open)
          </button>
        </div>

        <button
          type="button"
          onClick={() => (opsTab === 'engagements' ? setShowAddEngModal(true) : setShowAddTaskModal(true))}
          className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{opsTab === 'engagements' ? 'Add Engagement' : 'Add Delivery Task'}</span>
        </button>
      </div>

      {opsTab === 'engagements' ? (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Client &amp; Project</th>
                  <th className="px-5 py-3 font-semibold">Practice Lead</th>
                  <th className="px-5 py-3 font-semibold">Next Milestone</th>
                  <th className="px-5 py-3 font-semibold">Progress</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">MRR</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {engagements.map((eng) => (
                  <tr key={eng.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="font-bold text-slate-950">{eng.clientName}</div>
                      <div className="text-[11px] text-slate-500">{eng.projectTitle}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{eng.leadConsultant}</td>
                    <td className="px-5 py-3 text-slate-700">{eng.nextMilestone}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={eng.progress}
                          onChange={async (e) => {
                            await fetch(`/api/admin/engagements/${eng.id}`, {
                              method: 'PUT',
                              headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                              body: JSON.stringify({ progress: Number(e.target.value) })
                            });
                            await onRefresh();
                          }}
                          className="w-24 accent-blue-600 cursor-pointer"
                        />
                        <span className="font-mono-tabular font-semibold text-slate-800 w-9">{eng.progress}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={eng.status}
                        onChange={async (e) => {
                          await fetch(`/api/admin/engagements/${eng.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                            body: JSON.stringify({ status: e.target.value })
                          });
                          await onRefresh();
                        }}
                        className="px-2 py-1 rounded-md border border-slate-300 text-xs bg-white"
                      >
                        <option value="discovery">Discovery</option>
                        <option value="architecture">Architecture</option>
                        <option value="active-sprint">Active Sprint</option>
                        <option value="launched">Launched</option>
                        <option value="on-hold">On Hold</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right font-mono-tabular font-bold text-slate-950">
                      {currencySymbol}{eng.mrr.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingEng({ ...eng })}
                          className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                          aria-label="Edit engagement"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/engagements/${eng.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                            await onRefresh();
                            onNotice('Engagement removed.');
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-1 text-xs">
            {['all', 'todo', 'in-progress', 'review', 'done'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setTaskStatusFilter(st)}
                className={`px-2.5 py-1 rounded-md capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                  taskStatusFilter === st ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                {st === 'all' ? 'All Tasks' : st.replace('-', ' ')}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Task</th>
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-5 py-3 font-semibold">Assignee</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">Due Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleTasks.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className={`px-5 py-3 font-semibold ${t.status === 'done' ? 'line-through text-slate-400' : 'text-slate-950'}`}>
                      {t.title}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{t.clientOrProject}</td>
                    <td className="px-5 py-3 text-slate-600">{t.assignee}</td>
                    <td className="px-5 py-3 capitalize font-medium">
                      <span className={t.priority === 'urgent' ? 'text-red-700 font-bold' : t.priority === 'high' ? 'text-amber-700 font-semibold' : 'text-slate-600'}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono-tabular text-slate-600">{t.dueDate}</td>
                    <td className="px-5 py-3">
                      <select
                        value={t.status}
                        onChange={async (e) => {
                          await fetch(`/api/admin/tasks/${t.id}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                            body: JSON.stringify({ status: e.target.value })
                          });
                          await onRefresh();
                        }}
                        className="px-2 py-1 rounded-md border border-slate-300 text-xs bg-white"
                      >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="review">In Review</option>
                        <option value="done">Completed</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingTask({ ...t })}
                          className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                          aria-label="Edit task"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/tasks/${t.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                            await onRefresh();
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD ENGAGEMENT MODAL */}
      {showAddEngModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddEngagement} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Add Client Retainer</h3>
              <button type="button" onClick={() => setShowAddEngModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required placeholder="Client Organization" value={engForm.clientName} onChange={(e) => setEngForm({ ...engForm, clientName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <input type="text" required placeholder="Project / Retainer Name" value={engForm.projectTitle} onChange={(e) => setEngForm({ ...engForm, projectTitle: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Lead Consultant" value={engForm.leadConsultant} onChange={(e) => setEngForm({ ...engForm, leadConsultant: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="number" min={0} placeholder="Monthly Retainer" value={engForm.mrr} onChange={(e) => setEngForm({ ...engForm, mrr: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
              <input type="text" placeholder="Next Milestone" value={engForm.nextMilestone} onChange={(e) => setEngForm({ ...engForm, nextMilestone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowAddEngModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Save Engagement</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT ENGAGEMENT MODAL */}
      {editingEng && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditEngagement} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Edit Engagement</h3>
              <button type="button" onClick={() => setEditingEng(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required value={editingEng.clientName} onChange={(e) => setEditingEng({ ...editingEng, clientName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <input type="text" required value={editingEng.projectTitle} onChange={(e) => setEditingEng({ ...editingEng, projectTitle: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" value={editingEng.leadConsultant} onChange={(e) => setEditingEng({ ...editingEng, leadConsultant: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="number" min={0} value={editingEng.mrr} onChange={(e) => setEditingEng({ ...editingEng, mrr: Number(e.target.value || 0) })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
              <input type="text" value={editingEng.nextMilestone} onChange={(e) => setEditingEng({ ...editingEng, nextMilestone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingEng(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* ADD TASK MODAL */}
      {showAddTaskModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddTask} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Create Operations Task</h3>
              <button type="button" onClick={() => setShowAddTaskModal(false)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required placeholder="Task Summary" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Client / Project" value={taskForm.clientOrProject} onChange={(e) => setTaskForm({ ...taskForm, clientOrProject: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" placeholder="Assignee" value={taskForm.assignee} onChange={(e) => setTaskForm({ ...taskForm, assignee: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as OpsTask['priority'] })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent</option>
                </select>
                <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setShowAddTaskModal(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Add Task</button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT TASK MODAL */}
      {editingTask && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveEditTask} className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Edit Task</h3>
              <button type="button" onClick={() => setEditingTask(null)} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required value={editingTask.title} onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" value={editingTask.clientOrProject} onChange={(e) => setEditingTask({ ...editingTask, clientOrProject: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                <input type="text" value={editingTask.assignee} onChange={(e) => setEditingTask({ ...editingTask, assignee: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={editingTask.priority} onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value as OpsTask['priority'] })} className="px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <input type="date" value={editingTask.dueDate} onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingTask(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   4. MEDIA ASSET LIBRARY
============================================================================ */
interface MediaLibraryPanelProps {
  mediaAssets: MediaAsset[];
  token: string;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const MediaLibraryPanel: React.FC<MediaLibraryPanelProps> = ({
  mediaAssets,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [form, setForm] = useState({ label: '', url: '', category: 'Hero' });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (res.ok) {
      setForm({ label: '', url: '', category: 'Hero' });
      await onRefresh();
      onNotice('Media asset added to library.');
    } else {
      onError(data.error || 'Could not register asset.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form onSubmit={handleAdd} className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-3 h-fit">
        <h3 className="text-sm font-bold text-slate-950">Register Media Asset</h3>
        <input
          type="text"
          required
          placeholder="Asset Title"
          value={form.label}
          onChange={(e) => setForm({ ...form, label: e.target.value })}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
        />
        <input
          type="text"
          required
          placeholder="URL (/images/... or https://...)"
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
        >
          <option value="Hero">Hero</option>
          <option value="Services">Services</option>
          <option value="Projects">Projects</option>
          <option value="About">About</option>
          <option value="Custom">Custom</option>
        </select>
        <button type="submit" className="w-full py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
          Save Media URL
        </button>
      </form>

      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 h-fit">
        {mediaAssets.map((asset) => (
          <div key={asset.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="h-32 bg-slate-100 overflow-hidden">
              <img src={asset.url} alt={asset.label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            </div>
            <div className="p-3.5 space-y-2">
              <div className="text-xs font-bold text-slate-950 truncate">{asset.label}</div>
              <div className="text-[11px] text-slate-500 font-mono-tabular truncate">{asset.url}</div>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(asset.url);
                    setCopiedId(asset.id);
                    setTimeout(() => setCopiedId(null), 1500);
                  }}
                  className="px-2.5 py-1 rounded border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === asset.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === asset.id ? 'Copied' : 'Copy Path'}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/media/${asset.id}`, { method: 'DELETE', headers: { 'x-admin-token': token } });
                    await onRefresh();
                  }}
                  className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   5. SECURITY HARDENING, LICENSE KEY GENERATOR, HOSTING & AUDIT TRAIL
============================================================================ */
interface IssuedLicenseRow {
  id: string;
  keyPreview: string;
  domain: string;
  tier: 'standard' | 'agency' | 'enterprise';
  holderName: string;
  holderEmail: string;
  issuedAt: string;
  expiresAt: string | null;
  status: 'active' | 'revoked';
}

interface SecurityOverviewData {
  hardening: {
    passwordHashing: string;
    sessionTtlHours: number;
    activeSessionsCount: number;
    rateLimiting: boolean;
    originCsrfGuard: boolean;
    securityHeaders: boolean;
    currentDomain: string;
  };
  vendorSigningEnabled?: boolean;
  installLock: {
    installed: boolean;
    mode?: 'owner-workspace' | 'licensed-buyer';
    installedAt: string;
    license: {
      licenseId: string;
      tier: string;
      boundDomain: string;
      installedDomain: string;
      expiresAt: string | null;
    };
    database: {
      engine: string;
      host?: string;
      port?: number;
      dbName?: string;
      prefix?: string;
    };
  } | null;
  database: {
    engine: string;
    host?: string;
    port?: number;
    dbName?: string;
    prefix?: string;
  };
  issuedLicenses: IssuedLicenseRow[];
  revokedCount: number;
  isDemoViewer?: boolean;
}

interface AuditAndSecurityPanelProps {
  auditLogs: AuditLogEntry[];
  token: string;
  isSuperAdmin?: boolean;
  isDemoViewer?: boolean;
  onRefresh: () => void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

export const AuditAndSecurityPanel: React.FC<AuditAndSecurityPanelProps> = ({
  auditLogs,
  token,
  isSuperAdmin = false,
  isDemoViewer = false,
  onRefresh,
  onNotice,
  onError
}) => {
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [secData, setSecData] = useState<SecurityOverviewData | null>(null);
  const [licenseForm, setLicenseForm] = useState({
    domain: '*',
    tier: 'enterprise' as 'standard' | 'agency' | 'enterprise',
    holderName: '',
    holderEmail: '',
    validityDays: '0'
  });
  const [generatedKey, setGeneratedKey] = useState<{ licenseKey: string; id: string; domain: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [confirmResetLock, setConfirmResetLock] = useState(false);
  const [downloadingBuyerZip, setDownloadingBuyerZip] = useState(false);

  const loadSecurityOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/security-overview', {
        headers: { 'x-admin-token': token }
      });
      if (res.ok) {
        setSecData(await res.json());
      }
    } catch {
      // ignore transient network error
    }
  }, [token]);

  useEffect(() => {
    loadSecurityOverview();
  }, [loadSecurityOverview]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(pwForm)
    });
    const data = await res.json();
    if (res.ok) {
      setPwForm({ currentPassword: '', newPassword: '' });
      await onRefresh();
      onNotice(data.message || 'Password updated.');
    } else {
      onError(data.error || 'Password update failed.');
    }
  };

  const handleGenerateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/licenses/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        domain: licenseForm.domain.trim() || '*',
        tier: licenseForm.tier,
        holderName: licenseForm.holderName.trim() || 'Licensed Client',
        holderEmail: licenseForm.holderEmail.trim() || 'license@workshop-it.com',
        validityDays: Number(licenseForm.validityDays || 0)
      })
    });
    const data = await res.json();
    if (res.ok) {
      setGeneratedKey({
        licenseKey: data.licenseKey,
        id: data.record.id,
        domain: data.record.domain
      });
      setLicenseForm({
        domain: '',
        tier: 'enterprise',
        holderName: '',
        holderEmail: '',
        validityDays: '0'
      });
      await loadSecurityOverview();
      await onRefresh();
      onNotice(`Activation key ${data.record.id} generated for ${data.record.domain}.`);
    } else {
      onError(data.error || 'Could not generate license key.');
    }
  };

  const handleRevokeLicense = async (licenseId: string) => {
    const res = await fetch('/api/admin/licenses/revoke', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({ licenseId })
    });
    const data = await res.json();
    if (res.ok) {
      await loadSecurityOverview();
      await onRefresh();
      onNotice(`License ${licenseId} revoked.`);
    } else {
      onError(data.error || 'Could not revoke license.');
    }
  };

  const handleRevokeOtherSessions = async () => {
    const res = await fetch('/api/admin/sessions/revoke-others', {
      method: 'POST',
      headers: { 'x-admin-token': token }
    });
    const data = await res.json();
    if (res.ok) {
      await loadSecurityOverview();
      await onRefresh();
      onNotice(data.message || 'Cleared other active admin sessions.');
    } else {
      onError(data.error || 'Could not revoke sessions.');
    }
  };

  const handleResetInstallerLock = async () => {
    const res = await fetch('/api/admin/install/reset-for-hosting', {
      method: 'POST',
      headers: { 'x-admin-token': token }
    });
    const data = await res.json();
    if (res.ok) {
      setConfirmResetLock(false);
      await loadSecurityOverview();
      await onRefresh();
      onNotice(data.message || 'Buyer installer preview armed.');
    } else {
      onError(data.error || 'Could not reset installer lock.');
    }
  };

  const handleDownloadBuyerZip = async () => {
    setDownloadingBuyerZip(true);
    try {
      const res = await fetch('/api/admin/distribution/export-buyer-zip', {
        headers: { 'x-admin-token': token }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        onError(err.error || 'Could not export buyer release ZIP.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'workshop-it-buyer-release.zip';
      a.click();
      URL.revokeObjectURL(url);
      await onRefresh();
      onNotice('Ready-to-sell buyer release ZIP downloaded (activation gate armed for buyer domains).');
    } catch {
      onError('Network error while packaging buyer ZIP.');
    } finally {
      setDownloadingBuyerZip(false);
    }
  };

  return (
    <div className="space-y-6 pt-6 border-t border-slate-200">
      {/* SECURITY HARDENING & DOMAIN DEPLOYMENT STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Platform Security Hardening</span>
            </h3>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={handleRevokeOtherSessions}
                className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-[11px] font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Revoke Other Sessions ({Math.max(0, (secData?.hardening.activeSessionsCount || 1) - 1)})
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Credential Hashing</div>
              <div className="font-semibold text-slate-900 mt-0.5">Scrypt + Timing-Safe</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Session Expiration</div>
              <div className="font-semibold font-mono-tabular text-slate-900 mt-0.5">
                {secData?.hardening.sessionTtlHours || 8}h Auto-Expiry
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Brute-Force &amp; Abuse Protection</div>
              <div className="font-semibold text-emerald-700 mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>IP Rate Limiters Active</span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-[11px] text-slate-500">Cross-Origin Mutation Guard</div>
              <div className="font-semibold text-emerald-700 mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Strict Same-Host Enforced</span>
              </div>
            </div>
          </div>
        </div>

        {/* DOMAIN, BUYER PACKAGE DISTRIBUTION & INSTALLER LOCK CARD (SUPER ADMIN ONLY) */}
        {isSuperAdmin ? (
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>
                  {secData?.vendorSigningEnabled
                    ? 'Owner Workspace & Buyer Package Export'
                    : 'Domain & License Status'}
                </span>
              </h3>
              {secData?.installLock?.mode === 'owner-workspace' ? (
                <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded">
                  Owner Mode (Unlocked)
                </span>
              ) : secData?.installLock ? (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                  Licensed &amp; Locked
                </span>
              ) : (
                <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded">
                  Installer Armed
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Environment</div>
                <div className="font-semibold font-mono-tabular text-slate-900 mt-0.5 truncate">
                  {secData?.installLock?.mode === 'owner-workspace'
                    ? 'Owner Workspace'
                    : secData?.installLock?.license.installedDomain || secData?.hardening.currentDomain || 'Unbound'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Database Engine</div>
                <div className="font-semibold font-mono-tabular uppercase text-slate-900 mt-0.5 flex items-center gap-1">
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                  <span>{secData?.database?.engine || 'local'}</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Active License ID</div>
                <div className="font-semibold font-mono-tabular text-slate-900 mt-0.5">
                  {secData?.installLock?.license.licenseId || 'Pending'}
                </div>
              </div>
            </div>

            {secData?.vendorSigningEnabled ? (
              <div className="pt-1 space-y-3 text-xs">
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  You are in <strong>Owner Mode</strong> (no activation required while working here). When ready to sell the
                  script, download the clean Buyer ZIP below—buyers uploading it to <code className="font-mono-tabular">public_html</code>{' '}
                  will automatically be asked for an Activation Key.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={downloadingBuyerZip}
                    onClick={handleDownloadBuyerZip}
                    className="px-3.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{downloadingBuyerZip ? 'Packaging Buyer ZIP...' : 'Download Ready-to-Sell Buyer Package (.zip)'}</span>
                  </button>
                  {secData?.installLock && !confirmResetLock && (
                    <button
                      type="button"
                      onClick={() => setConfirmResetLock(true)}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Preview Buyer Installer</span>
                    </button>
                  )}
                  {confirmResetLock && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetInstallerLock}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                      >
                        Launch Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetLock(false)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-600 text-[11px] font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">
                This domain copy is licensed and locked via <code className="font-mono-tabular">data/install.lock.json</code>.
              </p>
            )}
          </div>
        ) : (
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>Access Scope &amp; Workspace Mode</span>
              </h3>
              <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded">
                {isDemoViewer ? 'Demo Showcase' : 'Staff Session'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Privilege Level</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {isDemoViewer ? 'Demo Reviewer (Standard)' : 'Role-Scoped Admin'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[11px] text-slate-500">Vendor &amp; Distribution Tools</div>
                <div className="font-semibold text-slate-700 mt-0.5">Hidden (Super Admin Only)</div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Full ERP modules, CMS site builder, theme customizer, and CRM tools are unlocked for interactive walkthroughs.
              System-level distribution packages and key controls remain restricted to the primary owner account.
            </p>
          </div>
        )}
      </div>

      {/* VENDOR ACTIVATION KEY GENERATOR & ISSUED KEYS REGISTRY (SUPER ADMIN OWNER CONSOLE ONLY) */}
      {isSuperAdmin && secData?.vendorSigningEnabled && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleGenerateLicense}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-3 h-fit"
        >
          <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-blue-600" />
            <span>Generate Script Activation Key</span>
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Issue Ed25519 digitally signed activation keys for buyers bound to their domain (or <code className="font-mono-tabular">*</code>{' '}
            for universal deployment).
          </p>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              Target Domain (or * for any domain)
            </label>
            <input
              type="text"
              required
              placeholder="clientdomain.com or *"
              value={licenseForm.domain}
              onChange={(e) => setLicenseForm({ ...licenseForm, domain: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">License Tier</label>
              <select
                value={licenseForm.tier}
                onChange={(e) => setLicenseForm({ ...licenseForm, tier: e.target.value as any })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                <option value="standard">Standard</option>
                <option value="agency">Agency</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Validity (Days, 0 = Forever)</label>
              <input
                type="number"
                min={0}
                value={licenseForm.validityDays}
                onChange={(e) => setLicenseForm({ ...licenseForm, validityDays: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular"
              />
            </div>
          </div>

          <input
            type="text"
            placeholder="Client / Holder Name"
            value={licenseForm.holderName}
            onChange={(e) => setLicenseForm({ ...licenseForm, holderName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
          />
          <input
            type="email"
            placeholder="Client Email"
            value={licenseForm.holderEmail}
            onChange={(e) => setLicenseForm({ ...licenseForm, holderEmail: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
          />

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            Generate Signed Activation Key
          </button>

          {generatedKey && (
            <div className="p-3.5 rounded-xl bg-slate-950 text-white space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-emerald-400 font-semibold">{generatedKey.id} Ready</span>
                <span className="text-slate-400 font-mono-tabular">{generatedKey.domain}</span>
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800 font-mono-tabular text-[11px] break-all select-all">
                {generatedKey.licenseKey}
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(generatedKey.licenseKey);
                  setCopiedKey(true);
                  setTimeout(() => setCopiedKey(false), 1800);
                }}
                className="w-full py-1.5 rounded-lg bg-white text-slate-950 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey ? 'Copied Activation Key' : 'Copy Full Activation Key'}</span>
              </button>
            </div>
          )}
        </form>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden h-fit">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950">
              Issued Script Licenses ({secData?.issuedLicenses.length || 0})
            </h3>
            <span className="text-[11px] text-slate-500 font-mono-tabular">
              CLI: npm run license:generate
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">License ID</th>
                  <th className="px-5 py-3 font-semibold">Bound Domain</th>
                  <th className="px-5 py-3 font-semibold">Tier</th>
                  <th className="px-5 py-3 font-semibold">Holder</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(secData?.issuedLicenses || []).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-6 text-center text-slate-500">
                      No activation keys generated from this console yet. Use the form on the left to issue a client
                      key.
                    </td>
                  </tr>
                ) : (
                  (secData?.issuedLicenses || []).map((lic) => (
                    <tr key={lic.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-mono-tabular font-semibold text-slate-950">{lic.id}</td>
                      <td className="px-5 py-3 font-mono-tabular text-slate-700">{lic.domain}</td>
                      <td className="px-5 py-3 uppercase text-[11px] font-semibold text-blue-700">{lic.tier}</td>
                      <td className="px-5 py-3">
                        <div className="font-medium text-slate-900">{lic.holderName}</div>
                        <div className="text-[11px] text-slate-500">{lic.holderEmail}</div>
                      </td>
                      <td className="px-5 py-3 capitalize font-semibold">
                        <span className={lic.status === 'active' ? 'text-emerald-700' : 'text-red-600'}>
                          {lic.status}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {lic.status === 'active' ? (
                          <button
                            type="button"
                            onClick={() => handleRevokeLicense(lic.id)}
                            className="px-2.5 py-1 rounded border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Ban className="w-3 h-3" />
                            <span>Revoke</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">Revoked</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      )}

      {/* ADMIN PASSWORD CHANGE & LIVE AUDIT TRAIL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {isDemoViewer ? (
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-2.5 h-fit">
            <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-500" />
              <span>Demo Reviewer Password Locked</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              You are signed in with the public Demo Reviewer account. Password changes are disabled so other visitors can continue testing the platform.
            </p>
          </div>
        ) : (
          <form onSubmit={handlePasswordChange} className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-3 h-fit">
            <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-600" />
              <span>Update Administrator Password</span>
            </h3>
            <input
              type="password"
              required
              placeholder="Current Password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New Password (min 8 chars)"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
              Update Password
            </button>
          </form>
        )}

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden h-fit">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-950">System Audit Trail ({auditLogs.length} events)</h3>
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
            {auditLogs.slice(0, 30).map((log) => (
              <div key={log.id} className="px-6 py-3 flex items-center justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <span className="font-semibold text-slate-950">{log.actor}</span>
                  <span className="text-slate-600 ml-1.5">{log.action}</span>
                  <span className="text-slate-500 ml-1.5">· {log.target}</span>
                </div>
                <span className="text-[11px] font-mono-tabular text-slate-400 shrink-0">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
