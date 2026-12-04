import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Download,
  Copy,
  Check,
  Server,
  KeyRound,
  Database,
  LayoutGrid,
  ShieldCheck,
  Wrench,
  HardDriveDownload,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Terminal,
  Globe
} from 'lucide-react';

interface DocsPageProps {
  brandName: string;
  onNavigateHome: () => void;
  onOpenAdmin: () => void;
  onOpenQuote: (prefillService?: string) => void;
}

type DocsLang = 'en' | 'bn';

interface ModuleEntry {
  id: string;
  group: 'Overview' | 'ERP & Operations' | 'CMS Builder' | 'System';
  name: string;
  path: string;
  summaryEn: string;
  summaryBn: string;
  actionsEn: string[];
  actionsBn: string[];
}

interface TroubleshootEntry {
  id: string;
  code: string;
  symptomEn: string;
  symptomBn: string;
  causeEn: string;
  causeBn: string;
  fixEn: string[];
  fixBn: string[];
  snippet?: string;
}

const MODULE_MAP: ModuleEntry[] = [
  {
    id: 'overview',
    group: 'Overview',
    name: 'ERP Executive Desk',
    path: 'Admin → Overview → ERP Executive Desk',
    summaryEn: 'Live executive summary combining ledger cashflow, CRM weighted pipeline, low-stock warnings, pending leaves, and quick module launch.',
    summaryBn: 'ব্যবসার সার্বিক অবস্থা, মাসিক আয়-ব্যয়ের চার্ট, সেলস পাইপলাইন, লো-স্টক অ্যালার্ট এবং পেন্ডিং অনুমোদনের লাইভ ওভারভিউ।',
    actionsEn: ['Inspect net margin & cashflow chart', 'Spot low-stock SKUs & overdue invoices', 'Jump directly to any ERP workspace'],
    actionsBn: ['নেট প্রফিট ও ক্যাশফ্লো চার্ট দেখা', 'কম স্টক ও বকেয়া ইনভয়েস চেক করা', 'যেকোনো ERP মডিউলে দ্রুত যাওয়া']
  },
  {
    id: 'crm',
    group: 'ERP & Operations',
    name: 'CRM Pipeline',
    path: 'Admin → ERP & Operations → CRM Pipeline',
    summaryEn: 'Track B2B deals across Qualification, Proposal, Negotiation, Closed Won, and Lost stages with deal notes and call/meeting logs.',
    summaryBn: 'ক্লায়েন্ট ডিল, সেলস স্টেজ (Qualification থেকে Won/Lost), সম্ভাব্য আয় ও কল/মিটিং অ্যাক্টিভিটি পরিচালনা।',
    actionsEn: ['Create & update deal values and close dates', 'Move deals between pipeline stages', 'Log calls, emails, and meetings per client'],
    actionsBn: ['নতুন ডিল তৈরি ও মূল্য নির্ধারণ', 'পাইপলাইনের ধাপ পরিবর্তন', 'ক্লায়েন্টের সাথে কল বা মিটিংয়ের নোট সংরক্ষণ']
  },
  {
    id: 'hrm',
    group: 'ERP & Operations',
    name: 'HRM & Payroll',
    path: 'Admin → ERP & Operations → HRM & Payroll',
    summaryEn: 'Manage staff profiles, salaries, daily attendance check-ins, leave approvals, and monthly payroll batches.',
    summaryBn: 'কর্মচারী তালিকা, বেতন কাঠামো, প্রতিদিনের হাজিরা (Attendance), ছুটির আবেদন অনুমোদন ও মাসিক পে-রোল রান।',
    actionsEn: ['Add employees & set monthly salaries', 'Approve or reject leave requests', 'Process monthly payroll runs & attendance'],
    actionsBn: ['কর্মচারী যুক্ত করা ও বেতন সেট করা', 'ছুটির আবেদন Approve/Reject করা', 'মাসিক পে-রোল তৈরি ও হাজিরা রেকর্ড']
  },
  {
    id: 'finance',
    group: 'ERP & Operations',
    name: 'Accounting & Billing',
    path: 'Admin → ERP & Operations → Accounting & Billing',
    summaryEn: 'Maintain the General Ledger (income & expenses) and issue trackable client invoices with CSV exports.',
    summaryBn: 'জেনারেল লেজার (আয় ও ব্যয় হিসাব), ক্লায়েন্ট ইনভয়েস তৈরি এবং পেমেন্ট স্ট্যাটাস (Draft/Sent/Paid/Overdue) ম্যানেজমেন্ট।',
    actionsEn: ['Record income & expense ledger entries', 'Generate & update client invoices', 'Download CSV financial ledger reports'],
    actionsBn: ['আয়-ব্যয়ের হিসাব এন্ট্রি করা', 'নতুন ইনভয়েস তৈরি ও পেইড মার্ক করা', 'CSV আকারে হিসাব ডাউনলোড']
  },
  {
    id: 'inventory',
    group: 'ERP & Operations',
    name: 'Inventory & Stock',
    path: 'Admin → ERP & Operations → Inventory & Stock',
    summaryEn: 'Track SKU catalog, unit cost vs. retail price, warehouse locations, reorder alerts, and stock adjustments.',
    summaryBn: 'প্রোডাক্ট SKU, ক্রয়মূল্য ও বিক্রয়মূল্য, ওয়্যারহাউস লোকেশন, রি-অর্ডার লেভেল এবং স্টক বাড়ানো/কমানো।',
    actionsEn: ['Create SKUs with reorder thresholds', 'Perform + / - manual stock adjustments', 'Monitor low-stock replenishment warnings'],
    actionsBn: ['নতুন প্রোডাক্ট ও SKU যুক্ত করা', 'ম্যানুয়ালি স্টক সংখ্যা আপডেট করা', 'স্টক ফুরিয়ে যাওয়ার আগেই সতর্কতা দেখা']
  },
  {
    id: 'pos',
    group: 'ERP & Operations',
    name: 'POS & Sales',
    path: 'Admin → ERP & Operations → POS & Sales',
    summaryEn: 'Multi-channel POS, B2B, and SaaS checkout terminal that automatically deducts inventory and posts income to the ledger.',
    summaryBn: 'POS, B2B ও SaaS অর্ডার বিলিং সিস্টেম—অর্ডার সম্পন্ন হলেই অটোমেটিক স্টক কমে যায় এবং লেজারে আয় যোগ হয়।',
    actionsEn: ['Build multi-item orders with tax & discount', 'Select payment method (Card, Cash, Transfer)', 'Auto-sync stock levels & accounting'],
    actionsBn: ['ডিসকাউন্ট ও ট্যাক্সসহ বিল তৈরি', 'পেমেন্ট মেথড নির্বাচন ও রসিদ', 'অটোমেটিক স্টক ও লেজার আপডেট']
  },
  {
    id: 'purchases',
    group: 'ERP & Operations',
    name: 'Purchases & Vendors',
    path: 'Admin → ERP & Operations → Purchases & Vendors',
    summaryEn: 'Manage supplier directory and purchase orders. Marking a PO as Received automatically increments warehouse stock.',
    summaryBn: 'সাপ্লায়ার/ভেন্ডর তালিকা এবং পারচেজ অর্ডার (PO)। অর্ডার Received করলে অটোমেটিক ইনভেন্টরি স্টক বৃদ্ধি পায়।',
    actionsEn: ['Register vendors & payment terms', 'Issue Purchase Orders tied to inventory SKUs', 'Mark PO Received to auto-restock items'],
    actionsBn: ['সাপ্লায়ার তথ্য সংরক্ষণ', 'SKU ভিত্তিক পারচেজ অর্ডার তৈরি', 'পণ্য বুঝে পেলে অটো-স্টক যোগ']
  },
  {
    id: 'operations',
    group: 'ERP & Operations',
    name: 'Projects & Daily Ops',
    path: 'Admin → ERP & Operations → Projects & Daily Ops',
    summaryEn: 'Monitor client engagements, sprint completion percentages, task queues, and recurring daily operations checklists.',
    summaryBn: 'ক্লায়েন্ট প্রজেক্ট ও রিটেইনার অগ্রগতি, টিম টাস্ক বোর্ড এবং দৈনন্দিন অপারেশনাল চেকলিস্ট পরিচালনা।',
    actionsEn: ['Update client project sprint progress', 'Assign tasks across priority & status stages', 'Check off daily operational SOP items'],
    actionsBn: ['প্রজেক্টের কাজের অগ্রগতি (%) আপডেট', 'টাস্কের স্ট্যাটাস ও দায়িত্ব বণ্টন', 'প্রতিদিনের চেকলিস্ট সম্পন্ন করা']
  },
  {
    id: 'support',
    group: 'ERP & Operations',
    name: 'Customer Support',
    path: 'Admin → ERP & Operations → Customer Support',
    summaryEn: 'Full SLA helpdesk with priority escalation, assignee routing, public customer replies, and internal team notes.',
    summaryBn: 'কাস্টমার সাপোর্ট টিকেট, প্রায়োরিটি লেভেল, এজেন্ট অ্যাসাইন ও ক্লায়েন্ট/ইন্টারনাল রিপ্লাই থ্রেড।',
    actionsEn: ['Triage Urgent vs. Normal support tickets', 'Send public replies or private internal notes', 'Track open vs. resolved SLA backlog'],
    actionsBn: ['জরুরি টিকেট ফিল্টার ও অ্যাসাইন', 'ক্লায়েন্ট রিপ্লাই ও ইন্টারনাল নোট লেখা', 'টিকেট Resolved হিসেবে ক্লোজ করা']
  },
  {
    id: 'leads',
    group: 'ERP & Operations',
    name: 'Leads & Inbox',
    path: 'Admin → ERP & Operations → Leads & Inbox',
    summaryEn: 'Central inbox for public Quote Requests, Contact Form messages, Career Applications, and Newsletter Subscribers.',
    summaryBn: 'ওয়েবসাইট থেকে আসা Quote Request, Contact মেসেজ, চাকরির আবেদন ও নিউজলেটার সাবস্ক্রাইবারদের তালিকা।',
    actionsEn: ['Update quote status (New / Reviewed / Contacted)', 'Read contact inquiries & job applications', 'Export or review subscriber emails'],
    actionsBn: ['কোটেশনের স্ট্যাটাস আপডেট করা', 'ইনবক্স মেসেজ ও আবেদন পড়া', 'সাবস্ক্রাইবার ইমেইল তালিকা দেখা']
  },
  {
    id: 'homepages',
    group: 'CMS Builder',
    name: 'Homepages',
    path: 'Admin → CMS Builder → Homepages',
    summaryEn: 'Control all 20 industry homepage presets. Set your default landing page, toggle visibility, edit hero sections, or create new templates.',
    summaryBn: '২০টি ইন্ডাস্ট্রি হোমপেজ প্রিসেটের মধ্যে যেকোনোটি ডিফল্ট হিসেবে সেট করা, কাস্টমাইজ করা বা নতুন টেমপ্লেট তৈরি।',
    actionsEn: ['Set Active Default Homepage', 'Edit hero copy, CTA, accent & image', 'Toggle which sections display on each page'],
    actionsBn: ['ডিফল্ট হোমপেজ অ্যাক্টিভ করা', 'হিরো টেক্সট, বাটন, রঙ ও ছবি বদলানো', 'কোন কোন সেকশন দেখাবে তা অন/অফ করা']
  },
  {
    id: 'innerpages',
    group: 'CMS Builder',
    name: 'Inner Pages',
    path: 'Admin → CMS Builder → Inner Pages',
    summaryEn: 'Configure layouts and SEO metadata across 20 inner page categories (About, Services, Pricing, Security, Support, Legal, etc.).',
    summaryBn: 'About, Services, Pricing, Security, Support, Legal সহ ২০টি ইনার পেজের ডিজাইন ভ্যারিয়েন্ট ও SEO সেটিংস।',
    actionsEn: ['Switch default variant per route', 'Enable or disable specific page layouts', 'Customize SEO Title & Meta Description'],
    actionsBn: ['প্রতি পেজের ডিফল্ট লেআউট নির্বাচন', 'প্রয়োজন অনুযায়ী পেজ চালু বা বন্ধ রাখা', 'সার্চ ইঞ্জিনের জন্য SEO টাইটেল সেট']
  },
  {
    id: 'categories',
    group: 'CMS Builder',
    name: 'Categories',
    path: 'Admin → CMS Builder → Categories',
    summaryEn: 'Manage the Business Categories solution cards shown across industry sections and solution directories.',
    summaryBn: 'বিজনেস ক্যাটাগরি, ইন্ডাস্ট্রি কার্ড, ফলাফল মেট্রিক্স এবং টার্গেট লিংক এডিট বা যুক্ত করা।',
    actionsEn: ['Add or update vertical category cards', 'Set outcome metric, timeline & deliverables', 'Bind cards to specific demo or route paths'],
    actionsBn: ['নতুন ক্যাটাগরি কার্ড যোগ করা', 'সময়সীমা ও ফিচার তালিকা লেখা', 'নির্দিষ্ট পেজ বা ডেমো লিংকের সাথে যুক্ত করা']
  },
  {
    id: 'appearance',
    group: 'CMS Builder',
    name: 'Theme & Mode',
    path: 'Admin → CMS Builder → Theme & Mode',
    summaryEn: 'Global visual controls: Multi-Page vs. Single-Page navigation, brand colors, font pairing, footer theme, Maintenance Mode, and Cookie Banner.',
    summaryBn: 'সাইটের মূল থিম: Multi-Page নাকি Single-Page মোড, প্রাইমারি রঙ, ফন্ট, ফুটার থিম, মেইনটেন্যান্স মোড ও কুকি ব্যানার।',
    actionsEn: ['Toggle Multi-Page vs. Single-Page layout', 'Pick Primary/Secondary hex colors & Font Pair', 'Enable Maintenance Mode safely without blocking /admin'],
    actionsBn: ['ন্যাভিগেশন মোড (Multi/Single) পরিবর্তন', 'ব্র্যান্ডের রঙ ও ফন্ট পেয়ার সেট করা', 'আপগ্রেডের সময় মেইনটেন্যান্স মোড চালু করা']
  },
  {
    id: 'portfolio',
    group: 'CMS Builder',
    name: 'Services & Projects',
    path: 'Admin → CMS Builder → Services & Projects',
    summaryEn: 'Manage consulting/product service cards and verified client case studies with ROI stats.',
    summaryBn: 'ওয়েবসাইটে প্রদর্শিত সার্ভিস কার্ড এবং ক্লায়েন্ট প্রজেক্ট / কেস স্টাডি যোগ ও পরিবর্তন।',
    actionsEn: ['Publish & edit service offerings', 'Update client case studies & ROI figures', 'Remove outdated portfolio entries'],
    actionsBn: ['সার্ভিসের বিবরণ ও ট্যাগ যুক্ত করা', 'কেস স্টাডি ও ROI রেজাল্ট আপডেট', 'অপ্রয়োজনীয় আইটেম মুছে ফেলা']
  },
  {
    id: 'content',
    group: 'CMS Builder',
    name: 'CMS Content',
    path: 'Admin → CMS Builder → CMS Content',
    summaryEn: 'Structured editors for Pricing Packages, Leadership Team, Client Testimonials, Insights/Blog Posts, FAQs, and Open Careers.',
    summaryBn: 'প্রাইসিং প্যাকেজ, টিম মেম্বার, ক্লায়েন্ট রিভিউ, ব্লগ পোস্ট, FAQ এবং ক্যারিয়ার জব সার্কুলার ম্যানেজমেন্ট।',
    actionsEn: ['Edit retainer tiers & feature bullets', 'Publish blog articles & team bios', 'Manage FAQ answers & open job listings'],
    actionsBn: ['প্রাইসিং প্ল্যান ও ফিচার আপডেট', 'নতুন ব্লগ ও টিম প্রোফাইল প্রকাশ', 'FAQ ও চাকরির বিজ্ঞপ্তি পরিচালনা']
  },
  {
    id: 'announcements',
    group: 'CMS Builder',
    name: 'Announcements',
    path: 'Admin → CMS Builder → Announcements',
    summaryEn: 'Manage the top promotional/advisory bar with custom background and contrast text colors.',
    summaryBn: 'ওয়েবসাইটের একদম উপরে থাকা অ্যানাউন্সমেন্ট বার (ব্যানার টেক্সট ও রঙ) পরিচালনা।',
    actionsEn: ['Add or remove top banner notices', 'Customize background & text hex colors'],
    actionsBn: ['নতুন ঘোষণা যোগ বা ডিলিট করা', 'ব্যানারের ব্যাকগ্রাউন্ড ও টেক্সট রঙ ঠিক করা']
  },
  {
    id: 'media',
    group: 'CMS Builder',
    name: 'Media Library',
    path: 'Admin → CMS Builder → Media Library',
    summaryEn: 'Save curated image URLs (local /images/* or external HTTPS) for quick reuse inside Homepage and CMS forms.',
    summaryBn: 'হোমপেজ ও ব্লগের ছবি হিসেবে ব্যবহারের জন্য ইমেজ URL-গুলোর কেন্দ্রীয় লাইব্রেরি।',
    actionsEn: ['Register new validated image URLs', 'Copy paths into homepage or blog editors'],
    actionsBn: ['নতুন ছবির লিংক সংরক্ষণ', 'সহজেই যেকোনো পেজে ছবি ব্যবহার']
  },
  {
    id: 'acl',
    group: 'System',
    name: 'Users, ACL & Audit',
    path: 'Admin → System → Users, ACL & Audit',
    summaryEn: 'Staff accounts, role permissions, security hardening overview, password updates, session revocation, and system audit logs.',
    summaryBn: 'স্টাফ ইউজার তৈরি/বাতিল, রোল পারমিশন, পাসওয়ার্ড পরিবর্তন, সেশন ক্লিয়ার করা ও সম্পূর্ণ সিকিউরিটি অডিট লগ।',
    actionsEn: ['Create or deactivate staff accounts (Super Admin)', 'Update password & revoke active sessions', 'Inspect timestamped System Audit Trail'],
    actionsBn: ['স্টাফ অ্যাকাউন্ট তৈরি ও নিয়ন্ত্রণ', 'পাসওয়ার্ড পরিবর্তন ও অন্য সেশন লগআউট', 'কে কখন কী পরিবর্তন করেছে তার অডিট লগ দেখা']
  },
  {
    id: 'settings',
    group: 'System',
    name: 'General & SEO',
    path: 'Admin → System → General & SEO',
    summaryEn: 'Brand identity, global SEO metadata, contact info, currency & timezone, Google Analytics, robots.txt, JSON Backup Export/Import, and Demo Reset.',
    summaryBn: 'ব্র্যান্ডের নাম, গ্লোবাল SEO, কন্টাক্ট তথ্য, কারেন্সি/টাইমজোন, ব্যাকআপ ডাউনলোড/আপলোড এবং ফ্যাক্টরি ডেমো রিসেট।',
    actionsEn: ['Configure currency symbol, timezone & GA ID', 'Export/Import full JSON platform backups', 'Toggle search indexing & inspect sitemap.xml'],
    actionsBn: ['কারেন্সি (USD/BDT) ও টাইমজোন সেট', 'পুরো সাইটের JSON ব্যাকআপ নেওয়া ও রিস্টোর', 'সার্চ ইঞ্জিন ইনডেক্সিং ও সাইটম্যাপ চেক']
  }
];

const TROUBLESHOOT_LIST: TroubleshootEntry[] = [
  {
    id: 'no-installer',
    code: 'TS-01',
    symptomEn: 'Uploaded the script to a new domain, but the Installer Wizard does not appear',
    symptomBn: 'নতুন ডোমেইনে ফাইল আপলোড করার পরও ইনস্টলার উইজার্ড আসছে না',
    causeEn: 'An existing data/install.lock.json file was accidentally copied to the new hosting folder.',
    causeBn: 'সার্ভারের /data ফোল্ডারে আগে থেকেই কোনো install.lock.json ফাইল থেকে গেছে।',
    fixEn: [
      'Open your hosting File Manager or SSH terminal and check the /data folder.',
      'Delete data/install.lock.json (keep data/ empty or writable).',
      'Reload https://yourdomain.com — the 4-Step Installer Wizard will launch automatically.'
    ],
    fixBn: [
      'হোস্টিং ফাইল ম্যানেজার বা SSH দিয়ে /data ফোল্ডারে যান।',
      'সেখানে data/install.lock.json ফাইলটি থাকলে ডিলিট করে দিন।',
      'এবার ব্রাউজারে আপনার ডোমেইন রিলোড দিন—অটোমেটিক ৪-ধাপের ইনস্টলার চলে আসবে।'
    ],
    snippet: 'rm -f data/install.lock.json'
  },
  {
    id: 'csrf-origin',
    code: 'TS-02',
    symptomEn: '"Cross-origin administrative mutation blocked" (403 error) on /admin login or Save',
    symptomBn: 'অ্যাডমিন লগইন বা ডাটা সেভ করার সময় 403 "Cross-origin administrative mutation blocked" এরর দেখায়',
    causeEn: 'Your Nginx/Apache reverse proxy forwards traffic to 127.0.0.1:3000 without preserving the public Host / X-Forwarded-Host header.',
    causeBn: 'Nginx বা Apache রিভার্স প্রক্সি রিকোয়েস্ট পাঠানোর সময় অরিজিনাল ডোমেইনের Host হেডার ফরওয়ার্ড করছে না।',
    fixEn: [
      'Update your Nginx server block (or Apache VirtualHost) to forward Host, X-Forwarded-Host, and X-Forwarded-Proto.',
      'Reload Nginx/Apache and retry signing into /admin.'
    ],
    fixBn: [
      'আপনার Nginx বা Apache কনফিগে Host, X-Forwarded-Host এবং X-Forwarded-Proto হেডার যুক্ত করুন।',
      'এরপর Nginx/Apache রিলোড দিয়ে পুনরায় /admin-এ লগইন করুন।'
    ],
    snippet: `proxy_set_header Host $host;\nproxy_set_header X-Forwarded-Host $host;\nproxy_set_header X-Forwarded-Proto $scheme;`
  },
  {
    id: 'license-domain',
    code: 'TS-03',
    symptomEn: '"License is bound to X, cannot activate on Y" during Step 2 License Verification',
    symptomBn: 'অ্যাক্টিভেশন কি যাচাই করার সময় ডোমেইন ম্যাচ না করার এরর দেখায়',
    causeEn: 'Either your proxy stripped the Host header, or you are installing on a different domain/subdomain than the key specifies.',
    causeBn: 'হয় প্রক্সি থেকে ডোমেইন হেডার আসছে না, অথবা আপনার অ্যাক্টিভেশন কি অন্য ডোমেইনের নামে তৈরি করা হয়েছে।',
    fixEn: [
      'Verify Step 1 shows your real domain name (not localhost). If it says localhost, configure Host header forwarding first.',
      'Note that www.yourdomain.com and yourdomain.com are matched automatically, while subdomains (app.yourdomain.com) require a matching or wildcard (*) key.'
    ],
    fixBn: [
      'ইনস্টলারের Step 1-এ আপনার আসল ডোমেইনের নাম দেখাচ্ছে কিনা নিশ্চিত হন (localhost দেখালে প্রক্সি হেডার ঠিক করুন)।',
      'সাবডোমেইনের জন্য আলাদা সাবডোমেইন বা ওয়াইল্ডকার্ড (*) লাইসেন্স কি প্রয়োজন হবে।'
    ]
  },
  {
    id: 'db-timeout',
    code: 'TS-04',
    symptomEn: 'PostgreSQL or MySQL "Unable to connect / Connection timed out" in Installer Step 3',
    symptomBn: 'ইনস্টলারের Step 3-তে PostgreSQL বা MySQL ডাটাবেস কানেক্ট হচ্ছে না (Timeout)',
    causeEn: 'Database firewall is blocking TCP port 3306/5432, the DB service is stopped, or localhost resolution differs from 127.0.0.1.',
    causeBn: 'ডাটাবেস পোর্ট (3306 বা 5432) ফায়ারওয়ালে ব্লক আছে অথবা DB সার্ভার চালু নেই।',
    fixEn: [
      'Test using 127.0.0.1 instead of localhost if your database runs on the same VPS.',
      'Confirm MySQL/PostgreSQL is running and listening on TCP, or select "Local Persistent Store" for zero-config JSON persistence.'
    ],
    fixBn: [
      'একই সার্ভারে ডাটাবেস থাকলে Host-এর ঘরে localhost-এর বদলে 127.0.0.1 ব্যবহার করে দেখুন।',
      'ডাটাবেস সার্ভিস চালু আছে কিনা চেক করুন, অথবা সহজ সেটআপের জন্য "Local Persistent Store" সিলেক্ট করুন।'
    ]
  },
  {
    id: 'forgot-password',
    code: 'TS-05',
    symptomEn: 'Forgot Super Admin password or locked out by "Too many sign-in attempts" (429)',
    symptomBn: 'সুপার অ্যাডমিন পাসওয়ার্ড ভুলে গেছেন বা বারবার ভুল দেওয়ায় লগইন ব্লক (429) হয়ে গেছে',
    causeEn: 'IP rate limiting pauses brute-force login attempts for 15 minutes, or your current password hash cannot be recovered directly.',
    causeBn: 'নিরাপত্তার জন্য ভুল পাসওয়ার্ডের কারণে ১৫ মিনিটের রেট-লিমিট চালু হয়েছে বা পাসওয়ার্ড ভুলে গেছেন।',
    fixEn: [
      'Wait 15 minutes (or restart your Node process) to clear the login rate-limit bucket.',
      'To reset access safely: add ADMIN_PASSCODE=TempStrongPass2026 to .env, restart Node, log in as "admin" with that passcode, update your password inside Users, ACL & Audit, then remove ADMIN_PASSCODE from .env and restart.'
    ],
    fixBn: [
      '১৫ মিনিট অপেক্ষা করুন অথবা Node সার্ভার রিস্টার্ট দিন।',
      'পাসওয়ার্ড রিসেট করতে .env ফাইলে সাময়িকভাবে ADMIN_PASSCODE=NewTempPass2026 যোগ করে সার্ভার রিস্টার্ট করুন, admin দিয়ে লগইন করে Users, ACL & Audit থেকে স্থায়ী পাসওয়ার্ড পরিবর্তন করে .env থেকে লাইনটি মুছে ফেলুন।'
    ],
    snippet: `ADMIN_PASSCODE=TempStrongPass2026`
  },
  {
    id: 'route-404',
    code: 'TS-06',
    symptomEn: 'Refreshing /admin, /docs, or /pricing shows a 404 Not Found page',
    symptomBn: '/admin, /docs বা যেকোনো পেজ রিলোড দিলে 404 Not Found দেখাচ্ছে',
    causeEn: 'Apache or Nginx is trying to serve static folders directly instead of passing requests to server.ts, or "npm run build" was skipped.',
    causeBn: 'সার্ভার সরাসরি ফোল্ডার খুঁজছে (Node অ্যাপে রিকোয়েস্ট পাঠাচ্ছে না), অথবা npm run build চালানো হয়নি।',
    fixEn: [
      'Run "npm run build" in your project root so dist/index.html is generated.',
      'Route all web traffic through server.ts (npm start) via Nginx proxy_pass or cPanel Node.js App — do not host /dist alone as pure static HTML.'
    ],
    fixBn: [
      'টার্মিনালে npm run build কমান্ড চালিয়ে dist ফোল্ডার তৈরি করে নিন।',
      'সব ট্রাফিক অবশ্যই Node সার্ভার (npm start / server.ts) দিয়ে রাউট করতে হবে, শুধু স্ট্যাটিক ফাইল হিসেবে নয়।'
    ],
    snippet: `npm run build && npm start`
  },
  {
    id: 'maintenance-lockout',
    code: 'TS-07',
    symptomEn: 'Public website shows "Scheduled Platform Maintenance" screen and cannot be exited',
    symptomBn: 'পাবলিক সাইটে Maintenance Mode চালু হয়ে আছে, কিভাবে বন্ধ করবো?',
    causeEn: 'Maintenance Mode is enabled in Theme & Mode settings.',
    causeBn: 'Theme & Mode সেটিংস থেকে Maintenance Mode অন করা রয়েছে।',
    fixEn: [
      'Visit https://yourdomain.com/admin directly (Admin login always bypasses Maintenance Mode).',
      'Sign in, go to CMS Builder → Theme & Mode, toggle Maintenance Mode OFF, and save.'
    ],
    fixBn: [
      'সরাসরি https://yourdomain.com/admin লিংকে যান (অ্যাডমিন প্যানেল কখনোই মেইনটেন্যান্স মোডে বন্ধ থাকে না)।',
      'লগইন করে CMS Builder → Theme & Mode থেকে Maintenance Mode বন্ধ করে সেভ করুন।'
    ]
  },
  {
    id: 'data-permission',
    code: 'TS-08',
    symptomEn: 'Settings revert or Installer reports "Data directory is not writable"',
    symptomBn: 'সেটিংস সেভ হচ্ছে না অথবা "Data directory is not writable" এরর দেখাচ্ছে',
    causeEn: 'The OS user running the Node.js process does not own or have write permissions on the /data directory.',
    causeBn: 'হোস্টিং সার্ভারের /data ফোল্ডারে লেখার অনুমতি (Write Permission) নেই।',
    fixEn: [
      'Ensure the /data directory exists and has read/write permissions for the Node runtime user.',
      'Verify disk quota is not full on your hosting account.'
    ],
    fixBn: [
      'সার্ভারের /data ফোল্ডারে chmod 755 পারমিশন দিন এবং ফোল্ডারের owner ঠিক করুন।',
      'হোস্টিংয়ের ডিস্ক স্পেস পূর্ণ হয়ে গেছে কিনা দেখে নিন।'
    ],
    snippet: `mkdir -p data && chmod 755 data`
  }
];

export const DocsPage: React.FC<DocsPageProps> = ({
  brandName,
  onNavigateHome,
  onOpenAdmin,
  onOpenQuote
}) => {
  const [lang, setLang] = useState<DocsLang>('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [openTroubleshootId, setOpenTroubleshootId] = useState<string>('no-installer');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSectionId, setActiveSectionId] = useState<string>('overview');

  const isBn = lang === 'bn';

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const scrollToSection = (id: string) => {
    setActiveSectionId(id);
    document.getElementById(`docs-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    return MODULE_MAP.filter((m) => {
      const matchGroup = groupFilter === 'All' || m.group === groupFilter;
      if (!matchGroup) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.path.toLowerCase().includes(q) ||
        m.summaryEn.toLowerCase().includes(q) ||
        m.summaryBn.toLowerCase().includes(q) ||
        m.actionsEn.some((a) => a.toLowerCase().includes(q)) ||
        m.actionsBn.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [groupFilter, q]);

  const filteredTroubleshoot = useMemo(() => {
    if (!q) return TROUBLESHOOT_LIST;
    return TROUBLESHOOT_LIST.filter(
      (t) =>
        t.code.toLowerCase().includes(q) ||
        t.symptomEn.toLowerCase().includes(q) ||
        t.symptomBn.toLowerCase().includes(q) ||
        t.causeEn.toLowerCase().includes(q) ||
        t.causeBn.toLowerCase().includes(q) ||
        t.fixEn.some((f) => f.toLowerCase().includes(q)) ||
        t.fixBn.some((f) => f.toLowerCase().includes(q))
    );
  }, [q]);

  const tocSections = [
    { id: 'overview', labelEn: '1. Platform Overview', labelBn: '১. প্ল্যাটফর্ম পরিচিতি' },
    { id: 'hosting', labelEn: '2. Domain & Hosting Setup', labelBn: '২. ডোমেইন ও হোস্টিং সেটআপ' },
    { id: 'installer', labelEn: '3. 4-Step Installer Wizard', labelBn: '৩. ৪-ধাপের ইনস্টলার গাইড' },
    { id: 'modules', labelEn: '4. Admin CMS & ERP Map', labelBn: '৪. অ্যাডমিন অপশন ম্যাপ' },
    { id: 'backups', labelEn: '5. Backups & Maintenance', labelBn: '৫. ব্যাকআপ ও মেইনটেন্যান্স' },
    { id: 'security', labelEn: '6. Security & Licensing', labelBn: '৬. সিকিউরিটি ও লাইসেন্স' },
    { id: 'troubleshooting', labelEn: '7. Troubleshooting Guide', labelBn: '৭. সমস্যা ও সমাধান' }
  ];

  const envSnippet = `PORT=3000\nNODE_ENV=production\nSESSION_TTL_HOURS=8`;
  const buildSnippet = `npm install\nnpm run build\nnpm start`;
  const pm2Snippet = `npm install -g pm2\npm2 start npm --name "workshop-it" -- start\npm2 save\npm2 startup`;
  const nginxSnippet = `server {\n    listen 80;\n    server_name yourdomain.com www.yourdomain.com;\n\n    location / {\n        proxy_pass http://127.0.0.1:3000;\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection 'upgrade';\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-Host $host;\n        proxy_set_header X-Forwarded-Proto $scheme;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_cache_bypass $http_upgrade;\n    }\n}`;

  return (
    <div className="bg-[#FAFBFD] text-slate-800">
      {/* Header Hero */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className="hover:text-slate-950 transition-colors cursor-pointer"
                >
                  {brandName}
                </button>
                <span aria-hidden="true">/</span>
                <span className="text-slate-900 font-semibold">
                  {isBn ? 'ব্যবহারকারী ও হোস্টিং ডকুমেন্টেশন' : 'Documentation & Buyer Handbook'}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-950 text-balance">
                {isBn
                  ? 'স্ক্রিপ্ট সেটআপ, ড্যাশবোর্ড ম্যাপ ও সমাধান গাইড'
                  : 'Complete Deployment, Management & Troubleshooting Guide'}
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                {isBn
                  ? 'ডোমেইন ও হোস্টিংয়ে ইনস্টলেশন থেকে শুরু করে প্রতিটি CMS ও ERP অপশন কোথায় আছে এবং যেকোনো টেকনিক্যাল সমস্যার সমাধান কীভাবে করবেন—সবকিছু এক জায়গায়।'
                  : 'Everything purchasers and operators need to deploy Workshop iT on a live domain, navigate every CMS & ERP module, manage backups, and resolve server or configuration issues.'}
              </p>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-1">
                <span>Node.js 18/20+</span>
                <span aria-hidden="true">·</span>
                <span>20 Homepage Templates</span>
                <span aria-hidden="true">·</span>
                <span>9 Full ERP Modules</span>
                <span aria-hidden="true">·</span>
                <span>Ed25519 Domain Lock</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
              {/* Language Switcher */}
              <div
                role="group"
                aria-label="Documentation Language"
                className="inline-flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200 self-start lg:self-end"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === 'en' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('bn')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === 'bn' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  বাংলা গাইড
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="/api/docs/download"
                  download="workshop-it-documentation.md"
                  className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isBn ? 'DOCS.md ডাউনলোড' : 'Download DOCS.md'}</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-4 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isBn ? 'অ্যাডমিন প্যানেল (/admin)' : 'Open Admin CMS'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky Sidebar */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isBn ? 'গাইড বা সমস্যা খুঁজুন...' : 'Search modules or fixes...'}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <nav className="bg-white border border-slate-200 rounded-xl p-3 space-y-1">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-500">
                {isBn ? 'সূচিপত্র' : 'Table of Contents'}
              </div>
              {tocSections.map((sec) => {
                const active = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-slate-950 text-white font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                    }`}
                  >
                    <span className="truncate">{isBn ? sec.labelBn : sec.labelEn}</span>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                  </button>
                );
              })}
            </nav>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5 text-xs">
              <div className="font-semibold text-slate-950">
                {isBn ? 'বায়ার ফাইল স্ট্রাকচার' : 'Included Package Files'}
              </div>
              <div className="font-mono tabular-nums text-[11px] text-slate-600 space-y-1 leading-relaxed">
                <div>server.ts — Express &amp; API Server</div>
                <div>src/ — React ERP &amp; CMS App</div>
                <div>DOCS.md — Offline Buyer Manual</div>
                <div>BUYER_INSTALL_README.txt</div>
                <div>server/vendor-public.pem</div>
                <div>public/.htaccess</div>
                <div>data/ — Runtime DB &amp; Lock</div>
              </div>
            </div>
          </aside>

          {/* Right Documentation Content */}
          <div className="lg:col-span-9 space-y-12">
            {/* Section 1: Platform Overview */}
            <section id="docs-overview" className="scroll-mt-24 space-y-5">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-blue-600 shrink-0" />
                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
                  {isBn ? '১. প্ল্যাটফর্ম ওভারভিউ ও আর্কিটেকচার' : '1. Platform Overview & Architecture'}
                </h2>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {isBn
                  ? 'Workshop iT হলো একটি পূর্ণাঙ্গ বিজনেস ম্যানেজমেন্ট ERP এবং মাল্টি-হোমপেজ এজেন্সি CMS। একটি সিঙ্গেল ইনস্টলেশনের মাধ্যমেই আপনি আপনার কোম্পানির পাবলিক ওয়েবসাইট পরিচালনা করতে পারবেন এবং /admin ড্যাশবোর্ড থেকে CRM, HRM, পে-রোল, অ্যাকাউন্টিং, ইনভেন্টরি, POS সেলস, ভেন্ডর পারচেজ এবং কাস্টমার সাপোর্ট টিকেট ম্যানেজ করতে পারবেন।'
                  : 'Workshop iT combines a public-facing multi-demo agency & SaaS storefront with a full internal ERP & CMS back-office at /admin. From one codebase, buyers manage 20 industry landing presets, 20 inner page routes, CRM deals, payroll, ledger accounting, POS checkout, inventory, procurement, and SLA support tickets.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="text-xs text-slate-500">{isBn ? 'হোমপেজ টেমপ্লেট' : 'Homepage Presets'}</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-950">20</div>
                  <div className="text-xs text-slate-600">{isBn ? 'ইন্ডাস্ট্রি ভিত্তিক ডিজাইন' : 'Industry landing variations'}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="text-xs text-slate-500">{isBn ? 'ERP ও বিজনেস মডিউল' : 'ERP Modules'}</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-950">09</div>
                  <div className="text-xs text-slate-600">{isBn ? 'CRM, HRM, POS, হিসাব ও স্টক' : 'CRM, HRM, FinOps, POS, SLA'}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="text-xs text-slate-500">{isBn ? 'ইনার পেজ ক্যাটাগরি' : 'Inner Page Routes'}</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-950">20</div>
                  <div className="text-xs text-slate-600">{isBn ? 'সার্ভিস, প্রাইসিং, ব্লগ ও FAQ' : 'Multi-variant inner templates'}</div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
                  <div className="text-xs text-slate-500">{isBn ? 'সিকিউরিটি মডেল' : 'Security & Lock'}</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-slate-950">Ed25519</div>
                  <div className="text-xs text-slate-600">{isBn ? 'Scrypt + ডোমেইন লক' : 'Scrypt hash + domain lock'}</div>
                </div>
              </div>
            </section>

            {/* Section 2: Hosting & Domain Setup */}
            <section id="docs-hosting" className="scroll-mt-24 pt-8 border-t border-slate-200 space-y-5">
              <div className="flex items-center gap-2.5">
                <Server className="w-5 h-5 text-blue-600 shrink-0" />
                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
                  {isBn ? '২. ডোমেইন ও হোস্টিং সেটআপ গাইড (ধাপে ধাপে)' : '2. Domain & Hosting Setup Guide'}
                </h2>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-slate-950">
                    {isBn ? 'ধাপ ১: হোস্টিং সার্ভারে ফাইল আপলোড ও .env তৈরি' : 'Step 1: Upload Package & Configure .env'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isBn
                      ? 'আপনার পারচেজ করা workshop-it-buyer-release.zip ফাইলটি সার্ভারের public_html অথবা আপনার Node.js অ্যাপ ফোল্ডারে আনজিপ (Unzip) করুন। এরপর .env.example ফাইলটি কপি করে .env নামে সেভ করুন:'
                      : 'Extract workshop-it-buyer-release.zip into your server directory (e.g., /var/www/workshop-it or cPanel Node app root). Copy .env.example to .env:'}
                  </p>
                  <div className="relative rounded-lg bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => handleCopy('env', envSnippet)}
                      className="absolute right-3 top-3 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === 'env' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === 'env' ? 'Copied' : 'Copy'}</span>
                    </button>
                    <pre>{envSnippet}</pre>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-100">
                  <h3 className="text-base font-bold text-slate-950">
                    {isBn ? 'ধাপ ২: ডিপেন্ডেন্সি ইনস্টল, প্রোডাকশন বিল্ড ও রান' : 'Step 2: Install Dependencies, Build & Start Server'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isBn
                      ? 'টার্মিনাল (SSH বা cPanel Terminal) থেকে নিচের কমান্ডগুলো চালান। VPS ব্যবহার করলে সার্বক্ষণিক চালু রাখতে PM2 ব্যবহার করুন।'
                      : 'Run npm install and npm run build before starting production mode. On VPS servers, use PM2 so the app restarts automatically after server reboots.'}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative rounded-lg bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto">
                      <div className="text-[11px] text-slate-400 mb-2 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>Standard Build &amp; Start</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('build', buildSnippet)}
                        className="absolute right-3 top-3 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedId === 'build' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === 'build' ? 'Copied' : 'Copy'}</span>
                      </button>
                      <pre>{buildSnippet}</pre>
                    </div>
                    <div className="relative rounded-lg bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto">
                      <div className="text-[11px] text-slate-400 mb-2 flex items-center gap-1.5">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>VPS Persistent Daemon (PM2)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('pm2', pm2Snippet)}
                        className="absolute right-3 top-3 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedId === 'pm2' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === 'pm2' ? 'Copied' : 'Copy'}</span>
                      </button>
                      <pre>{pm2Snippet}</pre>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-slate-100">
                  <h3 className="text-base font-bold text-slate-950">
                    {isBn ? 'ধাপ ৩: ডোমেইন সংযোগ (Nginx / cPanel Node.js App)' : 'Step 3: Domain Proxy Configuration (Nginx & cPanel)'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isBn
                      ? 'VPS-এ Nginx ব্যবহার করলে অবশ্যই Host এবং X-Forwarded-Host হেডার ফরওয়ার্ড করবেন—নাহলে লাইসেন্স যাচাই এবং অ্যাডমিন সিকিউরিটি গার্ড ডোমেইন চিনতে পারবে না। cPanel-এ "Setup Node.js App" ব্যবহার করলে Node 20 সিলেক্ট করে Startup File হিসেবে server.ts দিন।'
                      : 'Always forward Host, X-Forwarded-Host, and X-Forwarded-Proto in your reverse proxy so domain license matching and Origin CSRF protection detect your live domain accurately.'}
                  </p>
                  <div className="relative rounded-lg bg-slate-950 text-slate-100 p-4 font-mono text-xs overflow-x-auto">
                    <button
                      type="button"
                      onClick={() => handleCopy('nginx', nginxSnippet)}
                      className="absolute right-3 top-3 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === 'nginx' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === 'nginx' ? 'Copied' : 'Copy'}</span>
                    </button>
                    <pre>{nginxSnippet}</pre>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: 4-Step Domain Installer Wizard */}
            <section id="docs-installer" className="scroll-mt-24 pt-8 border-t border-slate-200 space-y-5">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-blue-600 shrink-0" />
                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
                  {isBn ? '৩. ৪-ধাপের অটোমেটিক ডোমেইন ইনস্টলার' : '3. 4-Step Automatic Domain Installer'}
                </h2>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {isBn
                  ? 'হোস্টিংয়ে ফাইল রাখার পর যখন প্রথমবার আপনার ডোমেইন রিলোড দেবেন, তখন data/install.lock.json না থাকায় সরাসরি ইনস্টলেশন উইজার্ড সামনে আসবে:'
                  : 'On first visit to https://yourdomain.com, the server detects there is no data/install.lock.json and automatically presents the 4-Step Installer Wizard:'}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    step: '01',
                    icon: Globe,
                    titleEn: 'Server & Domain Preflight',
                    titleBn: 'সার্ভার ও ডোমেইন যাচাই',
                    descEn: 'Verifies Node.js runtime, confirms /data directory write permissions, and detects the exact domain being installed.',
                    descBn: 'Node.js ভার্সন, /data ফোল্ডারের রাইট পারমিশন এবং আপনার ডোমেইনের নাম স্বয়ংক্রিয়ভাবে চেক করে।'
                  },
                  {
                    step: '02',
                    icon: KeyRound,
                    titleEn: 'Ed25519 Activation Key',
                    titleBn: 'অ্যাক্টিভেশন কি যাচাই',
                    descEn: 'Paste the vendor-signed Activation Key (WSIT-...). Verified offline against server/vendor-public.pem without external tracking.',
                    descBn: 'ভেন্ডর থেকে পাওয়া অ্যাক্টিভেশন কি (WSIT-...) দিন। এটি অফলাইনে server/vendor-public.pem দিয়ে ভেরিফাই হবে।'
                  },
                  {
                    step: '03',
                    icon: Database,
                    titleEn: 'Database Selection',
                    titleBn: 'ডাটাবেস কনফিগারেশন',
                    descEn: 'Choose Local Persistent Store (instant JSON store) or connect PostgreSQL / MySQL / MariaDB with live TCP reachability test + SQL DDL export.',
                    descBn: 'সহজ Local Persistent Store অথবা আপনার নিজস্ব PostgreSQL / MySQL ডাটাবেস কানেক্ট করুন (সাথে SQL স্কিমা তৈরি হবে)।'
                  },
                  {
                    step: '04',
                    icon: ShieldCheck,
                    titleEn: 'Site Identity & Super Admin',
                    titleBn: 'সাইট ও সুপার অ্যাডমিন তৈরি',
                    descEn: 'Set Brand Name, Currency, choose Demo Dataset vs. Clean Blank Slate, and create your encrypted Super Admin credentials.',
                    descBn: 'ব্র্যান্ড নাম, কারেন্সি, ডেমো ডাটা বা ক্লিন সেটআপ বেছে নিন এবং আপনার সুপার অ্যাডমিন ইউজারনেম ও পাসওয়ার্ড সেট করুন।'
                  }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.step} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono tabular-nums font-semibold text-blue-700">Step {item.step}</span>
                        <Icon className="w-4 h-4 text-slate-400" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-950">{isBn ? item.titleBn : item.titleEn}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{isBn ? item.descBn : item.descEn}</p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 4: Complete Admin Module Map */}
            <section id="docs-modules" className="scroll-mt-24 pt-8 border-t border-slate-200 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <LayoutGrid className="w-5 h-5 text-blue-600 shrink-0" />
                  <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
                    {isBn ? '৪. অ্যাডমিন প্যানেলে কোন অপশন কোথায় আছে' : '4. Complete Admin CMS & ERP Module Map'}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {['All', 'Overview', 'ERP & Operations', 'CMS Builder', 'System'].map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => setGroupFilter(grp)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        groupFilter === grp
                          ? 'bg-white text-slate-950 shadow-xs font-semibold'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              </div>

              {filteredModules.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
                  <div className="text-sm font-semibold text-slate-950">
                    {isBn ? 'কোনো মডিউল খুঁজে পাওয়া যায়নি' : 'No matching modules found'}
                  </div>
                  <p className="text-xs text-slate-500">
                    {isBn ? 'সার্চ বক্স খালি করুন বা অন্য গ্রুপ নির্বাচন করুন।' : 'Clear the search filter or choose another module category.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredModules.map((mod) => (
                    <div key={mod.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                      <div className="space-y-1">
                        <div className="text-[11px] font-mono text-slate-500">{mod.path}</div>
                        <h3 className="text-base font-bold text-slate-950">{mod.name}</h3>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {isBn ? mod.summaryBn : mod.summaryEn}
                      </p>
                      <ul className="space-y-1 pt-2 border-t border-slate-100 text-xs text-slate-700">
                        {(isBn ? mod.actionsBn : mod.actionsEn).map((act) => (
                          <li key={act} className="flex items-start gap-2">
                            <span className="text-blue-600 font-semibold" aria-hidden="true">·</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Section 5: Backups & Maintenance */}
            <section id="docs-backups" className="scroll-mt-24 pt-8 border-t border-slate-200 space-y-5">
              <div className="flex items-center gap-2.5">
                <HardDriveDownload className="w-5 h-5 text-blue-600 shrink-0" />
                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
                  {isBn ? '৫. ব্যাকআপ, রিস্টোর ও মেইনটেন্যান্স' : '5. Backups, Restoration & Maintenance'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-950">
                    {isBn ? 'ফুল প্ল্যাটফর্ম JSON ব্যাকআপ নেওয়া ও রিস্টোর' : 'Full JSON Backup & Migration'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isBn
                      ? 'Admin → System → General & SEO মেনু থেকে "Export Backup JSON" বাটনে ক্লিক করে পুরো ওয়েবসাইট, CRM, HRM, স্টক এবং সেটিংসের ব্যাকআপ ডাউনলোড করতে পারবেন। পরবর্তীতে "Import Backup" (Super Admin) দিয়ে তা আবার রিস্টোর করা যাবে।'
                      : 'Navigate to Admin → System → General & SEO and click "Export Backup JSON" to download your pages, theme, CRM deals, invoices, and inventory as a portable JSON snapshot. Super Admins can restore any snapshot via "Import Backup".'}
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-950">
                    {isBn ? 'নিরাপদ মেইনটেন্যান্স মোড' : 'Safe Maintenance Mode'}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isBn
                      ? 'কাজ বা আপডেট চলাকালীন Admin → CMS Builder → Theme & Mode থেকে "Maintenance Mode" অন করলে ভিজিটররা সুন্দর নোটিশ দেখতে পাবে। কিন্তু আপনার অ্যাডমিন প্যানেল (/admin) সবসময় খোলা থাকবে।'
                      : 'Enable Maintenance Mode under Admin → CMS Builder → Theme & Mode whenever updating content or pricing. Public visitors see your custom notice while /admin remains reachable for your team.'}
                  </p>
                </div>
              </div>
            </section>

            {/* Section 6: Security & Licensing */}
            <section id="docs-security" className="scroll-mt-24 pt-8 border-t border-slate-200 space-y-5">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
                  {isBn ? '৬. সিকিউরিটি ও লাইসেন্স সুরক্ষা' : '6. Security Hardening & Domain Licensing'}
                </h2>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="divide-y divide-slate-100 text-xs">
                  {[
                    {
                      label: isBn ? 'পাসওয়ার্ড এনক্রিপশন' : 'Password Hashing',
                      val: 'crypto.scryptSync + 16-byte random salt + timingSafeEqual'
                    },
                    {
                      label: isBn ? 'অ্যাডমিন সেশন মেয়াদ' : 'Admin Session TTL',
                      val: '8 Hours (configurable via SESSION_TTL_HOURS in .env)'
                    },
                    {
                      label: isBn ? 'ব্রুট-ফোর্স ও স্প্যাম সুরক্ষা' : 'Rate Limiters',
                      val: 'Login (12 req / 15m) · Installer (40 req / 15m) · Forms (25 req / 10m)'
                    },
                    {
                      label: isBn ? 'CSRF ও অরিজিন প্রোটেকশন' : 'Same-Origin Guard',
                      val: 'Verifies Origin matches Host / X-Forwarded-Host on all /api/admin mutations'
                    },
                    {
                      label: isBn ? 'রোল ভিত্তিক অ্যাক্সেস (RBAC)' : 'Super Admin RBAC',
                      val: 'Staff management, backup import & factory reset restricted to super_user: true'
                    },
                    {
                      label: isBn ? 'ডোমেইন লাইসেন্স ভেরিফিকেশন' : 'Domain Lock',
                      val: 'Offline Ed25519 signature check via server/vendor-public.pem → data/install.lock.json'
                    }
                  ].map((row) => (
                    <div key={row.label} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="font-semibold text-slate-950">{row.label}</span>
                      <span className="font-mono text-slate-600">{row.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 7: Troubleshooting Guide */}
            <section id="docs-troubleshooting" className="scroll-mt-24 pt-8 border-t border-slate-200 space-y-5">
              <div className="flex items-center gap-2.5">
                <Wrench className="w-5 h-5 text-blue-600 shrink-0" />
                <h2 className="text-2xl font-bold text-slate-950 tracking-tight">
                  {isBn ? '৭. সমস্যা ও সমাধান (Troubleshooting Playbook)' : '7. Troubleshooting & Problem-Solving Playbook'}
                </h2>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {isBn
                  ? 'হোস্টিং সেটআপ, ডাটাবেস কানেকশন, পাসওয়ার্ড রিকভারি বা প্রক্সি জনিত যেকোনো সমস্যা হলে নিচের সমাধানগুলো অনুসরণ করুন:'
                  : 'Click any issue below to view its root cause and exact resolution steps.'}
              </p>

              {filteredTroubleshoot.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
                  {isBn ? 'এই কিওয়ার্ডে কোনো সমস্যা পাওয়া যায়নি।' : 'No troubleshooting entries match your search query.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTroubleshoot.map((item) => {
                    const isOpen = openTroubleshootId === item.id;
                    return (
                      <div key={item.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setOpenTroubleshootId(isOpen ? '' : item.id)}
                          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono tabular-nums text-xs font-semibold text-blue-700 shrink-0">
                              {item.code}
                            </span>
                            <span className="text-sm font-semibold text-slate-950">
                              {isBn ? item.symptomBn : item.symptomEn}
                            </span>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3 text-xs">
                            <div className="text-slate-600">
                              <span className="font-semibold text-slate-900">
                                {isBn ? 'মূল কারণ: ' : 'Root Cause: '}
                              </span>
                              <span>{isBn ? item.causeBn : item.causeEn}</span>
                            </div>

                            <div className="space-y-1.5">
                              <div className="font-semibold text-slate-900">
                                {isBn ? 'সমাধান করার ধাপ:' : 'How to Fix:'}
                              </div>
                              <ol className="list-decimal list-inside space-y-1 text-slate-700 leading-relaxed">
                                {(isBn ? item.fixBn : item.fixEn).map((step) => (
                                  <li key={step}>{step}</li>
                                ))}
                              </ol>
                            </div>

                            {item.snippet && (
                              <div className="relative rounded-lg bg-slate-950 text-slate-100 p-3.5 font-mono text-xs overflow-x-auto">
                                <button
                                  type="button"
                                  onClick={() => handleCopy(item.id, item.snippet!)}
                                  className="absolute right-2.5 top-2.5 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                >
                                  {copiedId === item.id ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                  <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                                </button>
                                <pre>{item.snippet}</pre>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Bottom Support Escalation Strip */}
              <div className="bg-slate-950 text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-bold">
                    {isBn ? 'এখনও ডোমেইন বা লাইসেন্স নিয়ে সাহায্যের প্রয়োজন?' : 'Need Domain Re-issue or Server Deployment Help?'}
                  </div>
                  <p className="text-xs text-slate-400">
                    {isBn
                      ? 'ডোমেইন ট্রান্সফার, লাইসেন্স রিনিউ বা কাস্টম ইনস্টলেশন সাপোর্টের জন্য আমাদের টিমের সাথে যোগাযোগ করুন।'
                      : 'Reach out to our licensing and engineering team for domain transfers or managed hosting onboarding.'}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenQuote('Deployment & License Support')}
                    className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {isBn ? 'সাপোর্ট রিকোয়েস্ট পাঠান' : 'Contact Support'}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
