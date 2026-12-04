import React, { useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Search,
  Download,
  X,
  Star,
  Check
} from 'lucide-react';
import {
  PricingPackage,
  TeamMember,
  Testimonial,
  BlogPost,
  FAQ,
  Career,
  MediaAsset
} from '../types';
import { exportCsvFile } from './AdminBusinessTools';

export type CmsContentSubTab = 'pricing' | 'team' | 'testimonials' | 'blog' | 'faqs' | 'careers';

interface AdminCmsContentProps {
  pricing: PricingPackage[];
  team: TeamMember[];
  testimonials: Testimonial[];
  blogPosts: BlogPost[];
  faqs: FAQ[];
  careers: Career[];
  mediaAssets: MediaAsset[];
  currencySymbol: string;
  activeSubTab: CmsContentSubTab;
  onChangeSubTab: (tab: CmsContentSubTab) => void;
  token: string;
  onRefresh: () => Promise<void> | void;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

const DEFAULT_MEDIA_IMAGES = [
  { label: 'Executive Consulting', url: '/images/hero_consulting.jpg' },
  { label: 'Workshop Advisory', url: '/images/about_workshop.jpg' },
  { label: 'AI & Data Systems', url: '/images/service_ai_tech.jpg' },
  { label: 'Web & Cloud Studio', url: '/images/service_web_cloud.jpg' },
  { label: 'Security & Finance', url: '/images/service_security_finance.jpg' },
  { label: 'Enterprise Case Study', url: '/images/case_study_enterprise.jpg' }
];

export const CmsContentPanel: React.FC<AdminCmsContentProps> = ({
  pricing,
  team,
  testimonials,
  blogPosts,
  faqs,
  careers,
  mediaAssets,
  currencySymbol,
  activeSubTab,
  onChangeSubTab,
  token,
  onRefresh,
  onNotice,
  onError
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Pricing modal state
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState<PricingPackage | null>(null);
  const [pricingForm, setPricingForm] = useState({
    name: '',
    tagline: '',
    monthlyPrice: '2400',
    annualPrice: '1990',
    actionText: '',
    isPopular: false,
    featuresText: 'Dedicated Advisory Partner\nWeekly Architecture Reviews\nERP & CMS Operations SLA'
  });

  // Team modal state
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamMember | null>(null);
  const [teamForm, setTeamForm] = useState({
    name: '',
    role: '',
    location: 'New York, NY',
    email: '',
    phone: '+1 (555) 010-2000',
    photo: '',
    bio: '',
    skillsText: 'Enterprise Architecture:95\nERP Transformation:92'
  });

  // Testimonial modal state
  const [testimonialModalOpen, setTestimonialModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [testimonialForm, setTestimonialForm] = useState({
    name: '',
    company: '',
    role: '',
    rating: '5',
    image: '/images/about_workshop.jpg',
    content: ''
  });

  // Blog modal state
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [blogForm, setBlogForm] = useState({
    title: '',
    category: 'AI Engineering',
    author: 'Workshop Editorial',
    readTime: '6 min read',
    date: '',
    image: '/images/hero_consulting.jpg',
    summary: ''
  });

  // FAQ modal state
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [faqForm, setFaqForm] = useState({
    category: 'General',
    question: '',
    answer: ''
  });

  // Career modal state
  const [careerModalOpen, setCareerModalOpen] = useState(false);
  const [editingCareer, setEditingCareer] = useState<Career | null>(null);
  const [careerForm, setCareerForm] = useState({
    title: '',
    department: 'Engineering',
    type: 'Full-Time',
    location: 'Remote',
    salary: '$130,000 - $165,000',
    image: '/images/about_workshop.jpg',
    description: '',
    requirementsText: '5+ years enterprise engineering or advisory experience\nStrong systems architecture communication'
  });

  const allImageOptions = [
    ...DEFAULT_MEDIA_IMAGES,
    ...mediaAssets
      .filter((m) => !DEFAULT_MEDIA_IMAGES.some((d) => d.url === m.url))
      .map((m) => ({ label: m.label, url: m.url }))
  ];

  const apiCall = async (url: string, method: 'POST' | 'PUT' | 'DELETE', body?: any, successMsg?: string) => {
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'x-admin-token': token,
          ...(body ? { 'Content-Type': 'application/json' } : {})
        },
        ...(body ? { body: JSON.stringify(body) } : {})
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onError(data.error || 'Could not save CMS content change.');
        return false;
      }
      await onRefresh();
      if (successMsg) onNotice(successMsg);
      return true;
    } catch {
      onError('Network error communicating with CMS server.');
      return false;
    }
  };

  const handleTabSelect = (tab: CmsContentSubTab) => {
    onChangeSubTab(tab);
    setCategoryFilter('All');
    setSearch('');
  };

  const q = search.trim().toLowerCase();

  // Filtered collections
  const filteredPricing = pricing.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q)
  );
  const filteredTeam = team.filter(
    (m) =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      m.location.toLowerCase().includes(q)
  );
  const filteredTestimonials = testimonials.filter(
    (t) =>
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.company.toLowerCase().includes(q) ||
      t.content.toLowerCase().includes(q)
  );
  const blogCategories = ['All', ...Array.from(new Set(blogPosts.map((b) => b.category)))];
  const filteredBlog = blogPosts.filter(
    (b) =>
      (categoryFilter === 'All' || b.category === categoryFilter) &&
      (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.summary.toLowerCase().includes(q))
  );
  const faqCategories = ['All', ...Array.from(new Set(faqs.map((f) => f.category)))];
  const filteredFaqs = faqs.filter(
    (f) =>
      (categoryFilter === 'All' || f.category === categoryFilter) &&
      (!q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q))
  );
  const careerDepartments = ['All', ...Array.from(new Set(careers.map((c) => c.department)))];
  const filteredCareers = careers.filter(
    (c) =>
      (categoryFilter === 'All' || c.department === categoryFilter) &&
      (!q || c.title.toLowerCase().includes(q) || c.location.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))
  );

  // Open create/edit helpers
  const openCreatePricing = () => {
    setEditingPricing(null);
    setPricingForm({
      name: '',
      tagline: '',
      monthlyPrice: '2400',
      annualPrice: '1990',
      actionText: '',
      isPopular: false,
      featuresText: 'Dedicated Advisory Partner\nWeekly Architecture Reviews\nERP & CMS Operations SLA'
    });
    setPricingModalOpen(true);
  };

  const openEditPricing = (p: PricingPackage) => {
    setEditingPricing(p);
    setPricingForm({
      name: p.name,
      tagline: p.tagline,
      monthlyPrice: String(p.monthlyPrice),
      annualPrice: String(p.annualPrice),
      actionText: p.actionText || `Select ${p.name}`,
      isPopular: Boolean(p.isPopular),
      featuresText: (p.features || []).join('\n')
    });
    setPricingModalOpen(true);
  };

  const openCreateTeam = () => {
    setEditingTeam(null);
    setTeamForm({
      name: '',
      role: '',
      location: 'New York, NY',
      email: '',
      phone: '+1 (555) 010-2000',
      photo: '',
      bio: '',
      skillsText: 'Enterprise Architecture:95\nERP Transformation:92'
    });
    setTeamModalOpen(true);
  };

  const openEditTeam = (m: TeamMember) => {
    setEditingTeam(m);
    setTeamForm({
      name: m.name,
      role: m.role,
      location: m.location,
      email: m.email,
      phone: m.phone || '+1 (555) 010-2000',
      photo: m.photo || '',
      bio: m.bio || '',
      skillsText: (m.skills || []).map((s) => `${s.name}:${s.level}`).join('\n')
    });
    setTeamModalOpen(true);
  };

  const openCreateTestimonial = () => {
    setEditingTestimonial(null);
    setTestimonialForm({
      name: '',
      company: '',
      role: '',
      rating: '5',
      image: '/images/about_workshop.jpg',
      content: ''
    });
    setTestimonialModalOpen(true);
  };

  const openEditTestimonial = (t: Testimonial) => {
    setEditingTestimonial(t);
    setTestimonialForm({
      name: t.name,
      company: t.company,
      role: t.role || '',
      rating: String(t.rating || 5),
      image: t.image || '/images/about_workshop.jpg',
      content: t.content
    });
    setTestimonialModalOpen(true);
  };

  const openCreateBlog = () => {
    setEditingBlog(null);
    setBlogForm({
      title: '',
      category: 'AI Engineering',
      author: 'Workshop Editorial',
      readTime: '6 min read',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      image: '/images/hero_consulting.jpg',
      summary: ''
    });
    setBlogModalOpen(true);
  };

  const openEditBlog = (b: BlogPost) => {
    setEditingBlog(b);
    setBlogForm({
      title: b.title,
      category: b.category,
      author: b.author,
      readTime: b.readTime || '5 min read',
      date: b.date || '',
      image: b.image || '/images/hero_consulting.jpg',
      summary: b.summary
    });
    setBlogModalOpen(true);
  };

  const openCreateFaq = () => {
    setEditingFaq(null);
    setFaqForm({ category: 'General', question: '', answer: '' });
    setFaqModalOpen(true);
  };

  const openEditFaq = (f: FAQ) => {
    setEditingFaq(f);
    setFaqForm({ category: f.category, question: f.question, answer: f.answer });
    setFaqModalOpen(true);
  };

  const openCreateCareer = () => {
    setEditingCareer(null);
    setCareerForm({
      title: '',
      department: 'Engineering',
      type: 'Full-Time',
      location: 'Remote',
      salary: '$130,000 - $165,000',
      image: '/images/about_workshop.jpg',
      description: '',
      requirementsText: '5+ years enterprise engineering or advisory experience\nStrong systems architecture communication'
    });
    setCareerModalOpen(true);
  };

  const openEditCareer = (c: Career) => {
    setEditingCareer(c);
    setCareerForm({
      title: c.title,
      department: c.department,
      type: c.type || 'Full-Time',
      location: c.location || 'Remote',
      salary: c.salary || '$130,000 - $165,000',
      image: c.image || '/images/about_workshop.jpg',
      description: c.description,
      requirementsText: (c.requirements || []).join('\n')
    });
    setCareerModalOpen(true);
  };

  const handlePrimaryAdd = () => {
    if (activeSubTab === 'pricing') openCreatePricing();
    else if (activeSubTab === 'team') openCreateTeam();
    else if (activeSubTab === 'testimonials') openCreateTestimonial();
    else if (activeSubTab === 'blog') openCreateBlog();
    else if (activeSubTab === 'faqs') openCreateFaq();
    else openCreateCareer();
  };

  const handleExportCurrentCsv = () => {
    if (activeSubTab === 'pricing') {
      exportCsvFile(
        'workshop-it-pricing-plans.csv',
        ['ID', 'Name', 'Tagline', 'Monthly Price', 'Annual Price', 'Popular', 'Features Count'],
        pricing.map((p) => [p.id, p.name, p.tagline, p.monthlyPrice, p.annualPrice, p.isPopular ? 'Yes' : 'No', p.features.length])
      );
    } else if (activeSubTab === 'team') {
      exportCsvFile(
        'workshop-it-leadership-team.csv',
        ['ID', 'Name', 'Role', 'Location', 'Email', 'Phone'],
        team.map((m) => [m.id, m.name, m.role, m.location, m.email, m.phone])
      );
    } else if (activeSubTab === 'testimonials') {
      exportCsvFile(
        'workshop-it-testimonials.csv',
        ['ID', 'Client', 'Company', 'Role', 'Rating', 'Quote'],
        testimonials.map((t) => [t.id, t.name, t.company, t.role || '', t.rating, t.content])
      );
    } else if (activeSubTab === 'blog') {
      exportCsvFile(
        'workshop-it-insights-blog.csv',
        ['ID', 'Title', 'Category', 'Author', 'Date', 'Read Time'],
        blogPosts.map((b) => [b.id, b.title, b.category, b.author, b.date, b.readTime])
      );
    } else if (activeSubTab === 'faqs') {
      exportCsvFile(
        'workshop-it-faqs.csv',
        ['ID', 'Category', 'Question', 'Answer'],
        faqs.map((f) => [f.id, f.category, f.question, f.answer])
      );
    } else {
      exportCsvFile(
        'workshop-it-careers.csv',
        ['ID', 'Title', 'Department', 'Type', 'Location', 'Salary'],
        careers.map((c) => [c.id, c.title, c.department, c.type, c.location, c.salary])
      );
    }
  };

  const addLabelMap: Record<CmsContentSubTab, string> = {
    pricing: 'Add Pricing Tier',
    team: 'Add Team Member',
    testimonials: 'Add Testimonial',
    blog: 'Publish Article',
    faqs: 'Add FAQ Item',
    careers: 'Post Open Role'
  };

  const subTabs: { id: CmsContentSubTab; label: string; count: number }[] = [
    { id: 'pricing', label: 'Pricing Tiers', count: pricing.length },
    { id: 'team', label: 'Leadership Team', count: team.length },
    { id: 'testimonials', label: 'Testimonials', count: testimonials.length },
    { id: 'blog', label: 'Insights & Blog', count: blogPosts.length },
    { id: 'faqs', label: 'FAQs', count: faqs.length },
    { id: 'careers', label: 'Careers Board', count: careers.length }
  ];

  const avgRating =
    testimonials.length > 0
      ? (testimonials.reduce((s, t) => s + Number(t.rating || 5), 0) / testimonials.length).toFixed(1)
      : '5.0';

  return (
    <div className="space-y-6">
      {/* Executive CMS Content KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => handleTabSelect('pricing')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="text-xs font-medium text-slate-500">Retainer Pricing Tiers</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">{pricing.length}</div>
          <div className="text-xs text-slate-500 mt-1">
            {pricing.filter((p) => p.isPopular).length} featured · up to {currencySymbol}
            {Math.max(0, ...pricing.map((p) => Number(p.monthlyPrice || 0))).toLocaleString()}/mo
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTabSelect('team')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="text-xs font-medium text-slate-500">Leadership &amp; Advisors</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">{team.length}</div>
          <div className="text-xs text-slate-500 mt-1">Published executive profiles</div>
        </button>

        <button
          type="button"
          onClick={() => handleTabSelect('blog')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="text-xs font-medium text-slate-500">Insights &amp; Knowledge Base</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">
            {blogPosts.length} · {faqs.length} FAQs
          </div>
          <div className="text-xs text-slate-500 mt-1">{blogCategories.length - 1} editorial categories</div>
        </button>

        <button
          type="button"
          onClick={() => handleTabSelect('careers')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors cursor-pointer"
        >
          <div className="text-xs font-medium text-slate-500">Reviews &amp; Open Roles</div>
          <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">
            {avgRating}/5 · {careers.length} Roles
          </div>
          <div className="text-xs text-slate-500 mt-1">{testimonials.length} verified client endorsements</div>
        </button>
      </div>

      {/* Unified Subtab & Action Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg text-xs">
            {subTabs.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => handleTabSelect(st.id)}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  activeSubTab === st.id
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <span>{st.label}</span>
                <span className="font-mono-tabular text-[11px] text-slate-400">{st.count}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCurrentCsv}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handlePrimaryAdd}
              className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{addLabelMap[activeSubTab]}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${subTabs.find((s) => s.id === activeSubTab)?.label.toLowerCase()}...`}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-blue-600"
            />
          </div>

          {(activeSubTab === 'blog' || activeSubTab === 'faqs' || activeSubTab === 'careers') && (
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg text-xs">
              {(activeSubTab === 'blog' ? blogCategories : activeSubTab === 'faqs' ? faqCategories : careerDepartments).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                      categoryFilter === cat ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* 1. PRICING TIERS TABLE */}
      {activeSubTab === 'pricing' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredPricing.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">No pricing tiers match your filter</div>
              <p className="text-xs text-slate-500">Create retainer packages and configure included deliverables for your public pricing page.</p>
              <button
                type="button"
                onClick={openCreatePricing}
                className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Pricing Tier</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Tier &amp; Audience</th>
                    <th className="px-5 py-3 font-semibold text-right">Monthly</th>
                    <th className="px-5 py-3 font-semibold text-right">Annual (/mo)</th>
                    <th className="px-5 py-3 font-semibold">Included Scope</th>
                    <th className="px-5 py-3 font-semibold">Highlight</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPricing.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-950">{p.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{p.tagline}</div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular font-semibold text-slate-800 whitespace-nowrap">
                        {currencySymbol}{Number(p.monthlyPrice).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular font-bold text-slate-950 whitespace-nowrap">
                        {currencySymbol}{Number(p.annualPrice).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 max-w-xs">
                        <div className="truncate font-mono-tabular text-[11px] text-slate-500">
                          {(p.features || []).length} deliverables · {(p.features || []).slice(0, 2).join(' · ')}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            apiCall(
                              `/api/admin/pricing/${p.id}`,
                              'PUT',
                              { isPopular: !p.isPopular },
                              `${p.name} featured state updated.`
                            )
                          }
                          className={`text-xs font-semibold cursor-pointer ${
                            p.isPopular ? 'text-blue-700' : 'text-slate-400 hover:text-slate-700'
                          }`}
                        >
                          {p.isPopular ? 'Featured Tier' : 'Standard'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditPricing(p)}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => apiCall(`/api/admin/pricing/${p.id}`, 'DELETE', undefined, `${p.name} removed.`)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* 2. LEADERSHIP TEAM TABLE */}
      {activeSubTab === 'team' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredTeam.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">No leadership team profiles found</div>
              <p className="text-xs text-slate-500">Add executive partners, engineers, and consultants shown on the About &amp; Team pages.</p>
              <button
                type="button"
                onClick={openCreateTeam}
                className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Team Member</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Member</th>
                    <th className="px-5 py-3 font-semibold">Role &amp; Location</th>
                    <th className="px-5 py-3 font-semibold">Direct Contact</th>
                    <th className="px-5 py-3 font-semibold">Core Specialties</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTeam.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {m.photo ? (
                            <img
                              src={m.photo}
                              alt={m.name}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 font-bold flex items-center justify-center shrink-0">
                              {m.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-950">{m.name}</div>
                            <div className="text-[11px] text-slate-500">{m.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-900">{m.role}</div>
                        <div className="text-[11px] text-slate-500">{m.location}</div>
                      </td>
                      <td className="px-5 py-3.5 font-mono-tabular text-slate-600 whitespace-nowrap">
                        {m.phone || '+1 (555) 010-2000'}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 max-w-xs">
                        <div className="truncate text-[11px]">
                          {(m.skills || []).map((s) => `${s.name} (${s.level}%)`).join(' · ')}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditTeam(m)}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label={`Edit ${m.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => apiCall(`/api/admin/team/${m.id}`, 'DELETE', undefined, `${m.name} removed.`)}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label={`Delete ${m.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* 3. TESTIMONIALS TABLE */}
      {activeSubTab === 'testimonials' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredTestimonials.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">No client testimonials found</div>
              <p className="text-xs text-slate-500">Add verified executive endorsements displayed across landing templates and the Testimonials page.</p>
              <button
                type="button"
                onClick={openCreateTestimonial}
                className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Testimonial</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Client &amp; Organization</th>
                    <th className="px-5 py-3 font-semibold">Endorsement Quote</th>
                    <th className="px-5 py-3 font-semibold text-right">Rating</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTestimonials.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={t.image || '/images/about_workshop.jpg'}
                            alt={t.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-lg object-cover shrink-0 border border-slate-200"
                          />
                          <div>
                            <div className="font-bold text-slate-950">{t.name}</div>
                            <div className="text-[11px] text-slate-500">
                              {t.company}{t.role ? ` · ${t.role}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 max-w-lg">
                        <p className="line-clamp-2">{t.content}</p>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular font-bold text-slate-900 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>{Number(t.rating).toFixed(1)}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditTestimonial(t)}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label={`Edit review by ${t.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => apiCall(`/api/admin/testimonials/${t.id}`, 'DELETE', undefined, 'Testimonial removed.')}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label={`Delete review by ${t.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* 4. INSIGHTS & BLOG TABLE */}
      {activeSubTab === 'blog' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredBlog.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">No insight articles found</div>
              <p className="text-xs text-slate-500">Publish advisory research notes, architecture guides, and ERP announcements.</p>
              <button
                type="button"
                onClick={openCreateBlog}
                className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Publish Article</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Article</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Author</th>
                    <th className="px-5 py-3 font-semibold">Published</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBlog.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.image || '/images/hero_consulting.jpg'}
                            alt={b.title}
                            referrerPolicy="no-referrer"
                            className="w-12 h-9 rounded-lg object-cover shrink-0 border border-slate-200"
                          />
                          <div className="min-w-0 max-w-md">
                            <div className="font-bold text-slate-950 truncate">{b.title}</div>
                            <div className="text-[11px] text-slate-500 truncate">{b.summary}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium whitespace-nowrap">{b.category}</td>
                      <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">{b.author}</td>
                      <td className="px-5 py-3.5 font-mono-tabular text-slate-500 whitespace-nowrap">
                        {b.date} · {b.readTime}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditBlog(b)}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label={`Edit ${b.title}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => apiCall(`/api/admin/blog/${b.id}`, 'DELETE', undefined, 'Article removed.')}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label={`Delete ${b.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* 5. FAQS TABLE */}
      {activeSubTab === 'faqs' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredFaqs.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">No FAQ entries match your filter</div>
              <p className="text-xs text-slate-500">Add frequently asked onboarding, pricing, SLA, and technical governance answers.</p>
              <button
                type="button"
                onClick={openCreateFaq}
                className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ Item</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Question &amp; Answer</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredFaqs.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5 max-w-2xl">
                        <div className="font-bold text-slate-950">{f.question}</div>
                        <div className="text-[11px] text-slate-600 mt-1 line-clamp-2">{f.answer}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 font-medium whitespace-nowrap">{f.category}</td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditFaq(f)}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label={`Edit FAQ ${f.question}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => apiCall(`/api/admin/faqs/${f.id}`, 'DELETE', undefined, 'FAQ deleted.')}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label={`Delete FAQ ${f.question}`}
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* 6. CAREERS BOARD TABLE */}
      {activeSubTab === 'careers' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredCareers.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="text-sm font-semibold text-slate-900">No open positions found</div>
              <p className="text-xs text-slate-500">Publish engineering, product, or advisory openings to accept applicant submissions.</p>
              <button
                type="button"
                onClick={openCreateCareer}
                className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post Open Role</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Position Title</th>
                    <th className="px-5 py-3 font-semibold">Department</th>
                    <th className="px-5 py-3 font-semibold">Arrangement</th>
                    <th className="px-5 py-3 font-semibold text-right">Compensation</th>
                    <th className="px-5 py-3 font-semibold text-right">Requirements</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCareers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-950">{c.title}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-md">{c.description}</div>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-800 whitespace-nowrap">{c.department}</td>
                      <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                        {c.type} · {c.location}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                        {c.salary}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono-tabular text-slate-500 whitespace-nowrap">
                        {(c.requirements || []).length} items
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditCareer(c)}
                            className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                            aria-label={`Edit ${c.title}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => apiCall(`/api/admin/careers/${c.id}`, 'DELETE', undefined, 'Career opening deleted.')}
                            className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label={`Delete ${c.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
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

      {/* MODAL: CREATE / EDIT PRICING TIER */}
      {pricingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const features = pricingForm.featuresText
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean);
              const payload = {
                name: pricingForm.name,
                tagline: pricingForm.tagline,
                monthlyPrice: Number(pricingForm.monthlyPrice),
                annualPrice: Number(pricingForm.annualPrice),
                actionText: pricingForm.actionText || `Select ${pricingForm.name}`,
                isPopular: pricingForm.isPopular,
                features
              };
              const ok = editingPricing
                ? await apiCall(`/api/admin/pricing/${editingPricing.id}`, 'PUT', payload, 'Pricing tier updated.')
                : await apiCall('/api/admin/pricing', 'POST', payload, 'Pricing tier published.');
              if (ok) setPricingModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-950">
                {editingPricing ? `Edit Pricing Tier: ${editingPricing.name}` : 'Create Retainer Pricing Tier'}
              </h3>
              <button type="button" onClick={() => setPricingModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tier Name</label>
                <input
                  type="text"
                  required
                  value={pricingForm.name}
                  onChange={(e) => setPricingForm({ ...pricingForm, name: e.target.value })}
                  placeholder="Growth Retainer"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">CTA Button Label</label>
                <input
                  type="text"
                  value={pricingForm.actionText}
                  onChange={(e) => setPricingForm({ ...pricingForm, actionText: e.target.value })}
                  placeholder="Select Growth"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Target Audience Tagline</label>
                <input
                  type="text"
                  required
                  value={pricingForm.tagline}
                  onChange={(e) => setPricingForm({ ...pricingForm, tagline: e.target.value })}
                  placeholder="For scaling operations teams"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Monthly Rate ({currencySymbol})</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={pricingForm.monthlyPrice}
                  onChange={(e) => setPricingForm({ ...pricingForm, monthlyPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Annual Rate / mo ({currencySymbol})</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={pricingForm.annualPrice}
                  onChange={(e) => setPricingForm({ ...pricingForm, annualPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Included Features (one line per bullet)</label>
                <textarea
                  rows={4}
                  value={pricingForm.featuresText}
                  onChange={(e) => setPricingForm({ ...pricingForm, featuresText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-2 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
                  <input
                    type="checkbox"
                    checked={pricingForm.isPopular}
                    onChange={(e) => setPricingForm({ ...pricingForm, isPopular: e.target.checked })}
                  />
                  <span>Highlight as Featured / Recommended Tier</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setPricingModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Check className="w-3.5 h-3.5" />
                <span>{editingPricing ? 'Save Tier Changes' : 'Create Pricing Tier'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CREATE / EDIT TEAM MEMBER */}
      {teamModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const skills = teamForm.skillsText
                .split('\n')
                .map((line) => {
                  const [namePart, lvlPart] = line.split(':');
                  return {
                    name: (namePart || '').trim(),
                    level: Math.min(100, Math.max(10, Number((lvlPart || '90').trim()) || 90))
                  };
                })
                .filter((s) => s.name);
              const payload = {
                name: teamForm.name,
                role: teamForm.role,
                location: teamForm.location,
                email: teamForm.email,
                phone: teamForm.phone,
                photo: teamForm.photo,
                bio: teamForm.bio,
                skills
              };
              const ok = editingTeam
                ? await apiCall(`/api/admin/team/${editingTeam.id}`, 'PUT', payload, 'Leadership profile updated.')
                : await apiCall('/api/admin/team', 'POST', payload, 'Team member added.');
              if (ok) setTeamModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-950">
                {editingTeam ? `Edit Member: ${editingTeam.name}` : 'Add Leadership Team Member'}
              </h3>
              <button type="button" onClick={() => setTeamModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={teamForm.name}
                  onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Role Title</label>
                <input
                  type="text"
                  required
                  value={teamForm.role}
                  onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Work Email</label>
                <input
                  type="email"
                  value={teamForm.email}
                  onChange={(e) => setTeamForm({ ...teamForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Direct Phone</label>
                <input
                  type="text"
                  value={teamForm.phone}
                  onChange={(e) => setTeamForm({ ...teamForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={teamForm.location}
                  onChange={(e) => setTeamForm({ ...teamForm, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Portrait Image</label>
                <select
                  value={teamForm.photo}
                  onChange={(e) => setTeamForm({ ...teamForm, photo: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="">Monogram Initials (Default)</option>
                  {allImageOptions.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Executive Bio</label>
                <textarea
                  rows={2}
                  value={teamForm.bio}
                  onChange={(e) => setTeamForm({ ...teamForm, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Core Skills (`Skill Name:Score`, one per line)</label>
                <textarea
                  rows={3}
                  value={teamForm.skillsText}
                  onChange={(e) => setTeamForm({ ...teamForm, skillsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setTeamModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Check className="w-3.5 h-3.5" />
                <span>{editingTeam ? 'Save Member' : 'Add Member'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CREATE / EDIT TESTIMONIAL */}
      {testimonialModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const payload = {
                ...testimonialForm,
                rating: Number(testimonialForm.rating)
              };
              const ok = editingTestimonial
                ? await apiCall(`/api/admin/testimonials/${editingTestimonial.id}`, 'PUT', payload, 'Testimonial updated.')
                : await apiCall('/api/admin/testimonials', 'POST', payload, 'Testimonial published.');
              if (ok) setTestimonialModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-950">
                {editingTestimonial ? `Edit Endorsement: ${editingTestimonial.name}` : 'Publish Client Testimonial'}
              </h3>
              <button type="button" onClick={() => setTestimonialModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Client Name</label>
                <input
                  type="text"
                  required
                  value={testimonialForm.name}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company</label>
                <input
                  type="text"
                  required
                  value={testimonialForm.company}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, company: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Executive Role</label>
                <input
                  type="text"
                  value={testimonialForm.role}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                  placeholder="VP of Operations"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Rating</label>
                <select
                  value={testimonialForm.rating}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono-tabular"
                >
                  <option value="5">5 / 5 Stars</option>
                  <option value="4">4 / 5 Stars</option>
                  <option value="3">3 / 5 Stars</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Client Visual Asset</label>
                <select
                  value={testimonialForm.image}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  {allImageOptions.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Client Outcome Quote</label>
                <textarea
                  rows={3}
                  required
                  value={testimonialForm.content}
                  onChange={(e) => setTestimonialForm({ ...testimonialForm, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setTestimonialModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Check className="w-3.5 h-3.5" />
                <span>{editingTestimonial ? 'Update Review' : 'Publish Review'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CREATE / EDIT BLOG ARTICLE */}
      {blogModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = editingBlog
                ? await apiCall(`/api/admin/blog/${editingBlog.id}`, 'PUT', blogForm, 'Article updated.')
                : await apiCall('/api/admin/blog', 'POST', blogForm, 'Insight article published.');
              if (ok) setBlogModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-xl p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-950">
                {editingBlog ? 'Edit Insight Article' : 'Publish Insight Article'}
              </h3>
              <button type="button" onClick={() => setBlogModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Article Title</label>
                <input
                  type="text"
                  required
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Author</label>
                <input
                  type="text"
                  required
                  value={blogForm.author}
                  onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Publish Date</label>
                <input
                  type="text"
                  value={blogForm.date}
                  onChange={(e) => setBlogForm({ ...blogForm, date: e.target.value })}
                  placeholder="Nov 30, 2026"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Read Time</label>
                <input
                  type="text"
                  value={blogForm.readTime}
                  onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                  placeholder="6 min read"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Cover Image</label>
                <select
                  value={blogForm.image}
                  onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  {allImageOptions.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Article Summary</label>
                <textarea
                  rows={4}
                  required
                  value={blogForm.summary}
                  onChange={(e) => setBlogForm({ ...blogForm, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setBlogModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Check className="w-3.5 h-3.5" />
                <span>{editingBlog ? 'Update Article' : 'Publish Article'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CREATE / EDIT FAQ */}
      {faqModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = editingFaq
                ? await apiCall(`/api/admin/faqs/${editingFaq.id}`, 'PUT', faqForm, 'FAQ item updated.')
                : await apiCall('/api/admin/faqs', 'POST', faqForm, 'FAQ item added.');
              if (ok) setFaqModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-950">
                {editingFaq ? 'Edit FAQ Entry' : 'Add FAQ Entry'}
              </h3>
              <button type="button" onClick={() => setFaqModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={faqForm.category}
                  onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Question</label>
                <input
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Detailed Answer</label>
                <textarea
                  rows={4}
                  required
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setFaqModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Check className="w-3.5 h-3.5" />
                <span>{editingFaq ? 'Save FAQ' : 'Add FAQ'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CREATE / EDIT CAREER ROLE */}
      {careerModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const requirements = careerForm.requirementsText
                .split('\n')
                .map((r) => r.trim())
                .filter(Boolean);
              const payload = {
                title: careerForm.title,
                department: careerForm.department,
                type: careerForm.type,
                location: careerForm.location,
                salary: careerForm.salary,
                image: careerForm.image,
                description: careerForm.description,
                requirements
              };
              const ok = editingCareer
                ? await apiCall(`/api/admin/careers/${editingCareer.id}`, 'PUT', payload, 'Career position updated.')
                : await apiCall('/api/admin/careers', 'POST', payload, 'Career position published.');
              if (ok) setCareerModalOpen(false);
            }}
            className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-bold text-slate-950">
                {editingCareer ? `Edit Position: ${editingCareer.title}` : 'Post Open Position'}
              </h3>
              <button type="button" onClick={() => setCareerModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-900 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Role Title</label>
                <input
                  type="text"
                  required
                  value={careerForm.title}
                  onChange={(e) => setCareerForm({ ...careerForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  required
                  value={careerForm.department}
                  onChange={(e) => setCareerForm({ ...careerForm, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Employment Type</label>
                <select
                  value={careerForm.type}
                  onChange={(e) => setCareerForm({ ...careerForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Executive Advisory">Executive Advisory</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  required
                  value={careerForm.location}
                  onChange={(e) => setCareerForm({ ...careerForm, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Salary / Compensation</label>
                <input
                  type="text"
                  required
                  value={careerForm.salary}
                  onChange={(e) => setCareerForm({ ...careerForm, salary: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Role Banner Visual</label>
                <select
                  value={careerForm.image}
                  onChange={(e) => setCareerForm({ ...careerForm, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  {allImageOptions.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Role Description</label>
                <textarea
                  rows={3}
                  required
                  value={careerForm.description}
                  onChange={(e) => setCareerForm({ ...careerForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Requirements (one per line)</label>
                <textarea
                  rows={3}
                  value={careerForm.requirementsText}
                  onChange={(e) => setCareerForm({ ...careerForm, requirementsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-tabular"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setCareerModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Check className="w-3.5 h-3.5" />
                <span>{editingCareer ? 'Update Role' : 'Publish Role'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
