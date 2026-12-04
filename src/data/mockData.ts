import {
  Service,
  Project,
  PricingPackage,
  TeamMember,
  Testimonial,
  Career,
  FAQ,
  BlogPost,
  ThemeOptions,
  Announcement,
  SiteSettings
} from '../types';
import {
  defaultHomepageTemplates,
  defaultInnerPageTemplates,
  defaultBusinessCategories
} from './pagesSeed';

export {
  defaultHomepageTemplates,
  defaultInnerPageTemplates,
  defaultBusinessCategories
};

import heroConsultingImg from '../assets/images/hero_consulting_1795936471337.jpg';
import aboutWorkshopImg from '../assets/images/about_workshop_1795936471755.jpg';
import serviceAiTechImg from '../assets/images/service_ai_tech_1795936471420.jpg';
import serviceWebCloudImg from '../assets/images/service_web_cloud_1795936472364.jpg';
import serviceSecurityFinanceImg from '../assets/images/service_security_finance_1795936471895.jpg';
import caseStudyEnterpriseImg from '../assets/images/case_study_enterprise_1795936472982.jpg';

import {
  vrdeskServicesCatalog,
  vrdeskPricingPackages,
  vrdeskDemoProjects,
  vrdeskDemoTestimonials,
  vrdeskFaqsData,
  vrdeskBlogPosts
} from './vrdeskData';

export {
  vrdeskServicesCatalog,
  vrdeskPricingPackages,
  vrdeskDemoProjects,
  vrdeskDemoTestimonials,
  vrdeskFaqsData,
  vrdeskBlogPosts
};

export const siteImages = {
  heroConsulting: heroConsultingImg,
  aboutWorkshop: aboutWorkshopImg,
  serviceAiTech: serviceAiTechImg,
  serviceWebCloud: serviceWebCloudImg,
  serviceSecurityFinance: serviceSecurityFinanceImg,
  caseStudyEnterprise: caseStudyEnterpriseImg
};

export const defaultSettings: SiteSettings = {
  site_title: 'VRDesk — Remote Virtual Assistants & Business Support',
  brandName: 'VRDesk',
  tagline: 'Your Remote Team. Your Business Advantage.',
  description:
    'VRDesk helps businesses worldwide save time and simplify daily operations with reliable remote support for administration, customer service, digital marketing, e-commerce, research, and business operations.',
  seo_description:
    'Professional remote virtual assistant services for administrative assistance, customer care, digital marketing, e-commerce, CRM & AI-assisted workflows.',
  phone: '+1 (555) 123-4567',
  email: 'hello@vrdesk.com',
  address: 'Worldwide · Remote Operations',
  hours: 'Mon - Fri: 8:00 AM - 6:00 PM EST',
  foundedYear: '2026',
  primaryCtaLabel: 'Hire a Virtual Assistant',
  currencyCode: 'USD',
  currencySymbol: '$',
  timezone: 'America/New_York',
  linkedinUrl: 'https://linkedin.com',
  twitterUrl: 'https://x.com',
  githubUrl: 'https://github.com',
  googleAnalyticsId: '',
  robotsIndex: true,
  companyProfileType: 'all'
};

export const defaultThemeOptions: ThemeOptions = {
  activeHomepage: 'vrdesk',
  navigationMode: 'multi',
  primaryColor: '#0066FF',
  secondaryColor: '#0B1B36',
  fontPair: 'urbanist-jakarta',
  footerStyle: 'dark',
  showAnnouncements: true,
  showPricing: true,
  showCareers: true,
  showNewsletter: true,
  showFacilities: true,
  showDemoSwitcher: true,
  stickyHeader: true,
  maintenanceMode: false,
  maintenanceTitle: 'Scheduled Platform Maintenance',
  maintenanceMessage: 'We are deploying infrastructure upgrades. Client portals remain accessible shortly.',
  cookieBannerEnabled: false,
  cookieBannerText: 'We use essential session cookies to deliver reliable remote support workflows.'
};

export const defaultAnnouncements: Announcement[] = [
  {
    id: 1,
    title: 'Discovery Call',
    content: 'Need help growing your business? Book a free discovery call.',
    active: true,
    bgColor: '#0B1B36',
    textColor: '#F8FAFC'
  },
  {
    id: 2,
    title: 'Workshop CMS',
    content: 'Switch between VRDesk & 20+ industry templates anytime in the Demos menu or /admin CMS.',
    active: true,
    bgColor: '#EFF6FF',
    textColor: '#1E3A8A'
  }
];

export const companyInfo = {
  ...defaultSettings,
  stats: [
    { label: 'Completed Projects', value: '450+' },
    { label: 'Client Retention Rate', value: '98%' },
    { label: 'Senior Consultants', value: '35+' },
    { label: 'Industry Awards', value: '24' }
  ]
};

export const brandPartners = [
  { name: 'AlphaCorp', code: 'AC' },
  { name: 'FinVenture', code: 'FV' },
  { name: 'SkyLogistics', code: 'SL' },
  { name: 'NovaGroup', code: 'NG' },
  { name: 'Vertex Global', code: 'VG' }
];

export const servicesData: Service[] = [
  {
    id: 1,
    name: 'AI & Automation Engineering',
    category: 'Digital Innovation',
    tag: 'High Demand',
    description: 'Replace repetitive manual operations with audited document extraction pipelines, LLM workflows, and ERP synchronization.',
    features: [
      'Autonomous Agent Workflows',
      'Document & Invoice AI Pipelines',
      'ERP & CRM System Integrations',
      'Predictive Demand Forecasting'
    ],
    image: serviceAiTechImg,
    views: 3338,
    featured: true
  },
  {
    id: 2,
    name: 'Web Engineering & Managed SLA',
    category: 'Technology & Web',
    tag: 'Core Offering',
    description: 'High-throughput web applications, client portals, headless CMS architecture, and 24/7 uptime engineering.',
    features: [
      'Tailored Architecture & Headless CMS',
      'Core Web Vitals Optimization',
      'Enterprise Security Auditing',
      '24/7 SLA Uptime Monitoring'
    ],
    image: serviceWebCloudImg,
    views: 4284,
    featured: true
  },
  {
    id: 3,
    name: 'Cybersecurity & Cloud Resilience',
    category: 'Security & Infrastructure',
    tag: 'Critical',
    description: 'Zero-trust network configuration, vulnerability remediation, SOC2 readiness, and automated disaster recovery.',
    features: [
      'Zero-Trust Network Architecture',
      'Penetration Testing & Audits',
      'SOC2 & ISO 27001 Readiness',
      'Incident Response Playbooks'
    ],
    image: serviceSecurityFinanceImg,
    views: 5951,
    featured: true
  },
  {
    id: 4,
    name: 'Financial Advisory & Modeling',
    category: 'Financial Strategy',
    tag: 'Advisory',
    description: 'Rigorous cash-flow examination, unit-economics restructuring, profitability modeling, and board-ready reporting.',
    features: [
      'Cash Flow & Balance Sheet Review',
      'Cost-Saving & Margin Modeling',
      'M&A Technical Due Diligence',
      'Capital Allocation Strategy'
    ],
    image: aboutWorkshopImg,
    views: 9423,
    featured: true
  },
  {
    id: 5,
    name: 'Tax Strategy & Compliance',
    category: 'Financial Strategy',
    tag: 'Compliance',
    description: 'Proactive tax positioning, multi-jurisdiction regulatory compliance, audit defense, and R&D credit capture.',
    features: [
      'Corporate Tax Planning',
      'Cross-Border Structuring',
      'R&D Tax Incentive Calculations',
      'Regulatory Audit Defense'
    ],
    image: caseStudyEnterpriseImg,
    views: 8120,
    featured: false
  },
  {
    id: 6,
    name: 'Strategic Market Research',
    category: 'Business Growth',
    tag: 'Growth',
    description: 'Primary buyer intelligence, competitor pricing benchmarks, addressable market sizing, and go-to-market roadmaps.',
    features: [
      'Addressable Market Analysis (TAM/SAM)',
      'Buyer Journey & Win-Loss Research',
      'Competitor Positioning Matrices',
      'Pricing Elasticity Testing'
    ],
    image: heroConsultingImg,
    views: 6710,
    featured: false
  }
];

export const projectsData: Project[] = [
  {
    id: 1,
    title: 'Euronext Automated Reporting Pipeline',
    category: 'AI & Automation',
    client: 'Grace Williams · Euronext Global',
    location: 'Paris, France',
    description: 'Automated 75% of manual quarterly reporting workflows using deterministic extraction pipelines, saving 320 hours monthly.',
    image: serviceAiTechImg,
    stats: { label: 'Time Saved', value: '75%' },
    year: '2024'
  },
  {
    id: 2,
    title: 'Turner Capital Executive Portal',
    category: 'Web Engineering',
    client: 'Michael Turner · Turner Capital',
    location: 'New York, USA',
    description: 'Architected a high-speed LP portfolio portal with live allocation metrics, MFA authentication, and automated quarterly notices.',
    image: serviceWebCloudImg,
    stats: { label: 'Uptime SLA', value: '99.99%' },
    year: '2024'
  },
  {
    id: 3,
    title: 'APAC Cloud Infrastructure Consolidation',
    category: 'Cloud & Infrastructure',
    client: 'David Chen · APAC Ventures',
    location: 'Bangkok, Thailand',
    description: 'Migrated 40+ containerized microservices to right-sized cloud clusters with zero downtime, lowering annual compute spend by 42%.',
    image: caseStudyEnterpriseImg,
    stats: { label: 'Cost Cut', value: '42%' },
    year: '2024'
  },
  {
    id: 4,
    title: 'Kyoto Retail Headless Commerce Suite',
    category: 'Web Engineering',
    client: 'Takashi Hamachi · Kyoto Retail',
    location: 'Tokyo, Japan',
    description: 'Delivered a sub-second headless storefront and merchandising analytics hub, increasing checkout conversion by 118% in 6 months.',
    image: heroConsultingImg,
    stats: { label: 'Conversion', value: '+118%' },
    year: '2023'
  },
  {
    id: 5,
    title: 'Vanguard Multi-Entity Risk Governance',
    category: 'Financial Strategy',
    client: 'David Kane · Vanguard Partners',
    location: 'Chicago, USA',
    description: 'Deployed continuous compliance verification and immutable audit trails across 6 regional financial subsidiaries.',
    image: serviceSecurityFinanceImg,
    stats: { label: 'Audit Speed', value: '4x Faster' },
    year: '2023'
  },
  {
    id: 6,
    title: 'Nord Supply Predictive Inventory Engine',
    category: 'AI & Automation',
    client: 'Elena Rostova · Nord Supply',
    location: 'Berlin, Germany',
    description: 'Implemented demand forecasting models across 14 European distribution centers to cut stockouts and warehouse holding costs.',
    image: aboutWorkshopImg,
    stats: { label: 'Forecasting', value: '94.6%' },
    year: '2023'
  }
];

export const pricingPackagesData: PricingPackage[] = [
  {
    id: 1,
    name: 'Advisory Core',
    tagline: 'For early-stage teams establishing financial and cloud discipline',
    monthlyPrice: 1290,
    annualPrice: 990,
    features: [
      'Monthly Financial & Unit-Economics Review',
      'Cloud Cost & Security Posture Audit',
      '4 Hours Senior Consultant Access / Month',
      'Quarterly Executive Roadmap Deck'
    ],
    isPopular: false,
    actionText: 'Select Advisory Core'
  },
  {
    id: 2,
    name: 'Growth Engineering',
    tagline: 'For scaling operations automating workflows and web platforms',
    monthlyPrice: 3490,
    annualPrice: 2790,
    features: [
      'Dedicated Full-Stack & AI Engineering Pod',
      'Custom ERP / CRM & LLM Pipeline Builds',
      '24/7 Managed SLA Monitoring & Security',
      'Bi-Weekly Sprint Reviews & Financial Modeling'
    ],
    isPopular: true,
    actionText: 'Start Growth Retainer'
  },
  {
    id: 3,
    name: 'Enterprise Partner',
    tagline: 'For multi-region organizations requiring dedicated architecture',
    monthlyPrice: 7900,
    annualPrice: 6490,
    features: [
      'Embedded Principal Architect & CFO Advisor',
      'SOC2 / ISO 27001 Compliance Governance',
      'Unlimited Priority Incident Response (<15m)',
      'Multi-Entity Infrastructure & M&A Support'
    ],
    isPopular: false,
    actionText: 'Request Enterprise Plan'
  }
];

export const teamData: TeamMember[] = [
  {
    id: 1,
    name: 'Brooklyn Simmons',
    role: 'Managing Partner & Chief Architect',
    location: 'New York, USA',
    email: 'b.simmons@workshop-it.com',
    phone: '+1 (212) 555-0148',
    photo: '',
    bio: 'Leads enterprise cloud modernization and multi-year advisory engagements for Fortune 500 financial and logistics firms.',
    skills: [
      { name: 'Enterprise Architecture', level: 96 },
      { name: 'Corporate Strategy', level: 94 },
      { name: 'Risk Governance', level: 91 }
    ]
  },
  {
    id: 2,
    name: 'Devon Lane',
    role: 'VP of AI & Automation Engineering',
    location: 'San Francisco, USA',
    email: 'd.lane@workshop-it.com',
    phone: '+1 (415) 555-0182',
    photo: '',
    bio: 'Architects production LLM document pipelines, ERP integrations, and fault-tolerant distributed workflows.',
    skills: [
      { name: 'AI Systems Design', level: 97 },
      { name: 'Distributed Cloud', level: 93 },
      { name: 'Data Engineering', level: 90 }
    ]
  },
  {
    id: 3,
    name: 'Jenny Wilson',
    role: 'Director of Financial Advisory',
    location: 'London, UK',
    email: 'j.wilson@workshop-it.com',
    phone: '+44 20 7946 0192',
    photo: '',
    bio: 'Specializes in capital efficiency, cross-border tax optimization, and technical due diligence for growth equity firms.',
    skills: [
      { name: 'Financial Modeling', level: 95 },
      { name: 'M&A Due Diligence', level: 92 },
      { name: 'Regulatory Compliance', level: 89 }
    ]
  },
  {
    id: 4,
    name: 'Marcus Vance',
    role: 'Head of Cybersecurity & Compliance',
    location: 'Berlin, Germany',
    email: 'm.vance@workshop-it.com',
    phone: '+49 30 901820',
    photo: '',
    bio: 'Directs zero-trust cloud hardening, penetration testing programs, and SOC2 Type II / ISO 27001 readiness audits.',
    skills: [
      { name: 'Zero-Trust Security', level: 96 },
      { name: 'SOC2 / ISO Audits', level: 94 },
      { name: 'Incident Response', level: 92 }
    ]
  }
];

export const testimonialsData: Testimonial[] = [
  {
    id: 1,
    name: 'Grace Williams',
    role: 'VP of Operations',
    company: 'Euronext Global',
    content: 'Before Workshop iT, our regional teams spent 400+ hours every quarter reconciling spreadsheets. Their automated extraction pipeline cut manual effort by 75% within 90 days.',
    rating: 5,
    image: ''
  },
  {
    id: 2,
    name: 'Michael Turner',
    role: 'Managing Director',
    company: 'Turner Capital',
    content: 'They rebuilt our investor reporting portal from scratch with zero downtime during audit season and maintained 99.99% uptime across 18 months.',
    rating: 5,
    image: ''
  },
  {
    id: 3,
    name: 'David Chen',
    role: 'CTO',
    company: 'APAC Ventures',
    content: 'Consolidating 40 legacy services onto right-sized clusters reduced our monthly AWS bill by 42% while doubling deployment speed for our product engineers.',
    rating: 5,
    image: ''
  }
];

export const careersData: Career[] = [
  {
    id: 1,
    title: 'Senior Full-Stack & AI Systems Engineer',
    type: 'Full-Time',
    department: 'Engineering',
    location: 'Remote (US / EU)',
    salary: '$145,000 - $180,000',
    description: 'Design and ship TypeScript web platforms, automated document processing workflows, and resilient API integrations for enterprise clients.',
    requirements: [
      '5+ years with TypeScript, React, and Node.js',
      'Production experience with PostgreSQL / Redis & cloud queues',
      'Strong architectural communication with client engineering leads'
    ],
    image: serviceAiTechImg
  },
  {
    id: 2,
    title: 'Principal Management & Finance Consultant',
    type: 'Full-Time',
    department: 'Advisory',
    location: 'New York / Hybrid',
    salary: '$135,000 - $170,000',
    description: 'Lead financial modeling, unit-economics restructuring, and technology investment roadmaps for mid-market executives.',
    requirements: [
      '6+ years in corporate finance, management consulting, or FP&A',
      'Demonstrated track record advising B2B SaaS or industrial clients',
      'Fluency in executive financial modeling and board reporting'
    ],
    image: aboutWorkshopImg
  },
  {
    id: 3,
    title: 'Cloud Security & Compliance Architect',
    type: 'Full-Time',
    department: 'Security',
    location: 'London / Remote',
    salary: '$140,000 - $165,000',
    description: 'Lead SOC2 Type II readiness engagements, zero-trust Kubernetes hardening, and automated vulnerability remediation.',
    requirements: [
      'AWS/GCP security certifications and Terraform proficiency',
      'Hands-on experience implementing ISO 27001 / SOC2 controls',
      'Background in incident response and threat modeling'
    ],
    image: serviceSecurityFinanceImg
  }
];

export const faqsData: FAQ[] = [
  {
    id: 1,
    category: 'Engagement',
    question: 'How quickly can Workshop iT launch a new advisory or engineering engagement?',
    answer: 'Discovery audits begin within 5 business days of scope alignment. Most engineering or automation retainers deliver the first production milestone within 3 weeks.'
  },
  {
    id: 2,
    category: 'Architecture',
    question: 'Do we retain full intellectual property and source code ownership?',
    answer: 'Yes. Every line of custom application code, infrastructure-as-code module, and financial model delivered under our agreements belongs 100% to your organization.'
  },
  {
    id: 3,
    category: 'Security',
    question: 'How do you handle regulated financial or enterprise customer data?',
    answer: 'All engagements follow strict least-privilege IAM policies, encrypted data transport, NDA governance, and SOC2-aligned deployment workflows inside your own cloud perimeter.'
  },
  {
    id: 4,
    category: 'Platform',
    question: 'Can the Workshop iT multi-demo platform be customized and rebranded?',
    answer: 'Yes. Through the built-in Workshop Admin CMS (/admin), administrators can switch between 6 default homepage layouts, change primary brand colors, swap typography pairings, and edit every service, project, and setting live.'
  }
];

export const blogPostsData: BlogPost[] = [
  {
    id: 1,
    title: 'Cutting Cloud Compute Spend by 40% Without Sacrificing Redundancy',
    category: 'Infrastructure',
    summary: 'How mid-market engineering teams eliminate idle container overhead and renegotiate reserved compute tiers across multi-region clusters.',
    date: 'Nov 14, 2026',
    readTime: '6 min read',
    image: caseStudyEnterpriseImg,
    author: 'Brooklyn Simmons'
  },
  {
    id: 2,
    title: 'Deterministic Guardrails for Enterprise Document Automation',
    category: 'AI Engineering',
    summary: 'Architectural patterns for combining structured schema validation with LLM extraction pipelines in high-stakes financial reporting.',
    date: 'Nov 02, 2026',
    readTime: '5 min read',
    image: serviceAiTechImg,
    author: 'Devon Lane'
  },
  {
    id: 3,
    title: '2027 CFO Guide: Linking Engineering Velocity to Unit Economics',
    category: 'Financial Strategy',
    summary: 'A practical framework for tracking gross margin impact per sprint and eliminating low-ROI infrastructure maintenance.',
    date: 'Oct 21, 2026',
    readTime: '7 min read',
    image: serviceSecurityFinanceImg,
    author: 'Jenny Wilson'
  }
];
