import {
  Service,
  Project,
  PricingPackage,
  TeamMember,
  Testimonial,
  Career,
  FAQ,
  BlogPost,
  HomepageTemplate
} from '../types';

export const vrdeskHomepageTemplate: HomepageTemplate = {
  id: 'vrdesk',
  number: '00',
  name: 'VRDesk — Virtual Assistant Startup',
  industry: 'Business Services · Remote VA',
  categoryGroup: 'Enterprise & Ops',
  layoutVariant: 'vrdesk-startup',
  animationPreset: 'smooth-lift',
  pageMode: 'multi',
  enabled: true,
  kicker: 'Your Remote Team. Your Business Advantage.',
  headline: 'Get More Done. Grow Your Business with Remote Virtual Assistants.',
  subheadline:
    'VRDesk helps businesses worldwide save time and simplify daily operations with reliable remote support for administration, customer service, digital marketing, e-commerce, research, and business operations.',
  ctaText: 'Hire a Virtual Assistant',
  secondaryCtaText: 'Explore Our Services',
  trustNote: 'Flexible remote support for businesses, wherever you work.',
  seoTitle: 'VRDesk — Remote Virtual Assistants & Business Support',
  seoDescription:
    'VRDesk provides reliable remote virtual assistants for administrative support, customer care, digital marketing, e-commerce operations, CRM management, and AI-assisted workflows worldwide.',
  accentColor: '#0066FF',
  heroImage: '/images/hero_consulting.jpg',
  metrics: [
    { value: 'Flexible', label: 'Support' },
    { value: 'Global', label: 'Talent' },
    { value: 'Secure', label: '& Confidential' },
    { value: 'Dedicated', label: 'Support' }
  ],
  highlights: [
    'Flexible Remote Support',
    'Scalable Service Packages',
    'Organized Workflows & Clear Communication'
  ],
  sections: {
    businessCategories: true,
    about: true,
    services: true,
    projects: true,
    pricing: true,
    team: true,
    testimonials: true,
    careers: true,
    blog: true,
    faq: true,
    contact: true
  }
};

export const vrdeskServicesCatalog: Service[] = [
  {
    id: 101,
    slug: 'administrative-assistance',
    category: 'Category A · Administrative VA',
    name: 'Administrative Assistance',
    tag: 'Core Support',
    priceLabel: 'Included in Starter Desk ($199/mo+)',
    description:
      'Manage your daily tasks with ease—from inbox zero and calendar coordination to spreadsheets, travel planning, and organized digital files.',
    features: [
      'Email inbox organization & triage',
      'Calendar & appointment management',
      'Online meeting coordination & agendas',
      'Document formatting & spreadsheet maintenance',
      'Data entry & digital file organization',
      'Online research, travel itineraries & follow-ups'
    ],
    deliverables: [
      'Daily categorized inbox digest and prioritized response drafts',
      'Confirmed multi-timezone calendar schedule with buffer rules',
      'Formatted agendas, action-item recaps, and follow-up tracker'
    ],
    benefits: [
      'Reclaim daily hours spent on repetitive inbox and scheduling overhead',
      'Standardized SOP documentation and clean cloud folder hygiene',
      'Clear communication in your preferred workspace tools'
    ],
    targetAudience: ['Solo founders & entrepreneurs', 'Small business owners', 'Coaches & consultants'],
    workflow: [
      'Audit inbox labels, calendar preferences, and delegated access scope',
      'Establish daily check-in cadence and escalation criteria',
      'Execute recurring admin queue remotely with transparent hour tracking'
    ],
    image: '/images/hero_consulting.jpg',
    views: 4820,
    featured: true
  },
  {
    id: 102,
    slug: 'customer-support',
    category: 'Category C · Customer Support',
    name: 'Customer Support',
    tag: 'Helpdesk & Chat',
    priceLabel: 'Available on Growth & Business Plans',
    description:
      'Delight your customers with great remote support across email, live chat, helpdesk tickets, order status updates, and CRM follow-ups.',
    features: [
      'Email & live chat customer support (scheduled hours)',
      'Helpdesk ticket triage & macro responses',
      'Order-status & shipment inquiry handling',
      'FAQ & knowledge-base article updates',
      'Customer feedback tagging & CRM follow-ups'
    ],
    deliverables: [
      'Same-day queue responses during configured business operating hours',
      'Structured escalation handoffs for billing or technical exceptions',
      'Weekly ticket volume and top customer question summary'
    ],
    benefits: [
      'Consistent, polite customer communication aligned with your brand tone',
      'Documented escalation rules so urgent cases never slip',
      'Updated self-service help articles to lower repeat questions'
    ],
    targetAudience: ['E-commerce stores', 'SaaS startups', 'Digital course creators'],
    workflow: [
      'Configure agreed support operating hours, tone guide, and ticket escalation path',
      'Connect helpdesk views with least-privilege permissions',
      'Handle incoming tickets and log weekly customer insights'
    ],
    image: '/images/service_web_cloud.jpg',
    views: 3910,
    featured: true
  },
  {
    id: 103,
    slug: 'digital-marketing',
    category: 'Category D · Marketing Support',
    name: 'Digital Marketing',
    tag: 'Social & Campaigns',
    priceLabel: 'Included in Growth Desk ($499/mo+)',
    description:
      'Grow your brand online with consistent social media scheduling, caption writing, newsletter preparation, competitor research, and campaign coordination.',
    features: [
      'Social media scheduling & content calendar management',
      'Caption writing & basic campaign coordination',
      'Comment & message moderation',
      'Newsletter preparation & formatting',
      'Competitor & lead research + marketing report formatting'
    ],
    deliverables: [
      'Approved monthly social content calendar scheduled across channels',
      'Clean newsletter issue formatted and tested before send',
      'Monthly marketing activity summary spreadsheet'
    ],
    benefits: [
      'Maintain steady social and email visibility without founder bottlenecks',
      'Paid advertising management can be scoped separately when needed'
    ],
    targetAudience: ['Marketing agencies', 'Service businesses', 'B2B startups'],
    workflow: [
      'Gather brand voice guidelines, assets, and posting cadence',
      'Draft batch captions and schedule calendar for client approval',
      'Moderate incoming comments and compile engagement metrics'
    ],
    image: '/images/about_workshop.jpg',
    views: 3640,
    featured: true
  },
  {
    id: 104,
    slug: 'content-creative',
    category: 'Category E · Content & Creative',
    name: 'Content & Creative',
    tag: 'Docs & Media',
    priceLabel: 'Flexible Monthly Retainer',
    description:
      'Create compelling content with blog formatting, proofreading, Canva-based graphics, presentation decks, product descriptions, and short-form edits.',
    features: [
      'Blog formatting, proofreading & basic editing',
      'Canva-based social graphics & presentation design',
      'E-commerce product descriptions & repurposing',
      'Basic image cropping, short-form clips & subtitle prep'
    ],
    deliverables: [
      'Publish-ready blog drafts with headings, alt text, and formatted media',
      'Editable Canva templates and clean slide decks',
      'Accurate captions and SRT subtitles from licensed client media'
    ],
    benefits: [
      'Polished visual and written assets using client-authorized media only',
      'Faster turnaround from raw recordings or rough notes to published pieces'
    ],
    targetAudience: ['Coaches & educators', 'Content teams', 'E-commerce brands'],
    workflow: [
      'Share brand fonts, Canva brand kit, and authorized source files',
      'Draft, proofread, and format deliverables for review',
      'Finalize revisions and publish or export assets'
    ],
    image: '/images/service_ai_tech.jpg',
    views: 3180,
    featured: true
  },
  {
    id: 105,
    slug: 'ecommerce-support',
    category: 'Category F · E-commerce Admin',
    name: 'E-commerce Support',
    tag: 'Shopify & Woo',
    priceLabel: 'Included in Growth Desk+',
    description:
      'Manage your online store remotely: product listing creation, catalog updates, online order administration, inventory record updates, and returns coordination.',
    features: [
      'Shopify & WooCommerce product listing creation',
      'Catalog hygiene, pricing & description updates',
      'Online order administration & tracking updates',
      'Returns & refund request coordination',
      'Remote marketplace listing & digital inventory record sync'
    ],
    deliverables: [
      'Accurate SKU listings with variants, tags, and categorized collections',
      'Daily order exception and return-ticket status log',
      'Updated digital stock level spreadsheets synced with supplier updates'
    ],
    benefits: [
      'Keep catalogs accurate across sales channels without manual late nights',
      'Strictly remote digital administration (excludes physical warehousing or packing)'
    ],
    targetAudience: ['Online retailers', 'Shopify merchants', 'Marketplace sellers'],
    workflow: [
      'Grant store staff access scoped strictly to products, orders, and tickets',
      'Follow approved listing templates and refund authorization rules',
      'Deliver daily order admin and weekly catalog hygiene checks'
    ],
    image: '/images/case_study_enterprise.jpg',
    views: 4105,
    featured: true
  },
  {
    id: 106,
    slug: 'crm-sales-support',
    category: 'Category G · CRM & Sales',
    name: 'CRM & Sales Support',
    tag: 'Pipeline & Leads',
    priceLabel: 'Available in Growth & Business',
    description:
      'Turn leads into growth through lawful prospect research, clean CRM data entry, lead qualification, pipeline updates, follow-up scheduling, and proposal formatting.',
    features: [
      'CRM data entry & sales pipeline hygiene',
      'Lawful B2B prospect & account research',
      'Lead qualification using client-approved criteria',
      'Follow-up scheduling & discovery meeting booking',
      'Proposal formatting & weekly sales activity reports'
    ],
    deliverables: [
      'Clean, duplicate-free HubSpot / Pipedrive / Salesforce contact records',
      'Compliant prospect lists sourced strictly from permitted public/opt-in sources',
      'Weekly pipeline movement and booked-call tracker'
    ],
    benefits: [
      'Reps spend time closing instead of updating CRM fields manually',
      'Respects applicable privacy, opt-out, and anti-spam requirements'
    ],
    targetAudience: ['B2B agencies', 'SaaS founders', 'Real estate & consulting practices'],
    workflow: [
      'Define ICP criteria, approved CRM stages, and privacy rules',
      'Verify and enrich permitted business records into CRM',
      'Track follow-up reminders and format sales proposals cleanly'
    ],
    image: '/images/hero_consulting.jpg',
    views: 2890,
    featured: true
  },
  {
    id: 107,
    slug: 'website-cms',
    category: 'Category H · Website & CMS',
    name: 'Website & CMS',
    tag: 'Updates & QA',
    priceLabel: 'Starter & Growth Compatible',
    description:
      'Keep your website up-to-date with CMS content publishing, WordPress administration, page & image updates, broken-link audits, and ongoing QA checks.',
    features: [
      'Website content publishing & blog uploads',
      'Page copy, banner & image updates',
      'WordPress & Workshop CMS content administration',
      'Broken-link & mobile layout quality checks',
      'Basic non-code website updates (dev/security scoped separately)'
    ],
    deliverables: [
      'Cleanly formatted landing pages, posts, and metadata entries',
      'Monthly broken-link and outdated content audit report',
      'Verified staging previews before live publication'
    ],
    benefits: [
      'Publish announcements and blog posts on schedule without waiting on developers',
      'Advanced custom coding or security engineering scoped as separate specialist work'
    ],
    targetAudience: ['Media & blog publishers', 'Agencies', 'Growing SMBs'],
    workflow: [
      'Receive content updates or CMS calendar items',
      'Format pages, optimize alt text, and preview responsive breakpoints',
      'Run broken-link verification and publish'
    ],
    image: '/images/service_web_cloud.jpg',
    views: 2740,
    featured: true
  },
  {
    id: 108,
    slug: 'bookkeeping-admin',
    category: 'Category I · Bookkeeping Admin',
    name: 'Bookkeeping Admin',
    tag: 'Admin Records',
    priceLabel: 'Growth & Business Desk',
    description:
      'Stay organized financially with invoice preparation, receipt organization, expense record entry, AR tracking, and payment reminder preparation.',
    features: [
      'Client invoice preparation & receipt organization',
      'Expense log data entry & spreadsheet maintenance',
      'Accounts receivable tracking & polite reminder drafts',
      'Financial folder organization for your CPA/accountant'
    ],
    deliverables: [
      'Labeled monthly receipt & invoice archive ready for your certified accountant',
      'Updated expense tracker spreadsheet & overdue invoice follow-up queue',
      'Note: Administrative data organization only (not regulated CPA/tax/legal advice)'
    ],
    benefits: [
      'Arrive at tax time or monthly closes with neatly organized records',
      'Clear separation between administrative prep and licensed financial advisory'
    ],
    targetAudience: ['Small businesses', 'Freelancers & studios', 'Consultancies'],
    workflow: [
      'Connect read/prepare billing workspace with restricted bank visibility',
      'Match uploaded receipts and draft recurring client invoices',
      'Prepare clean folders for your external bookkeeper or CPA'
    ],
    image: '/images/service_security_finance.jpg',
    views: 2590,
    featured: true
  },
  {
    id: 109,
    slug: 'research-data',
    category: 'Category J · Research & Data',
    name: 'Research & Data',
    tag: 'Insights & Lists',
    priceLabel: 'Hourly or Retainer Blocks',
    description:
      'Get the insights you need via structured internet research, competitor benchmarking, permitted data collection, survey cleanup, and report formatting.',
    features: [
      'Online market & vendor comparison research',
      'Competitor pricing & feature matrices',
      'Data cleaning, deduplication & spreadsheet prep',
      'Survey response summaries & executive report formatting'
    ],
    deliverables: [
      'Structured Google Sheets / Excel workbooks with cited public sources',
      'Clean visual comparison tables and concise research briefs'
    ],
    benefits: [
      'Make faster decisions backed by clean, verified data tables',
      'Consistent citation of permitted public sources'
    ],
    targetAudience: ['Founders', 'Analysts & consultants', 'Product teams'],
    workflow: [
      'Specify research questions, source criteria, and output template',
      'Gather, normalize, and cross-check figures',
      'Deliver clean spreadsheet and summary brief'
    ],
    image: '/images/about_workshop.jpg',
    views: 2430,
    featured: true
  },
  {
    id: 110,
    slug: 'ai-assisted-va',
    category: 'Category K · AI-Assisted VA',
    name: 'AI-Assisted VA',
    tag: 'Human-Reviewed',
    isAiAssisted: true,
    priceLabel: 'Available Across Plans',
    description:
      'Work smarter with human-reviewed AI drafting, meeting transcription summaries, SOP knowledge-base preparation, and repetitive workflow automation.',
    features: [
      'AI-assisted drafting with full human fact-check & editing',
      'Meeting transcription cleanup & action summaries',
      'Knowledge-base & SOP documentation preparation',
      'No-code repetitive task automation (Zapier/Make)',
      'Strict privacy protection & AI usage disclosure'
    ],
    deliverables: [
      'Human-verified SOP guides, meeting recaps, and prompt playbooks',
      'Tested workflow automations built only with client-approved tools'
    ],
    benefits: [
      'Faster throughput while keeping human judgment, privacy, and brand accuracy intact',
      'Client data is never uploaded to public training tools without explicit authorization'
    ],
    targetAudience: ['Modern remote teams', 'Tech-enabled agencies', 'Fast-moving startups'],
    workflow: [
      'Approve permitted AI tools and data-privacy redaction rules',
      'Generate drafts or transcripts with structured human review',
      'Document repeatable prompts and hand over clean deliverables'
    ],
    image: '/images/service_ai_tech.jpg',
    views: 3420,
    featured: true
  }
];

export const vrdeskPricingPackages: PricingPackage[] = [
  {
    id: 201,
    name: 'Starter Desk',
    tagline: 'Up to 10 support hours / month · Ideal for solo founders',
    monthlyPrice: 199,
    annualPrice: 179,
    includedHours: 'Up to 10 support hours',
    additionalHourRate: '$24/hr extra (pre-approved)',
    billingInterval: 'month',
    commitmentNote: 'Flexible month-to-month demonstration rate · No lock-in',
    cancellationNote: 'Cancel or adjust before next billing cycle',
    visible: true,
    features: [
      'Basic administrative support',
      'Email & calendar help',
      'General online research',
      'Scheduled email & task check-ins'
    ],
    isPopular: false,
    actionText: 'Get Started'
  },
  {
    id: 202,
    name: 'Growth Desk',
    tagline: 'Up to 30 support hours / month · For growing teams',
    monthlyPrice: 499,
    annualPrice: 449,
    includedHours: 'Up to 30 support hours',
    additionalHourRate: '$20/hr extra (pre-approved)',
    billingInterval: 'month',
    commitmentNote: 'Illustrative demonstration plan · Scope agreed upfront',
    cancellationNote: '14-day notice before cycle renewal',
    visible: true,
    features: [
      'Administrative & operations support',
      'Digital marketing & social scheduling',
      'Dedicated matched assistant',
      'Weekly progress & hour-log summary'
    ],
    isPopular: true,
    actionText: 'Get Started'
  },
  {
    id: 203,
    name: 'Business Desk',
    tagline: 'Up to 60 support hours / month · Multi-function support',
    monthlyPrice: 899,
    annualPrice: 799,
    includedHours: 'Up to 60 support hours',
    additionalHourRate: '$18/hr extra (pre-approved)',
    billingInterval: 'month',
    commitmentNote: 'Illustrative demonstration plan · Scope agreed upfront',
    cancellationNote: '14-day notice before cycle renewal',
    visible: true,
    features: [
      'Full remote business support',
      'Priority business-hour queue response',
      'E-commerce, CRM & CMS workflows',
      'Custom documented SOPs'
    ],
    isPopular: false,
    actionText: 'Get Started'
  },
  {
    id: 204,
    name: 'Dedicated Support',
    tagline: 'Custom Quote · Tailored hours & specialized scope',
    monthlyPrice: 0,
    annualPrice: 0,
    includedHours: 'Custom hours & scope',
    additionalHourRate: 'Defined in custom agreement',
    billingInterval: 'custom',
    commitmentNote: 'Scoped after discovery consultation',
    cancellationNote: 'Per signed Service Agreement',
    visible: true,
    features: [
      'Tailored multi-assistant pod',
      'Specialized e-commerce or agency ops',
      'Dedicated operations coordinator',
      'Custom SLA & timezone alignment'
    ],
    isPopular: false,
    actionText: 'Contact Us'
  }
];

export const vrdeskDemoProjects: Project[] = [
  {
    id: 301,
    isDemo: true,
    title: 'E-commerce Catalog Management',
    category: 'Demo Project · E-commerce',
    client: 'Demo Retail Storefront (Fictional Sample)',
    location: 'Remote · North America',
    description:
      'Product listing creation, SKU hygiene, variant pricing updates, and remote order-status support for a multi-collection online shop.',
    challenge:
      'Founder spent evenings manually uploading seasonal SKUs, fixing broken collection tags, and answering routine shipment status inquiries.',
    servicesProvided: ['E-commerce Assistance', 'Content & Creative', 'Customer Support'],
    workflow:
      'Configured Shopify staff permissions, standardized SKU naming templates, and processed daily catalog and order queues on a 30-hour Growth Desk plan.',
    deliverables: [
      '120+ standardized product pages with clean descriptions',
      'Weekly inventory sheet updates synced with vendor notices',
      'Categorized customer support macro library'
    ],
    image: '/images/case_study_enterprise.jpg',
    stats: { label: 'Demo Outcome', value: 'Illustrative Example' },
    year: '2026'
  },
  {
    id: 302,
    isDemo: true,
    title: 'Customer Support Operations',
    category: 'Demo Project · Customer Care',
    client: 'Demo SaaS Workspace (Fictional Sample)',
    location: 'Remote · UK & EU',
    description:
      'Structured email and helpdesk ticket triage, onboarding FAQ updates, and documented escalation routing for a growing software brand.',
    challenge:
      'Support inquiries piled up in a shared inbox without tags, slowing down responses and pulling engineers into routine how-to questions.',
    servicesProvided: ['Customer Support', 'Website & CMS', 'AI-Assisted VA'],
    workflow:
      'Implemented ticket tagging categories, human-reviewed response templates, and weekly escalations during agreed business hours.',
    deliverables: [
      'Organized helpdesk tag taxonomy & escalation SOP',
      '18 updated help-center FAQ articles',
      'Weekly customer feedback digest for product leads'
    ],
    image: '/images/service_web_cloud.jpg',
    stats: { label: 'Demo Outcome', value: 'Illustrative Example' },
    year: '2026'
  },
  {
    id: 303,
    isDemo: true,
    title: 'Social Media Management',
    category: 'Demo Project · Digital Marketing',
    client: 'Demo Consulting Practice (Fictional Sample)',
    location: 'Remote · Global',
    description:
      'Consistent weekly content calendar planning, Canva visual formatting, caption drafting, and scheduled publishing across core brand profiles.',
    challenge:
      'Consulting partners had valuable client insights but lacked consistent time to draft captions, format graphics, and keep channels active.',
    servicesProvided: ['Digital Marketing', 'Content & Creative', 'Research & Data'],
    workflow:
      'Collected weekly voice memos, drafted posts for Friday sign-off, scheduled approved posts, and moderated routine comments.',
    deliverables: [
      'Monthly approved multi-channel content calendar',
      'Reusable Canva brand carousel templates',
      'Monthly newsletter & engagement recap sheet'
    ],
    image: '/images/about_workshop.jpg',
    stats: { label: 'Demo Outcome', value: 'Illustrative Example' },
    year: '2026'
  }
];

export const vrdeskDemoTestimonials: Testimonial[] = [
  {
    id: 401,
    isDemo: true,
    name: 'Sarah Johnson',
    role: 'CEO, TechNova (Demo Profile)',
    company: 'Fictional Demo Client',
    content:
      'VRDesk helped save hours every week with organized inbox management, scheduling, and reliable administrative follow-through.',
    rating: 5,
    image: '/images/hero_consulting.jpg'
  },
  {
    id: 402,
    isDemo: true,
    name: 'Michael Chen',
    role: 'Founder, GrowthLab (Demo Profile)',
    company: 'Fictional Demo Client',
    content:
      'Reliable, responsive, and easy to collaborate with. Having clear SOPs and weekly hour summaries keeps every task predictable.',
    rating: 5,
    image: '/images/about_workshop.jpg'
  },
  {
    id: 403,
    isDemo: true,
    name: 'Emily Rodriguez',
    role: 'Marketing Director (Demo Profile)',
    company: 'Fictional Demo Client',
    content:
      'A helpful remote operations partner. Scheduling content calendars and formatting client reports now runs smoothly every week.',
    rating: 5,
    image: '/images/service_security_finance.jpg'
  }
];

export const vrdeskFaqsData: FAQ[] = [
  {
    id: 501,
    category: 'Getting Started',
    question: 'What is a virtual assistant?',
    answer:
      'A virtual assistant is a skilled remote professional who handles administrative, customer support, marketing, e-commerce, research, or operational tasks online—giving your business flexible support without full-time office overhead.'
  },
  {
    id: 502,
    category: 'Hiring Process',
    question: 'How does hiring work?',
    answer:
      'Share your task list and preferred hours in a brief discovery call or quote request. We define scope, recommend a package, match you with an assistant aligned to your workflow, and finalize permissions before work begins.'
  },
  {
    id: 503,
    category: 'Services',
    question: 'Which services does VRDesk provide?',
    answer:
      'VRDesk covers remote Administrative & Executive Assistance, Customer Support, Digital Marketing, Content & Creative, E-commerce Store Admin, CRM & Sales Support, Website/CMS Updates, Bookkeeping Admin, Research & Data, and human-reviewed AI-Assisted workflows.'
  },
  {
    id: 504,
    category: 'Billing & Tracking',
    question: 'How are support hours tracked?',
    answer:
      'Support hours are logged per task and summarized clearly in weekly reports so you always see how allocated monthly hours are used before requesting any additional pre-approved blocks.'
  },
  {
    id: 505,
    category: 'Plans & Scope',
    question: 'Can I customize my plan?',
    answer:
      'Yes. You can start with Starter, Growth, or Business Desk demonstration tiers, combine task categories remotely, or request a custom Dedicated Support quotation tailored to your workload and timezone.'
  },
  {
    id: 506,
    category: 'Capabilities',
    question: 'Which tasks can be completed remotely?',
    answer:
      'Digital tasks such as email triage, calendar coordination, helpdesk replies, online store listings, CRM cleanup, social scheduling, research, and spreadsheet prep run smoothly remotely. Physical tasks like warehouse packing or in-person errands are excluded.'
  },
  {
    id: 507,
    category: 'Tools',
    question: 'Which tools can assistants use?',
    answer:
      'Assistants adapt to standard cloud workspaces you authorize, including Google Workspace, Microsoft 365, Slack, Asana, Trello, Notion, Shopify, WooCommerce, HubSpot, WordPress, Canva, and Help Scout.'
  },
  {
    id: 508,
    category: 'Security & Privacy',
    question: 'How is confidential information handled?',
    answer:
      'Clients grant scoped, least-privilege role permissions or password managers rather than sharing raw master logins. Confidentiality clauses and role restrictions govern all client records.'
  },
  {
    id: 509,
    category: 'Payments',
    question: 'How are payments and cancellations managed?',
    answer:
      'Billing terms, payment methods, and cancellation notices (typically before your next monthly cycle) are agreed clearly upfront in your Service Agreement before onboarding starts.'
  },
  {
    id: 510,
    category: 'Consultations',
    question: 'What happens when more hours are needed or during consultation?',
    answer:
      'If a busy week requires extra support, we confirm optional additional-hour approval with you first. During a free consultation, we simply review your tasks, tools, and timeline with zero obligation.'
  }
];

export const vrdeskBlogPosts: BlogPost[] = [
  {
    id: 601,
    title: 'How to Delegate Your First 10 Business Tasks',
    category: 'Delegation Playbook',
    summary:
      'A practical checklist for identifying repetitive inbox, scheduling, CRM, and research tasks you can hand off cleanly using simple SOP recordings.',
    date: 'Nov 24, 2026',
    readTime: '5 min read',
    image: '/images/hero_consulting.jpg',
    author: 'VRDesk Editorial (Demo)'
  },
  {
    id: 602,
    title: 'Virtual Assistant vs. In-House Employee',
    category: 'Operations Strategy',
    summary:
      'Compare flexibility, onboarding speed, seasonal scaling, and workspace costs so founders can decide when remote support fits best.',
    date: 'Nov 18, 2026',
    readTime: '6 min read',
    image: '/images/about_workshop.jpg',
    author: 'VRDesk Editorial (Demo)'
  },
  {
    id: 603,
    title: 'How Remote Customer Support Works',
    category: 'Customer Experience',
    summary:
      'Setting clear operating hours, tone-of-voice macros, helpdesk triage tags, and escalation paths so remote agents keep customers informed.',
    date: 'Nov 11, 2026',
    readTime: '5 min read',
    image: '/images/service_web_cloud.jpg',
    author: 'VRDesk Editorial (Demo)'
  },
  {
    id: 604,
    title: 'Building an Efficient Remote Workflow',
    category: 'Remote Systems',
    summary:
      'Use shared task boards, weekly async check-ins, and role-based access permissions to collaborate smoothly across time zones.',
    date: 'Nov 04, 2026',
    readTime: '4 min read',
    image: '/images/service_ai_tech.jpg',
    author: 'VRDesk Editorial (Demo)'
  },
  {
    id: 605,
    title: 'Choosing the Right Virtual Assistant Service Package',
    category: 'Planning & Pricing',
    summary:
      'How to estimate weekly admin hours, prioritize core deliverables first, and scale monthly support tiers responsibly as demand grows.',
    date: 'Oct 28, 2026',
    readTime: '5 min read',
    image: '/images/case_study_enterprise.jpg',
    author: 'VRDesk Editorial (Demo)'
  }
];

export const vrdeskIndustriesCards = [
  {
    id: 'ind-ecom',
    name: 'E-commerce',
    subtitle: 'Online Retail',
    image: '/images/case_study_enterprise.jpg',
    overview: 'Keep Shopify, WooCommerce, and marketplace catalogs accurate while staying responsive to online order inquiries.',
    challenges: ['Frequent SKU & price updates', 'Order-status & return email spikes', 'Digital inventory spreadsheet sync'],
    services: ['E-commerce Support', 'Customer Support', 'Content & Creative'],
    recommendedPlan: 'Growth Desk ($499/mo)'
  },
  {
    id: 'ind-saas',
    name: 'SaaS & Tech',
    subtitle: 'Software Startups',
    image: '/images/service_ai_tech.jpg',
    overview: 'Support founders and product teams with helpdesk triage, knowledge-base maintenance, and CRM data hygiene.',
    challenges: ['Founder inbox overload during launches', 'Outdated help docs and FAQs', 'Unorganized trial lead tracking'],
    services: ['Customer Support', 'CRM & Sales Support', 'AI-Assisted VA'],
    recommendedPlan: 'Business Desk ($899/mo)'
  },
  {
    id: 'ind-agencies',
    name: 'Marketing Agencies',
    subtitle: 'Digital & Creative',
    image: '/images/about_workshop.jpg',
    overview: 'Offload client reporting formatting, social scheduling queues, Canva graphics prep, and prospect list building.',
    challenges: ['Monthly client report formatting crunch', 'Consistent social calendar scheduling', 'CRM & outreach list cleanup'],
    services: ['Digital Marketing', 'Content & Creative', 'Research & Data'],
    recommendedPlan: 'Business Desk ($899/mo)'
  },
  {
    id: 'ind-consulting',
    name: 'Consulting',
    subtitle: 'Coaches & Advisors',
    image: '/images/hero_consulting.jpg',
    overview: 'Coordinate discovery calls, format slide decks, organize client folders, and keep newsletter campaigns running.',
    challenges: ['Multi-timezone appointment rescheduling', 'Deck & proposal formatting', 'Newsletter & lead magnet follow-ups'],
    services: ['Administrative Assistance', 'CRM & Sales Support', 'Content & Creative'],
    recommendedPlan: 'Starter Desk ($199/mo)'
  },
  {
    id: 'ind-realestate',
    name: 'Real Estate',
    subtitle: 'Remote Admin Support',
    image: '/images/service_security_finance.jpg',
    overview: 'Organize digital transaction checklists, schedule showings/calls, update listing CMS portals, and clean CRM contacts.',
    challenges: ['Dispersed listing & document folders', 'Slow lead follow-up reminders', 'CMS property page updates'],
    services: ['Administrative Assistance', 'CRM & Sales Support', 'Website & CMS'],
    recommendedPlan: 'Growth Desk ($499/mo)'
  },
  {
    id: 'ind-education',
    name: 'Education',
    subtitle: 'Online Courses & EdTech',
    image: '/images/service_web_cloud.jpg',
    overview: 'Assist instructors and academies with student inbox support, subtitle preparation, and LMS/CMS content uploads.',
    challenges: ['Student onboarding & login questions', 'Video caption & transcript cleanup', 'Course module formatting'],
    services: ['Customer Support', 'Content & Creative', 'Website & CMS'],
    recommendedPlan: 'Growth Desk ($499/mo)'
  },
  {
    id: 'ind-startups',
    name: 'Startups',
    subtitle: 'Small Businesses & Founders',
    image: '/images/hero_consulting.jpg',
    overview: 'Build reliable operational habits early with structured calendar help, vendor research, and organized bookkeeping admin.',
    challenges: ['Limited budget for full-time hires', 'Wearing every operational hat at once', 'Inconsistent vendor & expense tracking'],
    services: ['Administrative Assistance', 'Bookkeeping Admin', 'Research & Data'],
    recommendedPlan: 'Starter Desk ($199/mo)'
  },
  {
    id: 'ind-more',
    name: 'And More...',
    subtitle: 'Professional Services',
    image: '/images/about_workshop.jpg',
    overview: 'Custom remote operational workflows for legal ops admin (non-advisory), healthcare admin scheduling, and international remote teams.',
    challenges: ['Specialized operational documentation', 'Cross-timezone coordination', 'Custom reporting workflows'],
    services: ['AI-Assisted VA', 'Research & Data', 'Dedicated Support'],
    recommendedPlan: 'Dedicated Support (Custom Quote)'
  }
];

export const vrdeskLegalDocuments = [
  {
    id: 'privacy',
    title: 'Privacy Policy (Template)',
    updated: 'Template — Legal Review Recommended',
    summary:
      'Explains how VRDesk collects inquiry, quote, consultation booking, and VA application data solely to respond to service requests. Review with qualified counsel for your jurisdiction.',
    clauses: [
      'Data Minimization: Only collect information voluntarily submitted through contact, quote, booking, newsletter, and recruitment forms.',
      'Confidentiality: Client workspace credentials and business files should only be shared via scoped role access and approved password managers.',
      'Access & Deletion: Users may request review or deletion of submitted inquiry or application records via your official privacy contact email.',
      'Notice: This editable demonstration template is not legal advice and has not been independently audited for specific regional laws (GDPR, CCPA, etc.).'
    ]
  },
  {
    id: 'terms',
    title: 'Terms of Service (Template)',
    updated: 'Template — Legal Review Recommended',
    summary:
      'Sets baseline terms for website usage, demonstration pricing notices, service boundaries, and intellectual property handling.',
    clauses: [
      'Demonstration Content: Initial packages, sample projects, and sample testimonials are demonstration content configurable by the site owner.',
      'Scope & Hours: Remote virtual assistant hours, deliverables, operating windows, and exclusions must be agreed before service commencement.',
      'Prohibited Tasks: VRDesk assistants perform lawful remote business tasks only and do not provide regulated CPA, tax, medical, or legal representation.',
      'Notice: Adapt governing law, dispute venue, and liability limits to match your registered business jurisdiction.'
    ]
  },
  {
    id: 'service-agreement',
    title: 'Service Agreement Template',
    updated: 'Client Onboarding Template',
    summary:
      'Framework covering monthly support packages, turnaround commitments, permission hygiene, confidentiality, and flexible cancellation notice.',
    clauses: [
      'Defined Package Scope: Specifies monthly support hours (e.g., 10h, 30h, 60h, or custom), agreed channels, and business operating hours.',
      'Additional Hours: Extra hours beyond the monthly plan require explicit pre-approval before billing.',
      'Non-Disclosure & Access Hygiene: Assistants operate under strict NDA principles with revocable least-privilege access.',
      'Cancellation & Notice: Clients may modify or cancel ongoing monthly retainers with agreed prior notice before the next cycle.'
    ]
  },
  {
    id: 'cookies',
    title: 'Cookie Preferences (Template)',
    updated: 'Consent Configuration',
    summary:
      'Manages essential browser session state for form security and CMS preferences, with optional analytics toggle when analytics tracking is enabled.',
    clauses: [
      'Essential Storage: Preserves active demo selections and admin authentication tokens without third-party advertising trackers.',
      'Optional Analytics: Remains inactive unless a valid Measurement ID is configured by the site administrator.',
      'User Control: Visitors can acknowledge or update cookie preferences via the footer settings control.'
    ]
  }
];
