export type HomepageSlug = string;

export type HeroLayoutVariant =
  | 'vrdesk-startup'
  | 'split-video'
  | 'editorial-center'
  | 'risk-estimator'
  | 'dual-gallery'
  | 'carousel-enterprise'
  | 'tech-bento'
  | 'saas-workspace'
  | 'security-shield'
  | 'finops-ledger'
  | 'legal-dossier'
  | 'tax-timeline'
  | 'equity-portfolio'
  | 'brand-marquee'
  | 'commerce-showcase'
  | 'growth-funnel'
  | 'supply-telemetry'
  | 'proptech-portfolio'
  | 'talent-matrix'
  | 'academy-tracks'
  | 'energy-grid'
  | 'clinical-pipeline'
  | 'fintech-terminal'
  | 'hospitality-kitchen'
  | 'avionics-telemetry'
  | 'motion-cinema'
  | 'spatial-blueprint'
  | 'ev-fleet-telematics';

export type AnimationPreset =
  | 'smooth-lift'
  | 'kinetic-float'
  | 'stagger-wave'
  | 'editorial-glide';

export interface HomepageSectionsConfig {
  businessCategories: boolean;
  about: boolean;
  services: boolean;
  projects: boolean;
  pricing: boolean;
  team: boolean;
  testimonials: boolean;
  careers: boolean;
  blog: boolean;
  faq: boolean;
  contact: boolean;
}

export interface HomepageTemplate {
  id: HomepageSlug;
  number: string;
  name: string;
  industry: string;
  categoryGroup: 'Finance & Legal' | 'Tech & AI' | 'Agency & Creative' | 'Enterprise & Ops';
  layoutVariant: HeroLayoutVariant;
  animationPreset: AnimationPreset;
  pageMode: 'multi' | 'single';
  enabled: boolean;
  kicker: string;
  headline: string;
  subheadline: string;
  ctaText: string;
  secondaryCtaText: string;
  trustNote?: string;
  seoTitle?: string;
  seoDescription?: string;
  accentColor: string;
  heroImage: string;
  metrics: { value: string; label: string }[];
  highlights: string[];
  sections: HomepageSectionsConfig;
}

export type InnerPageCategory =
  | 'about'
  | 'services'
  | 'pricing'
  | 'projects'
  | 'contact'
  | 'team'
  | 'careers'
  | 'insights'
  | 'faq'
  | 'solutions'
  | 'process'
  | 'resources'
  | 'security'
  | 'partners'
  | 'testimonials'
  | 'roi'
  | 'integrations'
  | 'workshops'
  | 'support'
  | 'legal';

export interface InnerPageTemplate {
  id: string;
  category: InnerPageCategory;
  route: string;
  variantNumber: string;
  name: string;
  styleKey: string;
  description: string;
  enabled: boolean;
  isDefault: boolean;
  animationStyle: 'fade-up' | 'slide-stagger' | 'scale-reveal';
  accentColor?: string;
  kicker: string;
  headline: string;
  subheadline: string;
  bodyContent?: string;
  ctaText: string;
  seoTitle?: string;
  seoDescription?: string;
  metrics?: { value: string; label: string }[];
  highlights?: string[];
}

export interface BusinessCategoryOption {
  id: string;
  name: string;
  sectorGroup: 'Finance & Legal' | 'Tech & AI' | 'Agency & Creative' | 'Enterprise & Ops';
  tagline: string;
  description: string;
  outcomeMetric: string;
  outcomeLabel: string;
  timeline: string;
  options: string[];
  recommendedDemoId: string;
  targetRoute: string;
  enabled: boolean;
}

export interface ThemeOptions {
  activeHomepage: HomepageSlug;
  navigationMode: 'multi' | 'single';
  primaryColor: string;
  secondaryColor: string;
  fontPair: 'urbanist-jakarta' | 'outfit-dmsans' | 'playfair-jakarta';
  footerStyle: 'dark' | 'light';
  showAnnouncements: boolean;
  showPricing: boolean;
  showCareers: boolean;
  showNewsletter: boolean;
  showFacilities: boolean;
  showDemoSwitcher: boolean;
  stickyHeader: boolean;
  maintenanceMode: boolean;
  maintenanceTitle?: string;
  maintenanceMessage?: string;
  cookieBannerEnabled: boolean;
  cookieBannerText?: string;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  active: boolean;
  bgColor: string;
  textColor: string;
}

export interface SiteSettings {
  site_title: string;
  brandName: string;
  tagline: string;
  description: string;
  seo_description: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  foundedYear: string;
  primaryCtaLabel?: string;
  currencyCode?: string;
  currencySymbol?: string;
  timezone?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
  googleAnalyticsId?: string;
  robotsIndex?: boolean;
  companyProfileType?: 'all' | 'business' | 'startup' | 'agency' | 'enterprise' | 'saas';
}

export interface Service {
  id: number;
  slug?: string;
  category: string;
  name: string;
  title?: string;
  shortDescription?: string;
  description: string;
  features: string[];
  deliverables?: string[];
  benefits?: string[];
  targetAudience?: string[];
  workflow?: string[];
  priceLabel?: string;
  isAiAssisted?: boolean;
  image: string;
  views: number;
  featured: boolean;
  tag: string;
}

export interface Project {
  id: number;
  isDemo?: boolean;
  title: string;
  category: string;
  client: string;
  location: string;
  description: string;
  challenge?: string;
  servicesProvided?: string[];
  workflow?: string;
  deliverables?: string[];
  image: string;
  stats?: { label: string; value: string };
  outcomeMetrics?: string;
  year: string;
}

export interface PricingPackage {
  id: number;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  price?: number;
  includedHours?: string;
  additionalHourRate?: string;
  billingInterval?: string;
  commitmentNote?: string;
  cancellationNote?: string;
  visible?: boolean;
  features: string[];
  isPopular: boolean;
  popular?: boolean;
  actionText: string;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  location: string;
  email: string;
  phone: string;
  photo: string;
  bio: string;
  languages?: string[];
  skills: { name: string; level: number }[];
}

export interface Testimonial {
  id: number;
  isDemo?: boolean;
  name: string;
  company: string;
  role?: string;
  content: string;
  rating: number;
  image: string;
}

export interface Career {
  id: number;
  title: string;
  type: string;
  department: string;
  location: string;
  salary: string;
  description: string;
  requirements: string[];
  image: string;
}

export interface FAQ {
  id: number;
  category: string;
  question: string;
  answer: string;
}

export interface BlogPost {
  id: number;
  title: string;
  category: string;
  summary: string;
  date: string;
  readTime: string;
  image: string;
  author: string;
}

export interface DealActivity {
  id: string;
  type: 'note' | 'call' | 'meeting' | 'email';
  title: string;
  note: string;
  date: string;
  author: string;
}

export interface Deal {
  id: string;
  title: string;
  company: string;
  contactName: string;
  contactEmail: string;
  value: number;
  stage: 'qualification' | 'proposal' | 'negotiation' | 'won' | 'lost';
  probability: number;
  owner: string;
  expectedClose: string;
  notes?: string;
  activities?: DealActivity[];
  createdAt: string;
}

export interface ClientEngagement {
  id: string;
  clientName: string;
  projectTitle: string;
  practiceArea: string;
  leadConsultant: string;
  mrr: number;
  progress: number;
  status: 'discovery' | 'architecture' | 'active-sprint' | 'launched' | 'on-hold';
  nextMilestone: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  serviceDescription: string;
  amount: number;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  issuedAt: string;
}

export interface OpsTask {
  id: string;
  title: string;
  clientOrProject: string;
  assignee: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'todo' | 'in-progress' | 'review' | 'done';
  dueDate: string;
}

export interface MediaAsset {
  id: string;
  label: string;
  url: string;
  category: string;
  addedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  department: string;
  role: string;
  employmentType: 'full-time' | 'contractor' | 'part-time';
  monthlySalary: number;
  status: 'active' | 'on-leave' | 'offboarded';
  hireDate: string;
  performanceRating?: number;
  emergencyContact?: string;
  bankAccount?: string;
  leaveBalance?: { annual: number; sick: number };
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: 'annual' | 'sick' | 'remote' | 'parental';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface PayrollRun {
  id: string;
  period: string;
  employeeCount: number;
  totalAmount: number;
  status: 'draft' | 'processed' | 'paid';
  runDate: string;
}

export interface LedgerTransaction {
  id: string;
  date: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  account: string;
  amount: number;
  reference: string;
  status: 'cleared' | 'pending';
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unitCost: number;
  sellingPrice: number;
  stockQty: number;
  reorderLevel: number;
  warehouse: string;
  updatedAt: string;
}

export interface SalesOrderItem {
  itemId?: string;
  sku?: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  channel: 'pos' | 'b2b' | 'saas';
  paymentMethod: 'card' | 'cash' | 'bank-transfer' | 'invoice';
  items: SalesOrderItem[];
  subtotal: number;
  discountPct: number;
  taxPct: number;
  totalAmount: number;
  status: 'completed' | 'processing' | 'refunded';
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorName: string;
  vendorEmail: string;
  itemId: string;
  itemName: string;
  qty: number;
  unitCost: number;
  totalCost: number;
  expectedDate: string;
  status: 'ordered' | 'received' | 'cancelled';
  createdAt: string;
}

export interface TicketReply {
  id: string;
  author: string;
  role: string;
  message: string;
  timestamp: string;
  isInternal: boolean;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  requesterName: string;
  requesterEmail: string;
  company: string;
  subject: string;
  category: 'Technical' | 'Billing' | 'Onboarding' | 'Enterprise SLA' | 'Feature Request';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in-progress' | 'waiting-client' | 'resolved';
  assignee: string;
  notes: string;
  replies?: TicketReply[];
  createdAt: string;
  updatedAt: string;
}

export interface DailyChecklistItem {
  id: string;
  title: string;
  owner: string;
  shift: 'Morning Open' | 'Midday Ops' | 'Evening Close';
  completed: boolean;
  completedAt?: string;
  notes?: string;
}

export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  category: string;
  paymentTerms: string;
  leadTimeDays: number;
  rating: number;
  status: 'active' | 'inactive';
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  clockIn: string;
  clockOut: string;
  workHours: number;
  status: 'present' | 'remote' | 'late' | 'on-leave';
}

export interface ConsultationBooking {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterest: string;
  preferredDate: string; // YYYY-MM-DD
  timeSlot: string;      // e.g. '10:00'
  timezone: string;
  meetingFormat: 'Google Meet' | 'Zoom Video Call' | 'Phone Discovery Call';
  notes?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  meetingLink?: string;
  assignedStaff?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BookingAvailabilitySettings {
  workingDays: number[]; // 1=Mon ... 5=Fri
  startHour: string;     // '09:00'
  endHour: string;       // '17:00'
  slotDurationMinutes: number;
  bufferMinutes: number;
  timezone: string;
  maxAdvanceDays: number;
  confirmationNote: string;
}
