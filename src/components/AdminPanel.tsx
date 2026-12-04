import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  LayoutTemplate,
  Layers,
  Palette,
  Megaphone,
  Briefcase,
  FileText,
  Inbox,
  Shield,
  Settings,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  RefreshCw,
  Check,
  Lock,
  Save,
  RotateCcw,
  SlidersHorizontal,
  X,
  Search,
  Sparkles,
  Edit3,
  TrendingUp,
  Receipt,
  ClipboardCheck,
  Image as ImageIcon,
  Download,
  Upload,
  Users,
  Landmark,
  Package,
  ShoppingCart,
  Truck,
  LifeBuoy
} from 'lucide-react';
import {
  HomepageSlug,
  HomepageTemplate,
  HeroLayoutVariant,
  AnimationPreset,
  HomepageSectionsConfig,
  InnerPageTemplate,
  InnerPageCategory,
  BusinessCategoryOption,
  ThemeOptions,
  Announcement,
  SiteSettings,
  Service,
  Project,
  PricingPackage,
  TeamMember,
  Testimonial,
  BlogPost,
  FAQ,
  Career,
  Deal,
  ClientEngagement,
  Invoice,
  OpsTask,
  MediaAsset,
  AuditLogEntry,
  Employee,
  LeaveRequest,
  PayrollRun,
  LedgerTransaction,
  InventoryItem,
  SalesOrder,
  PurchaseOrder,
  SupportTicket,
  DailyChecklistItem,
  Vendor,
  AttendanceRecord
} from '../types';
import {
  defaultHomepageTemplates,
  defaultInnerPageTemplates,
  defaultBusinessCategories,
  defaultThemeOptions,
  defaultSettings
} from '../data/mockData';
import { BrandLogo } from './BrandLogo';
import {
  CrmPipelinePanel,
  OperationsPanel,
  MediaLibraryPanel,
  AuditAndSecurityPanel,
  exportCsvFile
} from './AdminBusinessTools';
import {
  HrmPayrollPanel,
  AccountingFinancePanel,
  InventoryManagementPanel,
  PurchasesManagementPanel,
  PosSalesPanel,
  SupportHelpdeskPanel,
  DailyOpsChecklistPanel
} from './AdminErpSuite';
import { CmsContentPanel } from './AdminCmsContent';

interface AdminPanelProps {
  onExitAdmin: (demoSlug?: HomepageSlug, routePath?: string) => void;
  onSiteDataChanged: () => void;
}

type AdminTab =
  | 'overview'
  | 'crm'
  | 'hrm'
  | 'finance'
  | 'inventory'
  | 'pos'
  | 'purchases'
  | 'operations'
  | 'support'
  | 'leads'
  | 'homepages'
  | 'innerpages'
  | 'categories'
  | 'appearance'
  | 'announcements'
  | 'portfolio'
  | 'content'
  | 'media'
  | 'acl'
  | 'settings';

type ContentSubTab = 'pricing' | 'team' | 'testimonials' | 'blog' | 'faqs' | 'careers';
type LeadsSubTab = 'quotes' | 'contacts' | 'applications' | 'bookings' | 'subscribers';

const SECTION_LABELS: { key: keyof HomepageSectionsConfig; label: string }[] = [
  { key: 'businessCategories', label: 'Business Categories' },
  { key: 'about', label: 'About Section' },
  { key: 'services', label: 'Services Grid' },
  { key: 'projects', label: 'Case Studies' },
  { key: 'pricing', label: 'Pricing Plans' },
  { key: 'team', label: 'Leadership Team' },
  { key: 'testimonials', label: 'Client Reviews' },
  { key: 'careers', label: 'Careers Board' },
  { key: 'blog', label: 'Insights & Blog' },
  { key: 'faq', label: 'FAQ Section' },
  { key: 'contact', label: 'Contact Block' }
];

const HERO_IMAGE_OPTIONS = [
  { label: 'Executive Consulting', url: '/images/hero_consulting.jpg' },
  { label: 'Workshop Advisory', url: '/images/about_workshop.jpg' },
  { label: 'AI & Data Systems', url: '/images/service_ai_tech.jpg' },
  { label: 'Web & Cloud Studio', url: '/images/service_web_cloud.jpg' },
  { label: 'Security & Finance', url: '/images/service_security_finance.jpg' },
  { label: 'Enterprise Case Study', url: '/images/case_study_enterprise.jpg' }
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  onExitAdmin,
  onSiteDataChanged
}) => {
  const [token, setToken] = useState<string>('');
  const [adminUser, setAdminUser] = useState<any>(null);
  const [checkingSession, setCheckingSession] = useState(false);

  // Login state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [demoAccess, setDemoAccess] = useState<{
    enabled: boolean;
    username?: string;
    password?: string;
    role?: string;
  } | null>(null);

  // Navigation & feedback
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [navSearch, setNavSearch] = useState('');
  const [contentSubTab, setContentSubTab] = useState<ContentSubTab>('pricing');
  const [leadsSubTab, setLeadsSubTab] = useState<LeadsSubTab>('quotes');
  const [quoteStatusFilter, setQuoteStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string>('');
  const [errorNotice, setErrorNotice] = useState<string>('');

  // Homepage & Inner Pages filter state
  const [hpGroupFilter, setHpGroupFilter] = useState<string>('All');
  const [hpSearch, setHpSearch] = useState('');
  const [innerCatFilter, setInnerCatFilter] = useState<string>('all');

  // Modals for Editing / Creating Templates
  const [editingHomepage, setEditingHomepage] = useState<HomepageTemplate | null>(null);
  const [creatingHomepage, setCreatingHomepage] = useState(false);
  const [newHpForm, setNewHpForm] = useState({
    name: '',
    industry: 'B2B Agency',
    categoryGroup: 'Agency & Creative' as HomepageTemplate['categoryGroup'],
    layoutVariant: 'split-video' as HeroLayoutVariant,
    pageMode: 'multi' as 'multi' | 'single',
    kicker: '',
    headline: '',
    subheadline: '',
    ctaText: 'Schedule Discovery Call',
    accentColor: '#0055FF',
    heroImage: '/images/hero_consulting.jpg'
  });
  const [editingInnerPage, setEditingInnerPage] = useState<InnerPageTemplate | null>(null);
  const [editingCategory, setEditingCategory] = useState<BusinessCategoryOption | null>(null);
  const [newCategoryForm, setNewCategoryForm] = useState({
    name: '',
    sectorGroup: 'Tech & AI' as BusinessCategoryOption['sectorGroup'],
    tagline: '',
    description: '',
    outcomeMetric: '+45%',
    outcomeLabel: 'Efficiency Gain',
    timeline: '6 Weeks',
    optionsText: 'Architecture Blueprint\nProduction Automation\nTelemetry & SLA Audit\nTeam Enablement',
    recommendedDemoId: 'saas',
    targetRoute: '/services'
  });

  // CMS State
  const [stats, setStats] = useState<any>({});
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(defaultSettings);
  const [themeForm, setThemeForm] = useState<ThemeOptions>(defaultThemeOptions);
  const [homepageTemplates, setHomepageTemplates] = useState<HomepageTemplate[]>(defaultHomepageTemplates);
  const [innerPages, setInnerPages] = useState<InnerPageTemplate[]>(defaultInnerPageTemplates);
  const [businessCategories, setBusinessCategories] = useState<BusinessCategoryOption[]>(defaultBusinessCategories);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [pricing, setPricing] = useState<PricingPackage[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [careers, setCareers] = useState<Career[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<string[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);

  // Business Management & ERP State
  const [deals, setDeals] = useState<Deal[]>([]);
  const [engagements, setEngagements] = useState<ClientEngagement[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [tasks, setTasks] = useState<OpsTask[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
  const [ledgerTransactions, setLedgerTransactions] = useState<LedgerTransaction[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [dailyChecklists, setDailyChecklists] = useState<DailyChecklistItem[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  // Edit IDs for inline CMS forms
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<number | null>(null);

  // Create / Edit Content Forms
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', bgColor: '#0F172A', textColor: '#F8FAFC' });
  const [newService, setNewService] = useState({ name: '', category: 'Digital Innovation', tag: 'New', description: '' });
  const [newProject, setNewProject] = useState({ title: '', category: 'AI & Automation', client: '', location: '', description: '', statLabel: 'ROI Lift', statValue: '+45%' });
  const [newUser, setNewUser] = useState({ first_name: '', last_name: '', username: '', email: '', role: 'Advisory Editor', super_user: false });

  const showNotice = (msg: string) => {
    setErrorNotice('');
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  const showError = (msg: string) => {
    setNotice('');
    setErrorNotice(msg);
    setTimeout(() => setErrorNotice(''), 4000);
  };

  useEffect(() => {
    if (!token) {
      setCheckingSession(false);
      return;
    }
    const verify = async () => {
      try {
        const res = await fetch('/api/admin/session', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setAdminUser(data.user);
        } else {
          setToken('');
        }
      } catch {
        setToken('');
      } finally {
        setCheckingSession(false);
      }
    };
    verify();
  }, [token]);

  useEffect(() => {
    if (token) return;
    let cancelled = false;
    fetch('/api/admin/demo-access')
      .then((res) => (res.ok ? res.json() : { enabled: false }))
      .then((data) => {
        if (!cancelled) setDemoAccess(data);
      })
      .catch(() => {
        if (!cancelled) setDemoAccess({ enabled: false });
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const fetchAllAdminData = useCallback(async (activeToken: string) => {
    if (!activeToken) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${activeToken}`, 'x-admin-token': activeToken };
      const [
        sRes, qRes, cRes, aRes, nRes, siteRes, uRes, rRes, dRes, eRes, iRes, tRes, mRes, logRes,
        empRes, lvRes, payRes, ledRes, invRes, salRes, poRes, tktRes, chkRes, vndRes, attRes, bkRes
      ] = await Promise.all([
        fetch('/api/stats', { headers }),
        fetch('/api/quotes', { headers }),
        fetch('/api/contacts', { headers }),
        fetch('/api/careers/applications', { headers }),
        fetch('/api/newsletter', { headers }),
        fetch('/api/site-data'),
        fetch('/api/admin/users', { headers }),
        fetch('/api/admin/roles', { headers }),
        fetch('/api/admin/deals', { headers }),
        fetch('/api/admin/engagements', { headers }),
        fetch('/api/admin/invoices', { headers }),
        fetch('/api/admin/tasks', { headers }),
        fetch('/api/admin/media', { headers }),
        fetch('/api/admin/audit-logs', { headers }),
        fetch('/api/admin/employees', { headers }),
        fetch('/api/admin/leaves', { headers }),
        fetch('/api/admin/payroll', { headers }),
        fetch('/api/admin/ledger', { headers }),
        fetch('/api/admin/inventory', { headers }),
        fetch('/api/admin/sales', { headers }),
        fetch('/api/admin/purchases', { headers }),
        fetch('/api/admin/tickets', { headers }),
        fetch('/api/admin/daily-ops', { headers }),
        fetch('/api/admin/vendors', { headers }),
        fetch('/api/admin/attendance', { headers }),
        fetch('/api/admin/bookings', { headers })
      ]);

      if (sRes.ok) setStats(await sRes.json());
      if (qRes.ok) setQuotes((await qRes.json()).quotes || []);
      if (cRes.ok) setContacts((await cRes.json()).contacts || []);
      if (aRes.ok) setApplications((await aRes.json()).applications || []);
      if (nRes.ok) setSubscribers((await nRes.json()).subscribers || []);
      if (uRes.ok) setUsers((await uRes.json()).users || []);
      if (rRes.ok) setRoles((await rRes.json()).roles || []);
      if (dRes.ok) setDeals((await dRes.json()).deals || []);
      if (eRes.ok) setEngagements((await eRes.json()).engagements || []);
      if (iRes.ok) setInvoices((await iRes.json()).invoices || []);
      if (tRes.ok) setTasks((await tRes.json()).tasks || []);
      if (mRes.ok) setMediaAssets((await mRes.json()).mediaAssets || []);
      if (logRes.ok) setAuditLogs((await logRes.json()).auditLogs || []);
      if (empRes.ok) setEmployees((await empRes.json()).employees || []);
      if (lvRes.ok) setLeaveRequests((await lvRes.json()).leaveRequests || []);
      if (payRes.ok) setPayrollRuns((await payRes.json()).payrollRuns || []);
      if (ledRes.ok) setLedgerTransactions((await ledRes.json()).ledgerTransactions || []);
      if (invRes.ok) setInventoryItems((await invRes.json()).inventoryItems || []);
      if (salRes.ok) setSalesOrders((await salRes.json()).salesOrders || []);
      if (poRes.ok) setPurchaseOrders((await poRes.json()).purchaseOrders || []);
      if (tktRes.ok) setSupportTickets((await tktRes.json()).supportTickets || []);
      if (chkRes.ok) setDailyChecklists((await chkRes.json()).dailyChecklists || []);
      if (vndRes.ok) setVendors((await vndRes.json()).vendors || []);
      if (attRes.ok) setAttendance((await attRes.json()).attendance || []);
      if (bkRes && bkRes.ok) setBookings((await bkRes.json()).bookings || []);

      if (siteRes.ok) {
        const site = await siteRes.json();
        if (site.settings) setSettingsForm(site.settings);
        if (site.themeOptions) setThemeForm(site.themeOptions);
        if (Array.isArray(site.homepageTemplates) && site.homepageTemplates.length > 0) {
          setHomepageTemplates(site.homepageTemplates);
        }
        if (Array.isArray(site.innerPages) && site.innerPages.length > 0) {
          setInnerPages(site.innerPages);
        }
        if (Array.isArray(site.businessCategories) && site.businessCategories.length > 0) {
          setBusinessCategories(site.businessCategories);
        }
        setAnnouncements(site.announcements || []);
        setServices(site.services || []);
        setProjects(site.projects || []);
        setPricing(site.pricing || []);
        setTeam(site.team || []);
        setTestimonials(site.testimonials || []);
        setBlogPosts(site.blogPosts || []);
        setFaqs(site.faqs || []);
        setCareers(site.careers || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (adminUser && token) {
      fetchAllAdminData(token);
    }
  }, [adminUser, token, fetchAllAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      setToken(data.token);
      setAdminUser(data.user);
    } catch (err: any) {
      setLoginError(err.message || 'Sign in failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleDemoLogin = async () => {
    if (!demoAccess?.enabled || !demoAccess.username || !demoAccess.password) return;
    setUsername(demoAccess.username);
    setPassword(demoAccess.password);
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: demoAccess.username, password: demoAccess.password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Demo sign in failed');
      setToken(data.token);
      setAdminUser(data.user);
    } catch (err: any) {
      setLoginError(err.message || 'Demo sign in failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', headers: { 'x-admin-token': token } });
    setToken('');
    setAdminUser(null);
  };

  const saveThemeOptions = async (nextTheme: ThemeOptions, message = 'Theme options saved.') => {
    const res = await fetch('/api/admin/theme-options', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(nextTheme)
    });
    if (res.ok) {
      const data = await res.json();
      setThemeForm(data.themeOptions);
      onSiteDataChanged();
      showNotice(message);
    }
  };

  const handleActivateHomepage = async (id: HomepageSlug) => {
    const res = await fetch(`/api/admin/homepages/${id}/activate`, {
      method: 'POST',
      headers: { 'x-admin-token': token }
    });
    const data = await res.json();
    if (res.ok) {
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(`Default homepage activated: ${data.homepage?.name || id}.`);
    } else {
      showError(data.error || 'Could not activate homepage.');
    }
  };

  const handleToggleHomepage = async (id: HomepageSlug) => {
    const res = await fetch(`/api/admin/homepages/${id}/toggle`, {
      method: 'PATCH',
      headers: { 'x-admin-token': token }
    });
    const data = await res.json();
    if (res.ok) {
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(`${data.homepage.name} is now ${data.homepage.enabled ? 'Active' : 'Deactivated'}.`);
    } else {
      showError(data.error || 'Could not toggle template.');
    }
  };

  const handleSaveHomepageEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHomepage) return;
    const res = await fetch(`/api/admin/homepages/${editingHomepage.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingHomepage)
    });
    const data = await res.json();
    if (res.ok) {
      setEditingHomepage(null);
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(`Customized settings saved for ${data.homepage.name}.`);
    } else {
      showError(data.error || 'Save failed.');
    }
  };

  const handleCreateHomepage = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/homepages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(newHpForm)
    });
    const data = await res.json();
    if (res.ok) {
      setCreatingHomepage(false);
      setNewHpForm({
        name: '',
        industry: 'B2B Agency',
        categoryGroup: 'Agency & Creative',
        layoutVariant: 'split-video',
        pageMode: 'multi',
        kicker: '',
        headline: '',
        subheadline: '',
        ctaText: 'Schedule Discovery Call',
        accentColor: '#0055FF',
        heroImage: '/images/hero_consulting.jpg'
      });
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(`Created custom homepage template "${data.homepage.name}".`);
    } else {
      showError(data.error || 'Creation failed.');
    }
  };

  const handleToggleInnerPage = async (id: string) => {
    const res = await fetch(`/api/admin/inner-pages/${id}/toggle`, {
      method: 'PATCH',
      headers: { 'x-admin-token': token }
    });
    const data = await res.json();
    if (res.ok) {
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(`${data.innerPage.name} ${data.innerPage.enabled ? 'activated' : 'deactivated'}.`);
    } else {
      showError(data.error || 'Could not toggle page.');
    }
  };

  const handleToggleInnerCategory = async (category: InnerPageCategory, nextEnabled?: boolean) => {
    const res = await fetch(`/api/admin/inner-pages/category/${category}/toggle`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(typeof nextEnabled === 'boolean' ? { enabled: nextEnabled } : {})
    });
    const data = await res.json();
    if (res.ok) {
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(
        `Category "${category}" is now ${data.enabled ? 'Active in Top Bar & Site' : 'Deactivated from Top Bar & Site'}.`
      );
    } else {
      showError(data.error || 'Could not update category visibility.');
    }
  };

  const handleSetDefaultInnerPage = async (id: string) => {
    const res = await fetch(`/api/admin/inner-pages/${id}/set-default`, {
      method: 'POST',
      headers: { 'x-admin-token': token }
    });
    const data = await res.json();
    if (res.ok) {
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(`Default layout for ${data.innerPage.route} set to "${data.innerPage.name}".`);
    } else {
      showError(data.error || 'Update failed.');
    }
  };

  const handleSaveInnerPageEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInnerPage) return;
    const res = await fetch(`/api/admin/inner-pages/${editingInnerPage.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingInnerPage)
    });
    const data = await res.json();
    if (res.ok) {
      setEditingInnerPage(null);
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(`Updated ${data.innerPage.route} variant "${data.innerPage.name}".`);
    } else {
      showError(data.error || 'Save failed.');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const options = newCategoryForm.optionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await fetch('/api/admin/business-categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify({
        name: newCategoryForm.name,
        sectorGroup: newCategoryForm.sectorGroup,
        tagline: newCategoryForm.tagline,
        description: newCategoryForm.description,
        outcomeMetric: newCategoryForm.outcomeMetric,
        outcomeLabel: newCategoryForm.outcomeLabel,
        timeline: newCategoryForm.timeline,
        options,
        recommendedDemoId: newCategoryForm.recommendedDemoId,
        targetRoute: newCategoryForm.targetRoute
      })
    });
    if (res.ok) {
      setNewCategoryForm({
        name: '',
        sectorGroup: 'Tech & AI',
        tagline: '',
        description: '',
        outcomeMetric: '+45%',
        outcomeLabel: 'Efficiency Gain',
        timeline: '6 Weeks',
        optionsText: 'Architecture Blueprint\nProduction Automation\nTelemetry & SLA Audit\nTeam Enablement',
        recommendedDemoId: 'saas',
        targetRoute: '/services'
      });
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice('Business category & capability options added.');
    } else {
      showError('Could not add business category.');
    }
  };

  const handleSaveCategoryEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const res = await fetch(`/api/admin/business-categories/${editingCategory.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(editingCategory)
    });
    if (res.ok) {
      setEditingCategory(null);
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice('Business category saved.');
    } else {
      showError('Could not update category.');
    }
  };

  const handleToggleCategory = async (id: string) => {
    const res = await fetch(`/api/admin/business-categories/${id}/toggle`, {
      method: 'PATCH',
      headers: { 'x-admin-token': token }
    });
    if (res.ok) {
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice('Category visibility updated.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(settingsForm)
    });
    if (res.ok) {
      onSiteDataChanged();
      showNotice('Site & SEO settings saved permanently.');
    }
  };

  const handleResetDemo = async () => {
    const res = await fetch('/api/admin/reset-demo', {
      method: 'POST',
      headers: { 'x-admin-token': token }
    });
    if (res.ok) {
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice('All homepage demos, inner page variants, and CMS records restored to factory defaults.');
    }
  };

  const adminPost = async (url: string, body: any, successMsg: string, resetFn?: () => void) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(body)
    });
    if (res.ok) {
      resetFn?.();
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(successMsg);
    } else {
      showError('Operation failed. Please check required fields.');
    }
  };

  const adminPut = async (url: string, body: any, successMsg: string, resetFn?: () => void) => {
    const res = await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
      body: JSON.stringify(body)
    });
    if (res.ok) {
      resetFn?.();
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(successMsg);
    } else {
      showError('Update failed. Please verify inputs.');
    }
  };

  const adminDelete = async (url: string, successMsg: string) => {
    const res = await fetch(url, {
      method: 'DELETE',
      headers: { 'x-admin-token': token }
    });
    if (res.ok) {
      await fetchAllAdminData(token);
      onSiteDataChanged();
      showNotice(successMsg);
    }
  };

  const handleExportBackup = async () => {
    const res = await fetch('/api/admin/export-backup', {
      headers: { 'x-admin-token': token }
    });
    if (res.ok) {
      const payload = await res.json();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workshop-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showNotice('Full platform JSON backup exported.');
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const snapshot = parsed.snapshot || parsed;
      const res = await fetch('/api/admin/import-backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
        body: JSON.stringify({ snapshot })
      });
      const data = await res.json();
      if (res.ok) {
        await fetchAllAdminData(token);
        onSiteDataChanged();
        showNotice(data.message || 'Backup imported cleanly.');
      } else {
        showError(data.error || 'Import rejected.');
      }
    } catch {
      showError('Invalid JSON backup file.');
    } finally {
      e.target.value = '';
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center text-sm">
        Loading Workshop iT CMS...
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-slate-950 relative flex items-center justify-center p-4 overflow-hidden">
        <img
          src="/admin-bg.jpg"
          alt="Workshop iT Admin Backdrop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
          <div className="p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="md" theme="light" />
                <span className="text-lg font-bold text-slate-950">Workshop iT CMS</span>
              </div>
              <button
                type="button"
                onClick={() => onExitAdmin()}
                className="text-xs font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
              >
                Back to Site
              </button>
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-950">Administrator Sign In</h1>
              <p className="text-xs text-slate-500 mt-1">
                Manage 20+ agency homepages, 35+ multi-page variants, theme options, portfolio, and leads.
              </p>
            </div>

            {loginError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username or Email</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-2.5 rounded-lg bg-slate-950 hover:bg-slate-900 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{loggingIn ? 'Signing in...' : 'Sign In to CMS'}</span>
              </button>
            </form>

            {demoAccess?.enabled && demoAccess.username && demoAccess.password && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-slate-950">Public Demo Reviewer Access</div>
                    <div className="text-[11px] text-slate-500">
                      Explore the full Workshop iT CMS &amp; ERP workspace
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-semibold shrink-0">
                    {demoAccess.role || 'Demo'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="px-2.5 py-2 rounded-lg bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500">Username</div>
                    <div className="font-mono-tabular font-semibold text-slate-950 select-all">{demoAccess.username}</div>
                  </div>
                  <div className="px-2.5 py-2 rounded-lg bg-white border border-slate-200">
                    <div className="text-[10px] text-slate-500">Password</div>
                    <div className="font-mono-tabular font-semibold text-slate-950 select-all">{demoAccess.password}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={loggingIn}
                    onClick={handleDemoLogin}
                    className="flex-1 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Sign In as Demo Reviewer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUsername(demoAccess.username || '');
                      setPassword(demoAccess.password || '');
                    }}
                    className="py-2 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Fill
                  </button>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Protected by Scrypt &amp; Rate Limiting</span>
              <span className="font-mono-tabular text-slate-400">8h Session TTL</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isSuperAdmin = Boolean(adminUser?.superUser);
  const isDemoViewer = adminUser?.username === 'demo';

  const navItems: { id: AdminTab; label: string; count?: number | string; icon: any; group: string }[] = [
    { id: 'overview', label: 'ERP Executive Desk', icon: LayoutDashboard, group: 'Overview' },
    { id: 'crm', label: 'CRM Pipeline', count: deals.length, icon: TrendingUp, group: 'ERP & Operations' },
    { id: 'hrm', label: 'HRM & Payroll', count: employees.length, icon: Users, group: 'ERP & Operations' },
    { id: 'finance', label: 'Accounting & Billing', count: invoices.length, icon: Landmark, group: 'ERP & Operations' },
    { id: 'inventory', label: 'Inventory & Stock', count: inventoryItems.length, icon: Package, group: 'ERP & Operations' },
    { id: 'pos', label: 'POS & Sales', count: salesOrders.length, icon: ShoppingCart, group: 'ERP & Operations' },
    { id: 'purchases', label: 'Purchases & Vendors', count: purchaseOrders.length, icon: Truck, group: 'ERP & Operations' },
    { id: 'operations', label: 'Projects & Daily Ops', count: tasks.filter((t) => t.status !== 'done').length, icon: ClipboardCheck, group: 'ERP & Operations' },
    { id: 'support', label: 'Customer Support', count: supportTickets.filter((t) => t.status !== 'resolved').length, icon: LifeBuoy, group: 'ERP & Operations' },
    { id: 'leads', label: 'Leads & Inbox', count: quotes.length + contacts.length, icon: Inbox, group: 'ERP & Operations' },
    { id: 'homepages', label: 'Homepages', count: homepageTemplates.length, icon: LayoutTemplate, group: 'CMS Builder' },
    { id: 'innerpages', label: 'Inner Pages', count: innerPages.length, icon: Layers, group: 'CMS Builder' },
    { id: 'categories', label: 'Categories', count: businessCategories.length, icon: Sparkles, group: 'CMS Builder' },
    { id: 'appearance', label: 'Theme & Mode', icon: Palette, group: 'CMS Builder' },
    { id: 'portfolio', label: 'Services & Projects', icon: Briefcase, group: 'CMS Builder' },
    { id: 'content', label: 'CMS Content', icon: FileText, group: 'CMS Builder' },
    { id: 'announcements', label: 'Announcements', icon: Megaphone, group: 'CMS Builder' },
    { id: 'media', label: 'Media Library', count: mediaAssets.length, icon: ImageIcon, group: 'CMS Builder' },
    { id: 'acl', label: 'Users, ACL & Audit', icon: Shield, group: 'System' },
    { id: 'settings', label: 'General & SEO', icon: Settings, group: 'System' }
  ];

  const currSym = settingsForm.currencySymbol || '$';

  const activeDemoMeta =
    homepageTemplates.find((d) => d.id === themeForm.activeHomepage) || homepageTemplates[0];
  const enabledHomepagesCount = homepageTemplates.filter((h) => h.enabled).length;
  const enabledInnerCount = innerPages.filter((p) => p.enabled).length;

  const filteredHomepages = homepageTemplates.filter((hp) => {
    const matchGroup = hpGroupFilter === 'All' || hp.categoryGroup === hpGroupFilter;
    const q = hpSearch.trim().toLowerCase();
    const matchQuery =
      !q ||
      hp.name.toLowerCase().includes(q) ||
      hp.industry.toLowerCase().includes(q) ||
      hp.number.includes(q);
    return matchGroup && matchQuery;
  });

  const filteredInnerPages = innerPages.filter(
    (p) => innerCatFilter === 'all' || p.category === innerCatFilter
  );

  const innerCategories: { id: 'all' | InnerPageCategory; label: string }[] = [
    { id: 'all', label: 'All Categories' },
    { id: 'about', label: 'About' },
    { id: 'services', label: 'Services' },
    { id: 'solutions', label: 'Solutions' },
    { id: 'roi', label: 'ROI Calculator' },
    { id: 'integrations', label: 'Integrations' },
    { id: 'process', label: 'Process' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'projects', label: 'Case Studies' },
    { id: 'testimonials', label: 'Testimonials' },
    { id: 'security', label: 'Security' },
    { id: 'resources', label: 'Resources' },
    { id: 'workshops', label: 'Workshops' },
    { id: 'partners', label: 'Partners' },
    { id: 'support', label: 'Support & SLA' },
    { id: 'legal', label: 'Legal & MSA' },
    { id: 'team', label: 'Team' },
    { id: 'careers', label: 'Careers' },
    { id: 'insights', label: 'Insights' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' }
  ];

  const navGroups = ['Overview', 'ERP & Operations', 'CMS Builder', 'System'];
  const navQuery = navSearch.trim().toLowerCase();
  const profileLabelMap: Record<string, string> = {
    all: 'All ERP',
    business: 'Business / Retail',
    startup: 'Startup',
    agency: 'Agency',
    enterprise: 'Enterprise',
    saas: 'SaaS Founder'
  };

  // Live Executive Analytics Calculations
  const ledgerIncomeTotal = ledgerTransactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const ledgerExpenseTotal = ledgerTransactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const netMarginRate =
    ledgerIncomeTotal > 0 ? Math.round(((ledgerIncomeTotal - ledgerExpenseTotal) / ledgerIncomeTotal) * 100) : 0;

  // Group ledger cashflow by category/month bucket for crisp SVG bar visualization
  const cashflowSeries = (() => {
    const buckets: Record<string, { label: string; income: number; expense: number }> = {};
    ledgerTransactions.forEach((tx) => {
      const monthKey = (tx.date || '2026-01').slice(0, 7);
      if (!buckets[monthKey]) {
        buckets[monthKey] = { label: monthKey, income: 0, expense: 0 };
      }
      if (tx.type === 'income') buckets[monthKey].income += Number(tx.amount || 0);
      else buckets[monthKey].expense += Number(tx.amount || 0);
    });
    const list = Object.values(buckets).sort((a, b) => a.label.localeCompare(b.label)).slice(-6);
    if (list.length === 0) {
      return [{ label: 'Current', income: Number(stats.ledgerIncome ?? 0), expense: Number(stats.ledgerExpense ?? 0) }];
    }
    return list;
  })();
  const maxCashflowVal = Math.max(1, ...cashflowSeries.flatMap((b) => [b.income, b.expense]));

  const weightedPipelineTotal = deals
    .filter((d) => d.stage !== 'lost')
    .reduce((sum, d) => sum + Math.round((Number(d.value || 0) * Number(d.probability ?? 50)) / 100), 0);

  const stageOrder: { id: Deal['stage']; label: string }[] = [
    { id: 'qualification', label: 'Qualification' },
    { id: 'proposal', label: 'Proposal Sent' },
    { id: 'negotiation', label: 'Negotiation' },
    { id: 'won', label: 'Closed Won' },
    { id: 'lost', label: 'Closed Lost' }
  ];
  const maxStageValue = Math.max(
    1,
    ...stageOrder.map((st) => deals.filter((d) => d.stage === st.id).reduce((s, d) => s + Number(d.value || 0), 0))
  );

  const lowStockItemsCount = inventoryItems.filter((item) => item.stockQty <= item.reorderLevel).length;
  const urgentTicketsCount = supportTickets.filter((t) => t.status !== 'resolved' && t.priority === 'urgent').length;
  const openTicketsCount = supportTickets.filter((t) => t.status !== 'resolved').length;
  const pendingLeavesCount = leaveRequests.filter((l) => l.status === 'pending').length;
  const overdueInvoices = invoices.filter((inv) => inv.status === 'overdue' || inv.status === 'sent');
  const openChecklistCount = dailyChecklists.filter((c) => !c.completed).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-slate-950 text-slate-300 flex flex-col justify-between shrink-0 border-b lg:border-b-0 lg:border-r border-slate-900">
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="md" theme="dark" />
              <div className="leading-tight">
                <div className="text-sm font-bold text-white tracking-tight whitespace-nowrap">Workshop iT</div>
                <div className="text-[11px] text-slate-400">Enterprise ERP &amp; CMS</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Filter modules..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-600"
            />
          </div>

          <nav className="space-y-4">
            {navGroups.map((group) => {
              const items = navItems.filter(
                (item) => item.group === group && (!navQuery || item.label.toLowerCase().includes(navQuery))
              );
              if (items.length === 0) return null;
              return (
                <div key={group} className="space-y-1">
                  <div className="px-2.5 text-[11px] font-semibold text-slate-500">
                    {group}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
                    {items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer whitespace-nowrap ${
                            isActive
                              ? 'bg-blue-600 text-white font-semibold'
                              : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.count !== undefined && (
                            <span
                              className={`text-[11px] font-mono-tabular shrink-0 ${
                                isActive ? 'text-blue-100' : 'text-slate-500'
                              }`}
                            >
                              {item.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-slate-900 space-y-3">
          <div className="text-xs">
            <div className="font-semibold text-white truncate">{adminUser.name}</div>
            <div className="text-slate-400 truncate">{adminUser.role}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onExitAdmin()}
              className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Site</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-red-950 text-slate-300 hover:text-red-300 text-xs font-medium flex items-center justify-center cursor-pointer"
              aria-label="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="text-sm font-medium text-slate-500 truncate">
            <span>Workshop iT</span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="text-slate-950 font-semibold">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
            <span className="hidden sm:inline text-slate-400">
              {' '}· {profileLabelMap[settingsForm.companyProfileType || 'all'] || 'All ERP'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onExitAdmin(undefined, '/docs')}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Docs</span>
            </button>
            <button
              type="button"
              onClick={() => fetchAllAdminData(token)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => onExitAdmin(themeForm.activeHomepage)}
              className="px-3.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View Active Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-8 space-y-6 flex-1 overflow-y-auto">
          {notice && (
            <div className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {errorNotice && (
            <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {errorNotice}
            </div>
          )}

          {/* 1. ERP EXECUTIVE DASHBOARD OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Organization Profile Bar */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-blue-700">Workshop iT · Unified ERP &amp; CMS Command</div>
                  <h2 className="text-base font-bold text-slate-950 mt-0.5">
                    Executive Workspace for Businesses, Startups, Agencies, Enterprises &amp; SaaS Founders
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg text-xs shrink-0">
                  {[
                    { id: 'all', label: 'All ERP' },
                    { id: 'business', label: 'Business / Retail' },
                    { id: 'startup', label: 'Startup' },
                    { id: 'agency', label: 'Agency' },
                    { id: 'enterprise', label: 'Enterprise' },
                    { id: 'saas', label: 'SaaS Founder' }
                  ].map((prof) => (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={async () => {
                        const updated = { ...settingsForm, companyProfileType: prof.id as any };
                        setSettingsForm(updated);
                        await fetch('/api/admin/settings', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                          body: JSON.stringify(updated)
                        });
                        showNotice(`ERP workspace profile switched to ${prof.label}.`);
                      }}
                      className={`px-2.5 py-1.5 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                        (settingsForm.companyProfileType || 'all') === prof.id
                          ? 'bg-white font-semibold text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {prof.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Financial KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('finance')}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-500">Gross Ledger Inflow</div>
                  <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">
                    {currSym}{Number(stats.ledgerIncome ?? ledgerIncomeTotal).toLocaleString()}
                  </div>
                  <div className="text-xs text-emerald-700 font-mono-tabular mt-1">
                    {ledgerTransactions.filter((t) => t.type === 'income').length} posted credits
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('finance')}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-500">Net Accounting Position</div>
                  <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">
                    {currSym}{Number(stats.netProfit ?? (ledgerIncomeTotal - ledgerExpenseTotal)).toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular mt-1">
                    Operating margin {netMarginRate}%
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('operations')}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-500">Active Retainer MRR</div>
                  <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">
                    {currSym}{Number(stats.activeMrr ?? 0).toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular mt-1">
                    {engagements.filter((e) => e.status !== 'on-hold' && e.status !== 'launched').length} active client retainers
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('crm')}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-slate-500">Weighted CRM Pipeline</div>
                  <div className="text-2xl font-bold text-slate-950 font-mono-tabular mt-1.5">
                    {currSym}{weightedPipelineTotal.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular mt-1">
                    {currSym}{Number(stats.pipelineValue ?? 0).toLocaleString()} gross across {deals.length} deals
                  </div>
                </button>
              </div>

              {/* Secondary Operations Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('pos')}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl px-5 py-4 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs text-slate-500">POS &amp; Retail Sales</div>
                  <div className="text-base font-bold text-slate-950 font-mono-tabular mt-1">
                    {currSym}{Number(stats.posSalesTotal ?? 0).toLocaleString()}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl px-5 py-4 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs text-slate-500">Inventory Asset Value</div>
                  <div className="text-base font-bold text-slate-950 font-mono-tabular mt-1">
                    {currSym}{Number(stats.inventoryValue ?? 0).toLocaleString()}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('hrm')}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl px-5 py-4 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs text-slate-500">Headcount · Monthly Payroll</div>
                  <div className="text-base font-bold text-slate-950 font-mono-tabular mt-1">
                    {stats.headcount ?? employees.length} · {currSym}{Number(stats.monthlyPayrollBurn ?? 0).toLocaleString()}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('homepages')}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl px-5 py-4 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs text-slate-500">Active Presets · Pages</div>
                  <div className="text-base font-bold text-slate-950 font-mono-tabular mt-1">
                    {enabledHomepagesCount}/{homepageTemplates.length} · {enabledInnerCount}/{innerPages.length}
                  </div>
                </button>
              </div>

              {/* Executive Analytics Row: Cashflow SVG Chart + CRM Stage Funnel */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-950">Ledger Cashflow &amp; Margin Trend</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Monthly posted revenue inflows vs operating &amp; payroll outflows
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
                        <span>Inflow</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 inline-block" />
                        <span>Outflow</span>
                      </span>
                    </div>
                  </div>

                  <div className="w-full overflow-x-auto">
                    <svg
                      viewBox={`0 0 ${Math.max(480, cashflowSeries.length * 90)} 190`}
                      className="w-full h-48"
                      role="img"
                      aria-label="Monthly ledger inflow versus outflow chart"
                    >
                      {[0.25, 0.5, 0.75, 1].map((ratio) => {
                        const y = 152 - ratio * 130;
                        return (
                          <line
                            key={ratio}
                            x1="0"
                            y1={y}
                            x2={Math.max(480, cashflowSeries.length * 90)}
                            y2={y}
                            stroke="#E2E8F0"
                            strokeDasharray="3 3"
                          />
                        );
                      })}
                      {cashflowSeries.map((bucket, idx) => {
                        const groupW = Math.max(480, cashflowSeries.length * 90) / cashflowSeries.length;
                        const cx = idx * groupW + groupW / 2;
                        const incH = Math.max(4, (bucket.income / maxCashflowVal) * 130);
                        const expH = Math.max(4, (bucket.expense / maxCashflowVal) * 130);
                        return (
                          <g key={bucket.label}>
                            <rect
                              x={cx - 22}
                              y={152 - incH}
                              width="18"
                              height={incH}
                              rx="3"
                              fill="#2563EB"
                            />
                            <rect
                              x={cx + 2}
                              y={152 - expH}
                              width="18"
                              height={expH}
                              rx="3"
                              fill="#CBD5E1"
                            />
                            <text
                              x={cx}
                              y="174"
                              textAnchor="middle"
                              className="fill-slate-500 text-[11px] font-mono-tabular"
                            >
                              {bucket.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
                    <span className="font-mono-tabular">
                      Outflows: {currSym}{ledgerExpenseTotal.toLocaleString()} · Receivables Due:{' '}
                      {currSym}{overdueInvoices.reduce((s, i) => s + Number(i.amount || 0), 0).toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('finance')}
                      className="font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Open Accounting &amp; P&amp;L
                    </button>
                  </div>
                </div>

                <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-950">CRM Stage Distribution</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Live deal value across sales stages</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('crm')}
                      className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Open Kanban
                    </button>
                  </div>

                  <div className="space-y-3">
                    {stageOrder.map((st) => {
                      const stageDeals = deals.filter((d) => d.stage === st.id);
                      const stageSum = stageDeals.reduce((s, d) => s + Number(d.value || 0), 0);
                      const pct = Math.round((stageSum / maxStageValue) * 100);
                      return (
                        <div key={st.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-800">
                              {st.label} · <span className="text-slate-500 font-mono-tabular">{stageDeals.length}</span>
                            </span>
                            <span className="font-mono-tabular font-semibold text-slate-950">
                              {currSym}{stageSum.toLocaleString()}
                            </span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${st.id === 'won' ? 'bg-emerald-600' : 'bg-blue-600'}`}
                              style={{ width: `${Math.max(pct, stageDeals.length > 0 ? 6 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Closed Won Total</span>
                    <span className="font-mono-tabular font-bold text-emerald-700">
                      {currSym}{deals.filter((d) => d.stage === 'won').reduce((s, d) => s + Number(d.value || 0), 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Operational Watchlist + Quick Storefront & Audit Trail */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-6 bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-950">Operational Watchlist</h3>
                    <span className="text-xs text-slate-500">Click row to resolve</span>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {[
                      {
                        label: 'Low Stock Inventory Alerts',
                        detail: `${lowStockItemsCount} SKUs at or below reorder threshold`,
                        metric: `${lowStockItemsCount} SKUs`,
                        tone: lowStockItemsCount > 0 ? 'text-amber-700' : 'text-emerald-700',
                        tab: 'inventory' as AdminTab
                      },
                      {
                        label: 'Customer Support SLA Queue',
                        detail: `${urgentTicketsCount} urgent · ${openTicketsCount} total open tickets`,
                        metric: `${openTicketsCount} open`,
                        tone: urgentTicketsCount > 0 ? 'text-red-700' : 'text-slate-700',
                        tab: 'support' as AdminTab
                      },
                      {
                        label: 'Pending Staff Leave Approvals',
                        detail: `${employees.length} active employees across teams`,
                        metric: `${pendingLeavesCount} pending`,
                        tone: pendingLeavesCount > 0 ? 'text-amber-700' : 'text-slate-700',
                        tab: 'hrm' as AdminTab
                      },
                      {
                        label: 'Unpaid & Overdue Client Invoices',
                        detail: `${overdueInvoices.length} invoices awaiting collection`,
                        metric: `${currSym}${overdueInvoices.reduce((s, i) => s + Number(i.amount || 0), 0).toLocaleString()}`,
                        tone: overdueInvoices.some((i) => i.status === 'overdue') ? 'text-red-700' : 'text-slate-800',
                        tab: 'finance' as AdminTab
                      },
                      {
                        label: 'Daily Shift Checklist & Leads',
                        detail: `${openChecklistCount} remaining shift tasks · ${quotes.length + contacts.length} inbox leads`,
                        metric: `${stats.completedDailyOps ?? 0}/${stats.totalDailyOps ?? dailyChecklists.length} done`,
                        tone: 'text-slate-800',
                        tab: 'operations' as AdminTab
                      }
                    ].map((row) => (
                      <button
                        key={row.label}
                        type="button"
                        onClick={() => setActiveTab(row.tab)}
                        className="w-full px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-950">{row.label}</div>
                          <div className="text-slate-500 truncate mt-0.5">{row.detail}</div>
                        </div>
                        <div className={`font-mono-tabular font-bold shrink-0 ${row.tone}`}>
                          {row.metric}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-6 space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-blue-700">Quick Storefront &amp; ERP Launcher</div>
                      <h3 className="text-sm font-bold text-slate-950">
                        Active Site: {activeDemoMeta?.number}. {activeDemoMeta?.name} ·{' '}
                        <span className="text-slate-600 font-medium">
                          {themeForm.navigationMode === 'single' ? 'Single-Page' : 'Multi-Page'}
                        </span>
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{activeDemoMeta?.subheadline}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        value={themeForm.activeHomepage}
                        onChange={(e) => handleActivateHomepage(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white min-w-0 max-w-xs"
                      >
                        {homepageTemplates.filter((d) => d.enabled).map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.number}. {d.name} ({d.industry})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setActiveTab('pos')}
                        className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        POS Register
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('homepages')}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                      >
                        All {homepageTemplates.length} Demos
                      </button>
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-950">Recent System Activity</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('acl')}
                        className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Full Audit Log
                      </button>
                    </div>
                    {auditLogs.length === 0 ? (
                      <div className="px-6 py-6 text-xs text-slate-500">
                        No audit events recorded yet. Actions across ERP and CMS modules appear here automatically.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 text-xs">
                        {auditLogs.slice(0, 4).map((log) => (
                          <div key={log.id} className="px-6 py-3 flex items-center justify-between gap-4">
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900">{log.action}</span>
                              <span className="text-slate-500"> · {log.target}</span>
                            </div>
                            <span className="text-[11px] font-mono-tabular text-slate-400 shrink-0">
                              {log.actor}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Quotes Summary Table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-950">Recent Client Quote Inquiries</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    View All Leads
                  </button>
                </div>
                {quotes.length === 0 ? (
                  <div className="px-6 py-8 text-center text-xs text-slate-500">
                    No client quote inquiries submitted yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="px-6 py-3 font-semibold">Client</th>
                          <th className="px-6 py-3 font-semibold">Practice Area</th>
                          <th className="px-6 py-3 font-semibold text-right">Budget</th>
                          <th className="px-6 py-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {quotes.slice(0, 5).map((q) => (
                          <tr key={q.id} className="hover:bg-slate-50">
                            <td className="px-6 py-3 font-medium text-slate-900">
                              {q.name} · <span className="text-slate-500 font-normal">{q.email}</span>
                            </td>
                            <td className="px-6 py-3 text-slate-600">{q.service}</td>
                            <td className="px-6 py-3 font-mono-tabular text-slate-700 text-right">{q.budget}</td>
                            <td className="px-6 py-3 font-semibold text-slate-800 capitalize">{q.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. 20+ AGENCY & BUSINESS HOMEPAGES MANAGER */}
          {activeTab === 'homepages' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">
                    Agency & Business Homepage Templates ({homepageTemplates.length} Presets · {enabledHomepagesCount} Active)
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Activate/deactivate templates, toggle Multi-Page vs Single-Page architecture, customize copy & sections, or create new presets.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Activate VRDesk — Virtual Assistant Startup as the flagship default demo with all catalog services, projects, pricing, and consultation booking engine?')) {
                        adminPost('/api/admin/demos/vrdesk/import', { mode: 'full-vrdesk' }, 'VRDesk flagship homepage activated successfully.');
                      }
                    }}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Activate VRDesk Flagship</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCreatingHomepage(true)}
                    className="px-4 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Custom Homepage</span>
                  </button>
                </div>
              </div>

              {/* Filter & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {['All', 'Finance & Legal', 'Tech & AI', 'Agency & Creative', 'Enterprise & Ops'].map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setHpGroupFilter(grp)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        hpGroupFilter === grp
                          ? 'bg-slate-950 text-white'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={hpSearch}
                    onChange={(e) => setHpSearch(e.target.value)}
                    placeholder="Filter by name or industry..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredHomepages.map((hp) => {
                  const isDefault = themeForm.activeHomepage === hp.id;
                  const activeSectionsCount = Object.values(hp.sections || {}).filter(Boolean).length;
                  return (
                    <div
                      key={hp.id}
                      className={`bg-white rounded-xl p-5 flex flex-col justify-between space-y-4 border transition-opacity ${
                        isDefault
                          ? 'border-blue-600 ring-1 ring-blue-600'
                          : hp.enabled
                          ? 'border-slate-200'
                          : 'border-slate-200 bg-slate-50 opacity-75'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono-tabular font-semibold text-slate-500">
                            {hp.number} · {hp.industry}
                          </span>
                          <span
                            className={`font-semibold ${
                              isDefault
                                ? 'text-blue-700'
                                : hp.enabled
                                ? 'text-emerald-700'
                                : 'text-slate-400'
                            }`}
                          >
                            {isDefault ? 'Site Default' : hp.enabled ? 'Activated' : 'Disabled'}
                          </span>
                        </div>

                        <div className="flex items-start gap-3">
                          <img
                            src={hp.heroImage}
                            alt={hp.name}
                            referrerPolicy="no-referrer"
                            className="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-slate-950 truncate">{hp.name}</h3>
                            <div className="text-[11px] text-slate-500 truncate">
                              {hp.layoutVariant} · {hp.pageMode === 'single' ? 'Single-Page' : 'Multi-Page'} · {activeSectionsCount} sections
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {hp.headline}
                        </p>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleActivateHomepage(hp.id)}
                            disabled={isDefault}
                            className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              isDefault
                                ? 'bg-slate-100 text-slate-500 cursor-default'
                                : 'bg-slate-950 hover:bg-slate-800 text-white'
                            }`}
                          >
                            {isDefault ? 'Default Home' : 'Set Default'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleHomepage(hp.id)}
                            disabled={isDefault}
                            className={`py-1.5 px-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                              isDefault
                                ? 'border-slate-200 text-slate-300 cursor-not-allowed'
                                : hp.enabled
                                ? 'border-slate-300 text-slate-700 hover:bg-slate-50'
                                : 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            {hp.enabled ? 'Disable' : 'Activate'}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingHomepage({ ...hp, sections: { ...hp.sections } })}
                            className="flex-1 py-1.5 px-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>Customize</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onExitAdmin(hp.id)}
                            className="py-1.5 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>Preview</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. INNER PAGES & VARIANTS MANAGER */}
          {activeTab === 'innerpages' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Platform Pages & Multi-Page Variants ({innerPages.length} Layouts · {enabledInnerCount} Active)
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Activate or deactivate entire page routes (20 Categories) or individual page layouts. Disabled pages automatically hide from the Top Bar and Footer.
                </p>
              </div>

              {/* Route Category On/Off Switchboard */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-950">
                    Top Bar & Route Category Controls (Click label to filter · Toggle Active/Off per page group)
                  </div>
                  <button
                    type="button"
                    onClick={() => setInnerCatFilter('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      innerCatFilter === 'all'
                        ? 'bg-slate-950 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Show All ({innerPages.length})
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {innerCategories
                    .filter((cat): cat is { id: InnerPageCategory; label: string } => cat.id !== 'all')
                    .map((cat) => {
                      const catPages = innerPages.filter((p) => p.category === cat.id);
                      const activeCount = catPages.filter((p) => p.enabled).length;
                      const isCatActive = activeCount > 0;
                      const isSelectedFilter = innerCatFilter === cat.id;
                      return (
                        <div
                          key={cat.id}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border transition-colors ${
                            isSelectedFilter
                              ? 'border-slate-950 bg-slate-50'
                              : isCatActive
                              ? 'border-slate-200 bg-white'
                              : 'border-slate-200 bg-slate-50 opacity-75'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setInnerCatFilter(cat.id)}
                            className="min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <div className="text-xs font-semibold text-slate-950 truncate">{cat.label}</div>
                            <div className="text-[11px] font-mono-tabular text-slate-500">
                              {activeCount}/{catPages.length} Active
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleInnerCategory(cat.id, !isCatActive)}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold border cursor-pointer shrink-0 transition-colors ${
                              isCatActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {isCatActive ? 'Active' : 'Disabled'}
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredInnerPages.map((pg) => (
                  <div
                    key={pg.id}
                    className={`bg-white rounded-xl p-5 flex flex-col justify-between space-y-4 border ${
                      pg.isDefault && pg.enabled
                        ? 'border-blue-600 ring-1 ring-blue-600'
                        : pg.enabled
                        ? 'border-slate-200'
                        : 'border-slate-200 bg-slate-50 opacity-75'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-tabular font-semibold text-slate-500">
                          {pg.route} · Variant {pg.variantNumber}
                        </span>
                        <span
                          className={`font-semibold ${
                            pg.isDefault && pg.enabled
                              ? 'text-blue-700'
                              : pg.enabled
                              ? 'text-emerald-700'
                              : 'text-slate-400'
                          }`}
                        >
                          {pg.isDefault && pg.enabled ? 'Route Default' : pg.enabled ? 'Active' : 'Disabled'}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-950">{pg.name}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{pg.description}</p>
                      <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 truncate">
                        Hero: <span className="text-slate-800 font-medium">{pg.headline}</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSetDefaultInnerPage(pg.id)}
                          disabled={pg.isDefault && pg.enabled}
                          className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            pg.isDefault && pg.enabled
                              ? 'bg-slate-100 text-slate-500 cursor-default'
                              : 'bg-slate-950 hover:bg-slate-800 text-white'
                          }`}
                        >
                          {pg.isDefault && pg.enabled ? 'Default Layout' : 'Set Route Default'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleInnerPage(pg.id)}
                          className={`py-1.5 px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                            pg.enabled
                              ? 'border-slate-300 text-slate-700 hover:bg-slate-50'
                              : 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {pg.enabled ? 'Disable' : 'Activate'}
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingInnerPage({ ...pg })}
                          className="flex-1 py-1.5 px-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3.5 h-3.5" />
                          <span>Recustomize</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onExitAdmin(undefined, `${pg.route}?variant=${pg.id}`)}
                          className="py-1.5 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Preview</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3B. BUSINESS CATEGORIES & CAPABILITY OPTIONS MANAGER */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Business Categories & Practice Tracks ({businessCategories.length} Tracks)
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Add, edit, or toggle interactive industry categories and focus capability options shown across homepages and Services/About pages.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleCreateCategory}
                  className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-3.5 h-fit"
                >
                  <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
                    <Plus className="w-4 h-4 text-blue-600" />
                    <span>Add Business Category</span>
                  </h3>
                  <input
                    type="text"
                    required
                    placeholder="Category Name (e.g. Venture & SaaS Ops)"
                    value={newCategoryForm.name}
                    onChange={(e) => setNewCategoryForm({ ...newCategoryForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={newCategoryForm.sectorGroup}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, sectorGroup: e.target.value as any })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="Finance & Legal">Finance & Legal</option>
                      <option value="Tech & AI">Tech & AI</option>
                      <option value="Agency & Creative">Agency & Creative</option>
                      <option value="Enterprise & Ops">Enterprise & Ops</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Timeline (e.g. 6 Weeks)"
                      value={newCategoryForm.timeline}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, timeline: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Short Tagline"
                    value={newCategoryForm.tagline}
                    onChange={(e) => setNewCategoryForm({ ...newCategoryForm, tagline: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="Category description & business impact..."
                    value={newCategoryForm.description}
                    onChange={(e) => setNewCategoryForm({ ...newCategoryForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Outcome Metric (+45%)"
                      value={newCategoryForm.outcomeMetric}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, outcomeMetric: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular"
                    />
                    <input
                      type="text"
                      placeholder="Metric Label"
                      value={newCategoryForm.outcomeLabel}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, outcomeLabel: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Selectable Options (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={newCategoryForm.optionsText}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, optionsText: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={newCategoryForm.targetRoute}
                      onChange={(e) => setNewCategoryForm({ ...newCategoryForm, targetRoute: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="/services">/services</option>
                      <option value="/projects">/projects</option>
                      <option value="/pricing">/pricing</option>
                      <option value="/about">/about</option>
                    </select>
                    <button type="submit" className="py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
                      Add Category
                    </button>
                  </div>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  {businessCategories.map((cat) => (
                    <div
                      key={cat.id}
                      className={`bg-white border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        cat.enabled ? 'border-slate-200' : 'border-slate-200 opacity-70 bg-slate-50'
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="font-semibold text-blue-700">{cat.sectorGroup}</span>
                          <span className="text-slate-400">·</span>
                          <span className="font-mono-tabular text-slate-600">{cat.timeline}</span>
                          <span className="text-slate-400">·</span>
                          <span className="font-mono-tabular font-bold text-slate-900">{cat.outcomeMetric}</span>
                          <span className="text-slate-500">({cat.outcomeLabel})</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-950">{cat.name}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2">{cat.tagline}</p>
                        <div className="text-[11px] text-slate-500">
                          Options ({cat.options.length}): {cat.options.join(' · ')}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleCategory(cat.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          {cat.enabled ? 'Disable' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory({ ...cat, options: [...cat.options] })}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => adminDelete(`/api/admin/business-categories/${cat.id}`, 'Category deleted.')}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label="Delete category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. THEME & NAVIGATION MODE */}
          {activeTab === 'appearance' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-950">Theme Options, Navigation Mode & Design Tokens</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Configure global Multi-Page vs Single-Page architecture, accent colors, typography pairings, and footer style.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Site Architecture Mode</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setThemeForm({ ...themeForm, navigationMode: 'multi' })}
                      className={`p-4 rounded-xl border text-left cursor-pointer ${
                        themeForm.navigationMode === 'multi'
                          ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-950">Multi-Page Website Architecture</div>
                      <div className="text-[11px] text-slate-600 mt-1">
                        Dedicated SEO routes (/about, /services, /pricing, /projects, /contact) with selectable page variants.
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setThemeForm({ ...themeForm, navigationMode: 'single' })}
                      className={`p-4 rounded-xl border text-left cursor-pointer ${
                        themeForm.navigationMode === 'single'
                          ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-950">Single-Page Scrolling Mode</div>
                      <div className="text-[11px] text-slate-600 mt-1">
                        Navbar links smooth-scroll directly to homepage sections without leaving the landing route.
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">Primary Brand Color</label>
                  <div className="flex flex-wrap items-center gap-3">
                    {['#0055FF', '#0F766E', '#4338CA', '#1D4ED8', '#B45309', '#0284C7', '#059669', '#BE123C'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setThemeForm({ ...themeForm, primaryColor: hex })}
                        className={`w-9 h-9 rounded-lg border cursor-pointer flex items-center justify-center ${
                          themeForm.primaryColor.toLowerCase() === hex.toLowerCase()
                            ? 'ring-2 ring-offset-2 ring-slate-900 border-white'
                            : 'border-slate-200'
                        }`}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      >
                        {themeForm.primaryColor.toLowerCase() === hex.toLowerCase() && (
                          <Check className="w-4 h-4 text-white" />
                        )}
                      </button>
                    ))}
                    <input
                      type="text"
                      value={themeForm.primaryColor}
                      onChange={(e) => setThemeForm({ ...themeForm, primaryColor: e.target.value })}
                      className="w-28 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Typography Pairing</label>
                    <select
                      value={themeForm.fontPair}
                      onChange={(e) => setThemeForm({ ...themeForm, fontPair: e.target.value as any })}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="urbanist-jakarta">Urbanist + Plus Jakarta Sans (Corporate Tech)</option>
                      <option value="outfit-dmsans">Outfit + DM Sans (Modern Agency)</option>
                      <option value="playfair-jakarta">Playfair Display + Plus Jakarta Sans (Editorial Advisory)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Surface</label>
                    <select
                      value={themeForm.footerStyle}
                      onChange={(e) => setThemeForm({ ...themeForm, footerStyle: e.target.value as any })}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="dark">Dark Obsidian Footer</option>
                      <option value="light">Clean White Editorial Footer</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 space-y-2.5 border-t border-slate-100">
                  <div className="text-xs font-semibold text-slate-700">Global Module & Header Toggles</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                      { key: 'showAnnouncements', label: 'Top Announcement Strip' },
                      { key: 'showDemoSwitcher', label: 'Top Bar Demos Switcher' },
                      { key: 'stickyHeader', label: 'Sticky Navigation Header' },
                      { key: 'showFacilities', label: 'Interactive Facilities Suite' },
                      { key: 'showPricing', label: 'Retainer Pricing Section' },
                      { key: 'showCareers', label: 'Careers Board Section' },
                      { key: 'showNewsletter', label: 'Footer Newsletter Form' },
                      { key: 'cookieBannerEnabled', label: 'Privacy Cookie Banner' }
                    ].map((toggle) => (
                      <label key={toggle.key} className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean((themeForm as any)[toggle.key])}
                          onChange={(e) => setThemeForm({ ...themeForm, [toggle.key]: e.target.checked })}
                        />
                        <span className="font-medium text-slate-800">{toggle.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {themeForm.cookieBannerEnabled && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Cookie Notice Copy</label>
                    <input
                      type="text"
                      value={themeForm.cookieBannerText || ''}
                      onChange={(e) => setThemeForm({ ...themeForm, cookieBannerText: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 cursor-pointer">
                    <div>
                      <div className="text-xs font-bold text-slate-950">Maintenance Mode Gate</div>
                      <div className="text-[11px] text-slate-600">
                        Pause public traffic with a branded notice while keeping /admin accessible.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(themeForm.maintenanceMode)}
                      onChange={(e) => setThemeForm({ ...themeForm, maintenanceMode: e.target.checked })}
                    />
                  </label>

                  {themeForm.maintenanceMode && (
                    <div className="grid grid-cols-1 gap-3">
                      <input
                        type="text"
                        placeholder="Maintenance Title"
                        value={themeForm.maintenanceTitle || ''}
                        onChange={(e) => setThemeForm({ ...themeForm, maintenanceTitle: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                      <textarea
                        rows={2}
                        placeholder="Maintenance Message"
                        value={themeForm.maintenanceMessage || ''}
                        onChange={(e) => setThemeForm({ ...themeForm, maintenanceMessage: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => saveThemeOptions(themeForm)}
                className="px-5 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Appearance Settings</span>
              </button>
            </div>
          )}

          {/* 5. ANNOUNCEMENTS */}
          {activeTab === 'announcements' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (editingAnnouncementId) {
                    adminPut(`/api/admin/announcements/${editingAnnouncementId}`, newAnnouncement, 'Announcement updated.', () => {
                      setEditingAnnouncementId(null);
                      setNewAnnouncement({ title: '', content: '', bgColor: '#0F172A', textColor: '#F8FAFC' });
                    });
                  } else {
                    adminPost('/api/admin/announcements', newAnnouncement, 'Announcement published.', () =>
                      setNewAnnouncement({ title: '', content: '', bgColor: '#0F172A', textColor: '#F8FAFC' })
                    );
                  }
                }}
                className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-950">
                    {editingAnnouncementId ? 'Edit Announcement' : 'Create Top Bar Announcement'}
                  </h3>
                  {editingAnnouncementId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingAnnouncementId(null);
                        setNewAnnouncement({ title: '', content: '', bgColor: '#0F172A', textColor: '#F8FAFC' });
                      }}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="Label (e.g. Q1 Audit)"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Announcement message..."
                  value={newAnnouncement.content}
                  onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Background Hex</label>
                    <input
                      type="text"
                      value={newAnnouncement.bgColor}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, bgColor: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Text Hex</label>
                    <input
                      type="text"
                      value={newAnnouncement.textColor}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, textColor: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-tabular"
                    />
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
                  {editingAnnouncementId ? 'Update Announcement' : 'Publish Announcement'}
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 h-fit">
                <div className="px-6 py-4 font-bold text-sm text-slate-950">Active Announcements ({announcements.length})</div>
                {announcements.map((a) => (
                  <div key={a.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-900">
                        {a.title} · <span className={a.active ? 'text-emerald-700' : 'text-slate-400'}>{a.active ? 'Active' : 'Paused'}</span>
                      </div>
                      <p className="text-xs text-slate-600">{a.content}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAnnouncementId(a.id);
                          setNewAnnouncement({ title: a.title, content: a.content, bgColor: a.bgColor, textColor: a.textColor });
                        }}
                        className="p-1.5 rounded text-slate-400 hover:text-blue-700 cursor-pointer"
                        aria-label="Edit announcement"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/announcements/${a.id}/toggle`, { method: 'PATCH', headers: { 'x-admin-token': token } });
                          await fetchAllAdminData(token);
                          onSiteDataChanged();
                        }}
                        className="px-2.5 py-1 rounded border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
                      >
                        {a.active ? 'Pause' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => adminDelete(`/api/admin/announcements/${a.id}`, 'Announcement removed.')}
                        className="p-1.5 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                        aria-label="Delete announcement"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. SERVICES & PROJECTS (ADD, EDIT, DELETE) */}
          {activeTab === 'portfolio' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (editingServiceId) {
                      adminPut(`/api/admin/services/${editingServiceId}`, newService, 'Service updated.', () => {
                        setEditingServiceId(null);
                        setNewService({ name: '', category: 'Digital Innovation', tag: 'New', description: '' });
                      });
                    } else {
                      adminPost('/api/admin/services', newService, 'Service added to catalog.', () =>
                        setNewService({ name: '', category: 'Digital Innovation', tag: 'New', description: '' })
                      );
                    }
                  }}
                  className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-3 h-fit"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-blue-600" />
                      <span>{editingServiceId ? 'Edit Service Practice' : 'Add Service Practice'}</span>
                    </h3>
                    {editingServiceId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(null);
                          setNewService({ name: '', category: 'Digital Innovation', tag: 'New', description: '' });
                        }}
                        className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Service Name"
                    value={newService.name}
                    onChange={(e) => setNewService({ ...newService, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Category"
                      value={newService.category}
                      onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Tag"
                      value={newService.tag}
                      onChange={(e) => setNewService({ ...newService, tag: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    placeholder="Outcome description..."
                    value={newService.description}
                    onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <button type="submit" className="w-full py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
                    {editingServiceId ? 'Update Service' : 'Save Service'}
                  </button>
                </form>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 h-fit">
                  <div className="px-6 py-4 font-bold text-sm text-slate-950">Published Services ({services.length})</div>
                  {services.map((s) => (
                    <div key={s.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={s.image} alt={s.name} referrerPolicy="no-referrer" className="w-12 h-10 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{s.name}</div>
                          <div className="text-[11px] text-slate-500">{s.category} · {s.tag}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingServiceId(s.id);
                            setNewService({ name: s.name, category: s.category, tag: s.tag, description: s.description });
                          }}
                          className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                          aria-label="Edit service"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => adminDelete(`/api/admin/services/${s.id}`, 'Service deleted.')}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (editingProjectId) {
                      adminPut(`/api/admin/projects/${editingProjectId}`, newProject, 'Case study updated.', () => {
                        setEditingProjectId(null);
                        setNewProject({ title: '', category: 'AI & Automation', client: '', location: '', description: '', statLabel: 'ROI Lift', statValue: '+45%' });
                      });
                    } else {
                      adminPost('/api/admin/projects', newProject, 'Case study added.', () =>
                        setNewProject({ title: '', category: 'AI & Automation', client: '', location: '', description: '', statLabel: 'ROI Lift', statValue: '+45%' })
                      );
                    }
                  }}
                  className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-3 h-fit"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-950 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-blue-600" />
                      <span>{editingProjectId ? 'Edit Case Study' : 'Add Case Study'}</span>
                    </h3>
                    {editingProjectId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProjectId(null);
                          setNewProject({ title: '', category: 'AI & Automation', client: '', location: '', description: '', statLabel: 'ROI Lift', statValue: '+45%' });
                        }}
                        className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Case Study Title"
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Client Name"
                      value={newProject.client}
                      onChange={(e) => setNewProject({ ...newProject, client: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Metric (e.g. +45%)"
                      value={newProject.statValue}
                      onChange={(e) => setNewProject({ ...newProject, statValue: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    placeholder="Quantified results..."
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                  <button type="submit" className="w-full py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">
                    {editingProjectId ? 'Update Case Study' : 'Save Case Study'}
                  </button>
                </form>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 h-fit">
                  <div className="px-6 py-4 font-bold text-sm text-slate-950">Published Case Studies ({projects.length})</div>
                  {projects.map((p) => (
                    <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={p.image} alt={p.title} referrerPolicy="no-referrer" className="w-12 h-10 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{p.title}</div>
                          <div className="text-[11px] text-slate-500">{p.category} · {p.client}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProjectId(p.id);
                            setNewProject({
                              title: p.title,
                              category: p.category,
                              client: p.client,
                              location: p.location,
                              description: p.description,
                              statLabel: p.stats?.label || 'Impact',
                              statValue: p.stats?.value || '+45%'
                            });
                          }}
                          className="p-1.5 text-slate-400 hover:text-blue-700 cursor-pointer"
                          aria-label="Edit case study"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => adminDelete(`/api/admin/projects/${p.id}`, 'Case study deleted.')}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 7. CMS CONTENT (PRICING, TEAM, TESTIMONIALS, BLOG, FAQS, CAREERS) */}
          {activeTab === 'content' && (
            <CmsContentPanel
              pricing={pricing}
              team={team}
              testimonials={testimonials}
              blogPosts={blogPosts}
              faqs={faqs}
              careers={careers}
              mediaAssets={mediaAssets}
              currencySymbol={currSym}
              activeSubTab={contentSubTab}
              onChangeSubTab={setContentSubTab}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* MEDIA ASSET LIBRARY */}
          {activeTab === 'media' && (
            <MediaLibraryPanel
              mediaAssets={mediaAssets}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* CRM & SALES PIPELINE */}
          {activeTab === 'crm' && (
            <CrmPipelinePanel
              deals={deals}
              currencySymbol={currSym}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* HRM & PAYROLL */}
          {activeTab === 'hrm' && (
            <HrmPayrollPanel
              employees={employees}
              leaveRequests={leaveRequests}
              payrollRuns={payrollRuns}
              attendance={attendance}
              currencySymbol={currSym}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* ACCOUNTING, GENERAL LEDGER & INVOICES */}
          {activeTab === 'finance' && (
            <AccountingFinancePanel
              ledgerTransactions={ledgerTransactions}
              invoices={invoices}
              brandName={settingsForm.brandName}
              brandAddress={settingsForm.address}
              brandEmail={settingsForm.email}
              currencySymbol={currSym}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* INVENTORY & STOCK CONTROL */}
          {activeTab === 'inventory' && (
            <InventoryManagementPanel
              inventoryItems={inventoryItems}
              currencySymbol={currSym}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* POS TERMINAL & SALES ORDERS */}
          {activeTab === 'pos' && (
            <PosSalesPanel
              inventoryItems={inventoryItems}
              salesOrders={salesOrders}
              brandName={settingsForm.brandName}
              currencySymbol={currSym}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* PURCHASES & VENDOR ORDERS */}
          {activeTab === 'purchases' && (
            <PurchasesManagementPanel
              purchaseOrders={purchaseOrders}
              inventoryItems={inventoryItems}
              vendors={vendors}
              currencySymbol={currSym}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* CLIENT ENGAGEMENTS, PROJECTS & DAILY BUSINESS OPERATIONS */}
          {activeTab === 'operations' && (
            <div className="space-y-8">
              <DailyOpsChecklistPanel
                dailyChecklists={dailyChecklists}
                token={token}
                onRefresh={() => fetchAllAdminData(token)}
                onNotice={showNotice}
              />
              <OperationsPanel
                engagements={engagements}
                tasks={tasks}
                currencySymbol={currSym}
                token={token}
                onRefresh={() => fetchAllAdminData(token)}
                onNotice={showNotice}
                onError={showError}
              />
            </div>
          )}

          {/* CUSTOMER SUPPORT & SLA HELPDESK */}
          {activeTab === 'support' && (
            <SupportHelpdeskPanel
              supportTickets={supportTickets}
              token={token}
              onRefresh={() => fetchAllAdminData(token)}
              onNotice={showNotice}
              onError={showError}
            />
          )}

          {/* 8. LEADS & INBOX */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex gap-1 p-1 bg-slate-200/70 rounded-lg">
                  {(['quotes', 'contacts', 'applications', 'bookings', 'subscribers'] as LeadsSubTab[]).map((lt) => (
                    <button
                      key={lt}
                      type="button"
                      onClick={() => setLeadsSubTab(lt)}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                        leadsSubTab === lt ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {lt}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {leadsSubTab === 'quotes' && (
                    <div className="inline-flex gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs">
                      {['all', 'new', 'reviewed', 'contacted'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setQuoteStatusFilter(st)}
                          className={`px-2.5 py-1 rounded capitalize cursor-pointer ${
                            quoteStatusFilter === st ? 'bg-white font-semibold text-slate-950 shadow-xs' : 'text-slate-600'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (leadsSubTab === 'quotes') {
                        exportCsvFile(
                          'workshop-quotes.csv',
                          ['ID', 'Name', 'Email', 'Service', 'Budget', 'Status', 'Created'],
                          quotes.map((q) => [q.id, q.name, q.email, q.service, q.budget, q.status, q.createdAt])
                        );
                      } else if (leadsSubTab === 'contacts') {
                        exportCsvFile(
                          'workshop-contacts.csv',
                          ['ID', 'Name', 'Email', 'Subject', 'Message'],
                          contacts.map((c) => [c.id, c.name, c.email, c.subject, c.message])
                        );
                      } else if (leadsSubTab === 'applications') {
                        exportCsvFile(
                          'workshop-applications.csv',
                          ['ID', 'Name', 'Email', 'Role', 'Department', 'Experience', 'Availability', 'Created'],
                          applications.map((a) => [a.id, a.applicantName, a.applicantEmail, a.roleTitle, a.department, a.experience || '', a.availability || '', a.createdAt])
                        );
                      } else if (leadsSubTab === 'bookings') {
                        exportCsvFile(
                          'consultation-bookings.csv',
                          ['ID', 'Name', 'Email', 'Company', 'Phone', 'Date', 'TimeSlot', 'Channel', 'Service', 'Status', 'Notes'],
                          bookings.map((b) => [b.id, b.name, b.email, b.company || '', b.phone || '', b.preferredDate, b.timeSlot, b.meetingFormat || 'meet', b.serviceInterest, b.status || 'confirmed', b.notes || ''])
                        );
                      } else if (leadsSubTab === 'subscribers') {
                        exportCsvFile(
                          'workshop-subscribers.csv',
                          ['Email'],
                          subscribers.map((email) => [email])
                        );
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {leadsSubTab === 'quotes' && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  {quotes.filter((q) => quoteStatusFilter === 'all' || q.status === quoteStatusFilter).length === 0 ? (
                    <div className="p-10 text-center text-xs text-slate-500">
                      No quote requests match the selected status filter.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {quotes
                        .filter((q) => quoteStatusFilter === 'all' || q.status === quoteStatusFilter)
                        .map((q) => (
                          <div key={q.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70">
                            <div className="space-y-1">
                              <div className="text-xs font-bold text-slate-950">
                                {q.name} · <span className="font-normal text-slate-500">{q.email}</span>
                              </div>
                              <div className="text-xs text-slate-600">
                                {q.service} · <span className="font-mono-tabular">{q.budget}</span>
                              </div>
                              <p className="text-xs text-slate-500">{q.message}</p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={async () => {
                                  await adminPost(
                                    '/api/admin/deals',
                                    {
                                      title: q.service,
                                      company: q.name,
                                      contactName: q.name,
                                      contactEmail: q.email,
                                      value: 15000,
                                      stage: 'qualification',
                                      notes: q.message
                                    },
                                    `Converted ${q.name} quote into CRM Deal.`
                                  );
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                              >
                                Convert to Deal
                              </button>
                              <select
                                value={q.status}
                                onChange={async (e) => {
                                  await fetch(`/api/quotes/${q.id}`, {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json', 'x-admin-token': token },
                                    body: JSON.stringify({ status: e.target.value })
                                  });
                                  await fetchAllAdminData(token);
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                              >
                                <option value="new">New</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="contacted">Contacted</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => adminDelete(`/api/quotes/${q.id}`, 'Quote deleted.')}
                                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                                aria-label="Delete quote"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {leadsSubTab === 'contacts' && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  {contacts.length === 0 ? (
                    <div className="p-10 text-center text-xs text-slate-500">No direct contact messages yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {contacts.map((c) => (
                        <div key={c.id} className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50/70">
                          <div className="space-y-1">
                            <div className="text-xs font-bold text-slate-950">{c.subject}</div>
                            <div className="text-xs text-slate-500">{c.name} · {c.email}</div>
                            <p className="text-xs text-slate-600">{c.message}</p>
                          </div>
                          <button type="button" onClick={() => adminDelete(`/api/contacts/${c.id}`, 'Message deleted.')} className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer" aria-label="Delete contact">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {leadsSubTab === 'applications' && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  {applications.length === 0 ? (
                    <div className="p-10 text-center text-xs text-slate-500">No job applications received yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {applications.map((a) => (
                        <div key={a.id} className="p-5 space-y-1 hover:bg-slate-50/70">
                          <div className="text-xs font-bold text-slate-950">{a.applicantName} · {a.roleTitle}</div>
                          <div className="text-xs text-slate-500">{a.department} · {a.applicantEmail}</div>
                          <p className="text-xs text-slate-600">{a.note}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {leadsSubTab === 'bookings' && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                  <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-slate-950">
                        Client Consultation Bookings ({bookings.length})
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Real-time discovery sessions scheduled via VRDesk & Workshop booking engine.
                      </p>
                    </div>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      No consultation bookings scheduled yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {bookings.map((bk) => (
                        <div key={bk.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-950 text-xs">{bk.name}</span>
                              {bk.company && <span className="text-xs text-slate-500">· {bk.company}</span>}
                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                                bk.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                              }`}>
                                {bk.status || 'Confirmed'}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                              <span>{bk.email}</span>
                              {bk.phone && <span>· {bk.phone}</span>}
                              <span className="capitalize text-blue-600 font-medium">({bk.meetingFormat || 'Google Meet'})</span>
                              <span className="text-slate-400">· Topic: {bk.serviceInterest}</span>
                            </div>
                            {bk.notes && <p className="text-xs text-slate-600 italic">"{bk.notes}"</p>}
                          </div>

                          <div className="flex items-center gap-4 shrink-0 text-xs font-mono-tabular">
                            <div className="text-right">
                              <div className="font-bold text-slate-900">{bk.preferredDate}</div>
                              <div className="text-slate-500 text-[11px]">{bk.timeSlot}</div>
                            </div>
                            {bk.status !== 'cancelled' && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Cancel consultation booking for ${bk.name}?`)) {
                                    adminDelete(`/api/admin/bookings/${bk.id}`, 'Booking cancelled successfully.');
                                  }
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {leadsSubTab === 'subscribers' && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                  <h3 className="text-sm font-bold text-slate-950">Newsletter Subscribers ({subscribers.length})</h3>
                  {subscribers.length === 0 ? (
                    <div className="py-6 text-xs text-slate-500">No newsletter subscribers registered yet.</div>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {subscribers.map((email) => (
                        <div key={email} className="py-2.5 text-slate-700 font-mono-tabular">{email}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 9. ACL USERS, ROLES, PASSWORD & AUDIT TRAIL */}
          {activeTab === 'acl' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {isSuperAdmin && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      adminPost('/api/admin/users', newUser, 'Admin user created.', () =>
                        setNewUser({ first_name: '', last_name: '', username: '', email: '', role: 'Advisory Editor', super_user: false })
                      );
                    }}
                    className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-3 h-fit"
                  >
                    <h3 className="text-sm font-bold text-slate-950">Create Staff Account</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" required placeholder="First Name" value={newUser.first_name} onChange={(e) => setNewUser({ ...newUser, first_name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 text-xs" />
                      <input type="text" placeholder="Last Name" value={newUser.last_name} onChange={(e) => setNewUser({ ...newUser, last_name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300 text-xs" />
                    </div>
                    <input type="text" required placeholder="Username" value={newUser.username} onChange={(e) => setNewUser({ ...newUser, username: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
                    <input type="email" required placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs" />
                    <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                      {roles.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
                    </select>
                    <button type="submit" className="w-full py-2.5 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer">Create User</button>
                  </form>
                )}

                <div className={isSuperAdmin ? 'lg:col-span-8 space-y-6' : 'lg:col-span-12 space-y-6'}>
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 font-bold text-sm text-slate-950">
                      ACL Administrators ({users.length})
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="px-5 py-3 font-semibold">Administrator</th>
                            <th className="px-5 py-3 font-semibold">Role</th>
                            <th className="px-5 py-3 font-semibold">Status</th>
                            <th className="px-5 py-3 font-semibold text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {users.map((u) => (
                            <tr key={u.id} className="hover:bg-slate-50/70">
                              <td className="px-5 py-3">
                                <div className="font-bold text-slate-950">
                                  {u.first_name} {u.last_name} · <span className="font-normal text-slate-500">@{u.username}</span>
                                </div>
                                <div className="text-[11px] text-slate-500">{u.email}</div>
                              </td>
                              <td className="px-5 py-3 text-slate-700 font-medium">{u.role}</td>
                              <td className="px-5 py-3 capitalize font-semibold">
                                <span className={u.status === 'activated' ? 'text-emerald-700' : 'text-slate-500'}>
                                  {u.status}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-right">
                                {isSuperAdmin && u.username !== 'admin' ? (
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await fetch(`/api/admin/users/${u.id}/toggle`, { method: 'PATCH', headers: { 'x-admin-token': token } });
                                        await fetchAllAdminData(token);
                                      }}
                                      className="px-2.5 py-1 rounded border border-slate-300 text-xs font-medium cursor-pointer hover:bg-slate-100 whitespace-nowrap"
                                    >
                                      {u.status === 'activated' ? 'Deactivate' : 'Activate'}
                                    </button>
                                    <button type="button" onClick={() => adminDelete(`/api/admin/users/${u.id}`, 'User removed.')} className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer" aria-label="Remove user">
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-slate-400">
                                    {u.username === 'admin' ? 'Primary Root' : 'View Only'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {roles.map((r) => (
                      <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                        <div className="text-xs font-bold text-slate-950">{r.name}</div>
                        <p className="text-[11px] text-slate-600">{r.description}</p>
                        <div className="text-[10px] font-mono-tabular text-slate-500 pt-1">
                          {r.permissions.join(' · ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <AuditAndSecurityPanel
                auditLogs={auditLogs}
                token={token}
                isSuperAdmin={isSuperAdmin}
                isDemoViewer={isDemoViewer}
                onRefresh={() => fetchAllAdminData(token)}
                onNotice={showNotice}
                onError={showError}
              />
            </div>
          )}

          {/* 10. GENERAL, LOCALIZATION, SOCIAL, SEO & BACKUP SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-4xl">
              <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <h2 className="text-base font-bold text-slate-950">General Brand, Contact, Localization & SEO Settings</h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Brand Name</label>
                    <input type="text" value={settingsForm.brandName || ''} onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Header CTA Button Label</label>
                    <input type="text" value={settingsForm.primaryCtaLabel || ''} onChange={(e) => setSettingsForm({ ...settingsForm, primaryCtaLabel: e.target.value })} placeholder="Schedule Audit" className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Founded Year</label>
                    <input type="text" value={settingsForm.foundedYear || ''} onChange={(e) => setSettingsForm({ ...settingsForm, foundedYear: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Page Title</label>
                  <input type="text" value={settingsForm.site_title || ''} onChange={(e) => setSettingsForm({ ...settingsForm, site_title: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Meta Description</label>
                  <input type="text" value={settingsForm.seo_description || ''} onChange={(e) => setSettingsForm({ ...settingsForm, seo_description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Site Summary Description</label>
                  <textarea rows={2} value={settingsForm.description || ''} onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Email</label>
                    <input type="email" value={settingsForm.email || ''} onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                    <input type="text" value={settingsForm.phone || ''} onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Business Hours</label>
                    <input type="text" value={settingsForm.hours || ''} onChange={(e) => setSettingsForm({ ...settingsForm, hours: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Office Address</label>
                  <input type="text" value={settingsForm.address || ''} onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Currency Code</label>
                    <select
                      value={settingsForm.currencyCode || 'USD'}
                      onChange={(e) => {
                        const code = e.target.value;
                        const map: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', BDT: '৳', CAD: 'CA$' };
                        setSettingsForm({ ...settingsForm, currencyCode: code, currencySymbol: map[code] || '$' });
                      }}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="BDT">BDT (৳)</option>
                      <option value="CAD">CAD (CA$)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Timezone</label>
                    <select
                      value={settingsForm.timezone || 'America/New_York'}
                      onChange={(e) => setSettingsForm({ ...settingsForm, timezone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="America/New_York">America/New_York (EST)</option>
                      <option value="Europe/London">Europe/London (GMT)</option>
                      <option value="Asia/Dhaka">Asia/Dhaka (BST)</option>
                      <option value="Asia/Singapore">Asia/Singapore (SGT)</option>
                      <option value="UTC">UTC</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Analytics Measurement ID</label>
                    <input type="text" placeholder="G-XXXXXXXXXX" value={settingsForm.googleAnalyticsId || ''} onChange={(e) => setSettingsForm({ ...settingsForm, googleAnalyticsId: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn URL</label>
                    <input type="url" placeholder="https://linkedin.com/..." value={settingsForm.linkedinUrl || ''} onChange={(e) => setSettingsForm({ ...settingsForm, linkedinUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">X / Twitter URL</label>
                    <input type="url" placeholder="https://x.com/..." value={settingsForm.twitterUrl || ''} onChange={(e) => setSettingsForm({ ...settingsForm, twitterUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub URL</label>
                    <input type="url" placeholder="https://github.com/..." value={settingsForm.githubUrl || ''} onChange={(e) => setSettingsForm({ ...settingsForm, githubUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-xs" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.robotsIndex !== false}
                      onChange={(e) => setSettingsForm({ ...settingsForm, robotsIndex: e.target.checked })}
                    />
                    <span className="font-medium text-slate-800">Allow search engine indexing (robots.txt & sitemap.xml)</span>
                  </label>
                  <div className="flex items-center gap-3 text-blue-700 font-semibold">
                    <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:underline">View sitemap.xml</a>
                    <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="hover:underline">View robots.txt</a>
                  </div>
                </div>

                <button type="submit" className="px-5 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
                  <Save className="w-4 h-4" />
                  <span>Save General & SEO Settings</span>
                </button>
              </form>

              {/* Platform JSON Backup & Restore */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-950">Full Platform Backup & Restore</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Export all 20 homepages, inner pages, CRM deals, invoices, and settings as JSON or restore from a snapshot.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-800 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Backup JSON</span>
                  </button>
                  {isSuperAdmin && (
                    <label className="px-4 py-2 rounded-lg bg-slate-950 text-white hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Import Backup</span>
                      <input type="file" accept="application/json,.json" onChange={handleImportBackup} className="hidden" />
                    </label>
                  )}
                </div>
              </div>

              {isSuperAdmin && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-950">Reset Factory Demo Content</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Restore all 20 homepage presets, 23 inner page variants, sample services, and theme options to defaults.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="px-4 py-2 rounded-lg border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Demo Data</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* MODAL: RECUSTOMIZE HOMEPAGE TEMPLATE */}
      {editingHomepage && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveHomepageEdits}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Customize Homepage: {editingHomepage.number}. {editingHomepage.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Recustomize hero copy, accent color, layout architecture, mode, and active page sections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingHomepage(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Template Name</label>
                <input
                  type="text"
                  required
                  value={editingHomepage.name}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Industry</label>
                <input
                  type="text"
                  required
                  value={editingHomepage.industry}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, industry: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Layout Architecture</label>
                <select
                  value={editingHomepage.layoutVariant}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, layoutVariant: e.target.value as HeroLayoutVariant })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="split-video">Split Executive + Video Card</option>
                  <option value="editorial-center">Editorial Center + Metrics Strip</option>
                  <option value="risk-estimator">Split + Inline Estimate Calculator</option>
                  <option value="dual-gallery">Dual Image Grid Showcase</option>
                  <option value="carousel-enterprise">Enterprise Carousel Banner</option>
                  <option value="tech-bento">Dark Bento Engineering Console</option>
                  <option value="saas-workspace">SaaS Interactive Product Workspace</option>
                  <option value="security-shield">Cybersecurity SOC Compliance Shield</option>
                  <option value="finops-ledger">Cloud & FinOps Live Spend Optimizer</option>
                  <option value="legal-dossier">Corporate Legal Dossier & Jurisdiction</option>
                  <option value="tax-timeline">Tax & Accounting Multi-Entity Ledger</option>
                  <option value="equity-portfolio">Venture & Private Equity Portfolio</option>
                  <option value="brand-marquee">Creative Brand & Kinetic Marquee</option>
                  <option value="commerce-showcase">E-Commerce Conversion & CRO Stage</option>
                  <option value="growth-funnel">Performance Growth Funnel Attribution</option>
                  <option value="supply-telemetry">Supply Chain & Corridor Telemetry</option>
                  <option value="proptech-portfolio">Real Estate & PropTech Yield Matrix</option>
                  <option value="talent-matrix">Executive Talent & Hiring Matrix</option>
                  <option value="academy-tracks">EdTech & Corporate Academy Tracks</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Default Page Mode</label>
                <select
                  value={editingHomepage.pageMode}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, pageMode: e.target.value as 'multi' | 'single' })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="multi">Multi-Page Website (Recommended)</option>
                  <option value="single">Single-Page Scrolling Landing</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Animation Motion Preset</label>
                <select
                  value={editingHomepage.animationPreset || 'smooth-lift'}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, animationPreset: e.target.value as AnimationPreset })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="smooth-lift">Smooth Lift</option>
                  <option value="kinetic-float">Kinetic Float</option>
                  <option value="stagger-wave">Stagger Wave</option>
                  <option value="editorial-glide">Editorial Glide</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kicker / Subtitle</label>
                <input
                  type="text"
                  value={editingHomepage.kicker}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, kicker: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Accent Color Hex</label>
                <input
                  type="text"
                  value={editingHomepage.accentColor}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, accentColor: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Headline</label>
              <input
                type="text"
                required
                value={editingHomepage.headline}
                onChange={(e) => setEditingHomepage({ ...editingHomepage, headline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Subheadline</label>
              <textarea
                rows={2}
                required
                value={editingHomepage.subheadline}
                onChange={(e) => setEditingHomepage({ ...editingHomepage, subheadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Page Title</label>
                <input
                  type="text"
                  value={editingHomepage.seoTitle || ''}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, seoTitle: e.target.value })}
                  placeholder={`${editingHomepage.name} | Workshop iT`}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Trust Note / Footer Caption</label>
                <input
                  type="text"
                  value={editingHomepage.trustNote || ''}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, trustNote: e.target.value })}
                  placeholder="Trusted by 150+ enterprise organizations"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Meta Description</label>
              <input
                type="text"
                value={editingHomepage.seoDescription || ''}
                onChange={(e) => setEditingHomepage({ ...editingHomepage, seoDescription: e.target.value })}
                placeholder="Search engine summary for this homepage demo..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Primary CTA Label</label>
                <input
                  type="text"
                  value={editingHomepage.ctaText}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, ctaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Secondary CTA Label</label>
                <input
                  type="text"
                  value={editingHomepage.secondaryCtaText}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, secondaryCtaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Visual</label>
                <select
                  value={editingHomepage.heroImage}
                  onChange={(e) => setEditingHomepage({ ...editingHomepage, heroImage: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {HERO_IMAGE_OPTIONS.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Editable Hero Metrics */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-800">Hero KPI Metrics (Animated Counters)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {editingHomepage.metrics.map((metric, idx) => (
                  <div key={idx} className="grid grid-cols-5 gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50/70">
                    <input
                      type="text"
                      value={metric.value}
                      onChange={(e) => {
                        const next = [...editingHomepage.metrics];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setEditingHomepage({ ...editingHomepage, metrics: next });
                      }}
                      placeholder="Value"
                      className="col-span-2 px-2.5 py-1.5 rounded border border-slate-300 text-xs font-mono-tabular bg-white"
                    />
                    <input
                      type="text"
                      value={metric.label}
                      onChange={(e) => {
                        const next = [...editingHomepage.metrics];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setEditingHomepage({ ...editingHomepage, metrics: next });
                      }}
                      placeholder="Label"
                      className="col-span-3 px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Editable Highlights */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">Interactive Capability Highlights</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingHomepage({
                      ...editingHomepage,
                      highlights: [...(editingHomepage.highlights || []), 'New Capability Option']
                    })
                  }
                  className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  + Add Highlight
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(editingHomepage.highlights || []).map((hl, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={hl}
                      onChange={(e) => {
                        const next = [...editingHomepage.highlights];
                        next[idx] = e.target.value;
                        setEditingHomepage({ ...editingHomepage, highlights: next });
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingHomepage({
                          ...editingHomepage,
                          highlights: editingHomepage.highlights.filter((_, i) => i !== idx)
                        })
                      }
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      aria-label="Remove highlight"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-800">Visible Sections on This Homepage</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {SECTION_LABELS.map((sec) => (
                  <label
                    key={sec.key}
                    className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(editingHomepage.sections[sec.key])}
                      onChange={(e) =>
                        setEditingHomepage({
                          ...editingHomepage,
                          sections: { ...editingHomepage.sections, [sec.key]: e.target.checked }
                        })
                      }
                    />
                    <span className="text-[11px] font-medium text-slate-700 truncate">{sec.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingHomepage(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Template Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CREATE CUSTOM HOMEPAGE TEMPLATE */}
      {creatingHomepage && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateHomepage}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Create New Agency Homepage Preset</h3>
              <button
                type="button"
                onClick={() => setCreatingHomepage(false)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Preset Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Venture Studio"
                  value={newHpForm.name}
                  onChange={(e) => setNewHpForm({ ...newHpForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Industry Label</label>
                <input
                  type="text"
                  required
                  value={newHpForm.industry}
                  onChange={(e) => setNewHpForm({ ...newHpForm, industry: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category Group</label>
                <select
                  value={newHpForm.categoryGroup}
                  onChange={(e) => setNewHpForm({ ...newHpForm, categoryGroup: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="Finance & Legal">Finance & Legal</option>
                  <option value="Tech & AI">Tech & AI</option>
                  <option value="Agency & Creative">Agency & Creative</option>
                  <option value="Enterprise & Ops">Enterprise & Ops</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Layout</label>
                <select
                  value={newHpForm.layoutVariant}
                  onChange={(e) => setNewHpForm({ ...newHpForm, layoutVariant: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="split-video">Split Executive + Video Card</option>
                  <option value="editorial-center">Editorial Center + Metrics Strip</option>
                  <option value="risk-estimator">Split + Inline Estimate Calculator</option>
                  <option value="dual-gallery">Dual Image Grid Showcase</option>
                  <option value="carousel-enterprise">Enterprise Carousel Banner</option>
                  <option value="tech-bento">Dark Bento Engineering Console</option>
                  <option value="saas-workspace">SaaS Interactive Product Workspace</option>
                  <option value="security-shield">Cybersecurity SOC Compliance Shield</option>
                  <option value="finops-ledger">Cloud & FinOps Live Spend Optimizer</option>
                  <option value="legal-dossier">Corporate Legal Dossier & Jurisdiction</option>
                  <option value="tax-timeline">Tax & Accounting Multi-Entity Ledger</option>
                  <option value="equity-portfolio">Venture & Private Equity Portfolio</option>
                  <option value="brand-marquee">Creative Brand & Kinetic Marquee</option>
                  <option value="commerce-showcase">E-Commerce Conversion & CRO Stage</option>
                  <option value="growth-funnel">Performance Growth Funnel Attribution</option>
                  <option value="supply-telemetry">Supply Chain & Corridor Telemetry</option>
                  <option value="proptech-portfolio">Real Estate & PropTech Yield Matrix</option>
                  <option value="talent-matrix">Executive Talent & Hiring Matrix</option>
                  <option value="academy-tracks">EdTech & Corporate Academy Tracks</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Headline</label>
              <input
                type="text"
                required
                placeholder="High-impact agency value proposition..."
                value={newHpForm.headline}
                onChange={(e) => setNewHpForm({ ...newHpForm, headline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Subheadline</label>
              <textarea
                rows={2}
                value={newHpForm.subheadline}
                onChange={(e) => setNewHpForm({ ...newHpForm, subheadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCreatingHomepage(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer"
              >
                Create Homepage Preset
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: RECUSTOMIZE INNER PAGE VARIANT */}
      {editingInnerPage && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveInnerPageEdits}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Recustomize {editingInnerPage.route} · Variant {editingInnerPage.variantNumber}
                </h3>
                <p className="text-xs text-slate-500">Edit animation, accent color, copy, SEO metadata, metrics, and highlights.</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingInnerPage(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Variant Name</label>
                <input
                  type="text"
                  required
                  value={editingInnerPage.name}
                  onChange={(e) => setEditingInnerPage({ ...editingInnerPage, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Animation Style</label>
                <select
                  value={editingInnerPage.animationStyle || 'fade-up'}
                  onChange={(e) => setEditingInnerPage({ ...editingInnerPage, animationStyle: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="fade-up">Fade Up</option>
                  <option value="slide-stagger">Slide Stagger</option>
                  <option value="scale-reveal">Scale Reveal</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Accent Color Override</label>
                <input
                  type="text"
                  placeholder="#0055FF (Optional)"
                  value={editingInnerPage.accentColor || ''}
                  onChange={(e) => setEditingInnerPage({ ...editingInnerPage, accentColor: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Admin Summary Description</label>
              <input
                type="text"
                value={editingInnerPage.description}
                onChange={(e) => setEditingInnerPage({ ...editingInnerPage, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Kicker</label>
                <input
                  type="text"
                  value={editingInnerPage.kicker}
                  onChange={(e) => setEditingInnerPage({ ...editingInnerPage, kicker: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CTA Button Text</label>
                <input
                  type="text"
                  value={editingInnerPage.ctaText}
                  onChange={(e) => setEditingInnerPage({ ...editingInnerPage, ctaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Page Headline</label>
              <input
                type="text"
                required
                value={editingInnerPage.headline}
                onChange={(e) => setEditingInnerPage({ ...editingInnerPage, headline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Page Subheadline</label>
              <textarea
                rows={2}
                required
                value={editingInnerPage.subheadline}
                onChange={(e) => setEditingInnerPage({ ...editingInnerPage, subheadline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Deep Page Body Copy / Overview</label>
              <textarea
                rows={3}
                value={editingInnerPage.bodyContent || ''}
                onChange={(e) => setEditingInnerPage({ ...editingInnerPage, bodyContent: e.target.value })}
                placeholder="Additional narrative rendered in the page overview banner..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Title</label>
                <input
                  type="text"
                  value={editingInnerPage.seoTitle || ''}
                  onChange={(e) => setEditingInnerPage({ ...editingInnerPage, seoTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Meta Description</label>
                <input
                  type="text"
                  value={editingInnerPage.seoDescription || ''}
                  onChange={(e) => setEditingInnerPage({ ...editingInnerPage, seoDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            {/* Editable Inner Page Metrics */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">Banner Metrics</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingInnerPage({
                      ...editingInnerPage,
                      metrics: [...(editingInnerPage.metrics || []), { value: '100%', label: 'SLA Target' }]
                    })
                  }
                  className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  + Add Metric
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(editingInnerPage.metrics || []).map((m, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 p-1.5 rounded-lg border border-slate-200 bg-slate-50">
                    <input
                      type="text"
                      value={m.value}
                      onChange={(e) => {
                        const next = [...(editingInnerPage.metrics || [])];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setEditingInnerPage({ ...editingInnerPage, metrics: next });
                      }}
                      className="w-20 px-2 py-1 rounded border border-slate-300 text-xs font-mono-tabular bg-white"
                    />
                    <input
                      type="text"
                      value={m.label}
                      onChange={(e) => {
                        const next = [...(editingInnerPage.metrics || [])];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setEditingInnerPage({ ...editingInnerPage, metrics: next });
                      }}
                      className="flex-1 px-2 py-1 rounded border border-slate-300 text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingInnerPage({
                          ...editingInnerPage,
                          metrics: (editingInnerPage.metrics || []).filter((_, i) => i !== idx)
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Editable Inner Page Highlights */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">Page Highlights</span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingInnerPage({
                      ...editingInnerPage,
                      highlights: [...(editingInnerPage.highlights || []), 'Dedicated Principal Lead']
                    })
                  }
                  className="text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  + Add Highlight
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(editingInnerPage.highlights || []).map((hl, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={hl}
                      onChange={(e) => {
                        const next = [...(editingInnerPage.highlights || [])];
                        next[idx] = e.target.value;
                        setEditingInnerPage({ ...editingInnerPage, highlights: next });
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingInnerPage({
                          ...editingInnerPage,
                          highlights: (editingInnerPage.highlights || []).filter((_, i) => i !== idx)
                        })
                      }
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingInnerPage(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Variant</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT BUSINESS CATEGORY */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCategoryEdits}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-bold text-slate-950">Edit Business Category: {editingCategory.name}</h3>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sector Group</label>
                <select
                  value={editingCategory.sectorGroup}
                  onChange={(e) => setEditingCategory({ ...editingCategory, sectorGroup: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="Finance & Legal">Finance & Legal</option>
                  <option value="Tech & AI">Tech & AI</option>
                  <option value="Agency & Creative">Agency & Creative</option>
                  <option value="Enterprise & Ops">Enterprise & Ops</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
              <input
                type="text"
                value={editingCategory.tagline}
                onChange={(e) => setEditingCategory({ ...editingCategory, tagline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={editingCategory.description}
                onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Metric Value</label>
                <input
                  type="text"
                  value={editingCategory.outcomeMetric}
                  onChange={(e) => setEditingCategory({ ...editingCategory, outcomeMetric: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Metric Label</label>
                <input
                  type="text"
                  value={editingCategory.outcomeLabel}
                  onChange={(e) => setEditingCategory({ ...editingCategory, outcomeLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Timeline</label>
                <input
                  type="text"
                  value={editingCategory.timeline}
                  onChange={(e) => setEditingCategory({ ...editingCategory, timeline: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Capability Options (one per line)</label>
              <textarea
                rows={4}
                value={editingCategory.options.join('\n')}
                onChange={(e) =>
                  setEditingCategory({
                    ...editingCategory,
                    options: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Category</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
