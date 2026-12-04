# Workshop iT — Complete Commercial Buyer Guide, Setup Manual & Troubleshooting Handbook

Welcome to **Workshop iT**, an all-in-one Enterprise ERP, Business Management Suite, Multi-Demo Agency Website, and Headless-Ready CMS designed for agencies, startups, SaaS founders, consultancies, and commercial enterprises.

This handbook explains how to deploy Workshop iT on your own domain and hosting server, where every CMS and ERP option lives, how backups and security work, and how to solve common hosting or configuration problems quickly.

---

## Table of Contents

1. [Package Contents & Architecture](#1-package-contents--architecture)
2. [Domain & Hosting Setup Guide (Step-by-Step)](#2-domain--hosting-setup-guide-step-by-step)
3. [4-Step Domain Installer & Activation Wizard](#3-4-step-domain-installer--activation-wizard)
4. [Complete Admin CMS & ERP Module Map (Where Everything Lives)](#4-complete-admin-cms--erp-module-map-where-everything-lives)
5. [Public Website, 20 Homepages & Theme Controls](#5-public-website-20-homepages--theme-controls)
6. [Database, Backups & Maintenance Operations](#6-database-backups--maintenance-operations)
7. [Security Architecture & Access Control](#7-security-architecture--access-control)
8. [Troubleshooting & Problem-Solving Playbook](#8-troubleshooting--problem-solving-playbook)
9. [সংক্ষিপ্ত বাংলা গাইড (Quick Bengali Summary)](#9-সংক্ষিপ্ত-বাংলা-গাইড-quick-bengali-summary)

---

## 1. Package Contents & Architecture

Workshop iT runs as a unified full-stack TypeScript application:
- **Backend Server (`server.ts`)**: Express API server + Vite SSR/SPA static delivery, session authentication, rate limiting, license verification, and persistent storage.
- **Frontend Application (`src/`)**: React 19 + TypeScript + Tailwind CSS storefront, 20 industry homepage layouts, 20 inner page categories, `/docs` documentation center, `/admin` ERP & CMS portal, and the automatic first-run `/install` wizard.
- **Public Verification Key (`server/vendor-public.pem`)**: Ed25519 public key used to verify your vendor-issued Activation Key offline without phoning external servers.
- **Apache Proxy Template (`public/.htaccess`)**: Rewrite & proxy configuration for Apache/cPanel environments.
- **Runtime Data Directory (`/data`)**: Automatically created on first run to store:
  - `data/install.lock.json` — Domain activation & installation lock file.
  - `data/db-config.json` — Database connection settings (`0600` file mode).
  - `data/workshop-cms.json` — Local persistent CMS & ERP datastore.
  - `data/workshop_it_schema.sql` — Generated PostgreSQL or MySQL/MariaDB schema DDL (when SQL engine is selected).

### Server Requirements
- **Node.js**: `v20.x` LTS or `v18.18+`
- **Package Manager**: `npm v9+`
- **Disk Permissions**: Read/write access on the application root and `/data` directory
- **Optional External SQL**: PostgreSQL `14+`, MySQL `8.0+`, or MariaDB `10.6+` (or use the zero-config Local Persistent Store)

---

## 2. Domain & Hosting Setup Guide (Step-by-Step)

### Step A — Upload Files to Your Server
1. Extract `workshop-it-buyer-release.zip` on your computer or directly inside your hosting file manager (`public_html`, `/var/www/workshop-it`, or your Node.js app root).
2. Ensure hidden files such as `.env.example` and `public/.htaccess` are included.

### Step B — Create `.env` Configuration
Copy `.env.example` to `.env` in your application root:

```env
PORT=3000
NODE_ENV=production
SESSION_TTL_HOURS=8
```

- Change `PORT` only if your hosting panel assigns a custom Node port.
- **Important**: Never invent or paste private vendor signing keys into `.env`.

### Step C — Install Dependencies & Build Production Bundle
Run these commands inside your application directory via SSH or your hosting terminal:

```bash
npm install
npm run build
npm start
```

For VPS / Ubuntu / Debian production servers, keep the server running permanently with **PM2**:

```bash
npm install -g pm2
pm2 start npm --name "workshop-it" -- start
pm2 save
pm2 startup
```

### Step D — Connect Your Domain (Nginx / cPanel / Apache / Cloudflare)

#### Option 1: Nginx Reverse Proxy (VPS / CloudPanel / CyberPanel)
Forward `Host`, `X-Forwarded-Host`, and `X-Forwarded-Proto` headers so domain license checks and same-origin admin security match your live domain:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable HTTPS with Certbot (`certbot --nginx -d yourdomain.com -d www.yourdomain.com`).

#### Option 2: cPanel "Setup Node.js App"
1. Open **cPanel → Software → Setup Node.js App → Create Application**.
2. Set **Node.js version** to `20.x`.
3. Set **Application mode** to `Production`.
4. Set **Application root** to the uploaded folder (e.g., `workshop-it`).
5. Set **Application URL** to your domain (`yourdomain.com`).
6. Set **Application startup file** to `server.ts` (or run `npm run build` and use `node_modules/.bin/tsx server.ts`).
7. Click **Run NPM Install**, run `npm run build` in cPanel Terminal, then **Restart** the app.

---

## 3. 4-Step Domain Installer & Activation Wizard

Once your server is running, open `https://yourdomain.com` in any browser. Because `data/install.lock.json` does not exist on a fresh package, the **Domain Installer Wizard** opens automatically:

1. **Step 1 — Server & Domain Preflight**:
   - Checks Node.js runtime version, confirms `/data` directory is writable, and displays the detected domain (`yourdomain.com`).
2. **Step 2 — Script Activation Key Verification**:
   - Paste the **Ed25519 Signed Activation Key** (`WSIT-...`) provided by the vendor for your domain (or wildcard `*` license).
   - Click **Verify Activation Key**. The key is validated locally against `server/vendor-public.pem`.
3. **Step 3 — Database Configuration**:
   - **Local Persistent Store (Default)**: Zero configuration. Stores data safely in `data/workshop-cms.json`. Ideal for instant launch on shared or Node hosting.
   - **PostgreSQL / MySQL / MariaDB**: Enter Host, Port (`5432` or `3306`), Database Name, Username, Password, and Table Prefix (e.g., `wsit_`). Click **Test Database Connection** to verify live network reachability. The installer also writes a clean SQL DDL file at `data/workshop_it_schema.sql`.
4. **Step 4 — Brand & Super Administrator Setup**:
   - Enter your **Brand Name**, **SEO Site Title**, **Contact Email**, and **Currency**.
   - Choose **Dataset Mode**:
     - `Demo Dataset (Recommended)`: Preloads 20 homepages, inner pages, sample ERP deals, inventory, invoices, and HR records so you can customize everything immediately.
     - `Clean Blank Slate`: Installs only your CMS page templates and starts CRM/ERP tables empty.
   - Create your **Super Admin** username, email, and password (minimum 8 characters).
   - Click **Complete Domain Installation**. The system creates `data/install.lock.json` and logs you directly into `/admin`.

---

## 4. Complete Admin CMS & ERP Module Map (Where Everything Lives)

Access the management console anytime at **`https://yourdomain.com/admin`**.

### Overview
| Module | Sidebar Path | Purpose & Key Actions |
|---|---|---|
| **ERP Executive Desk** | `Overview → ERP Executive Desk` | Real-time KPI summary, monthly cashflow chart, CRM weighted pipeline, low-stock warnings, pending leave/invoice counts, and quick ERP shortcuts. |

### ERP & Operations (9 Full Modules)
| Module | Sidebar Path | Where Options Live & What You Can Do |
|---|---|---|
| **CRM Pipeline** | `ERP & Operations → CRM Pipeline` | Add/edit deals, move deals across `Qualification → Proposal → Negotiation → Closed Won / Lost`, track deal probabilities, and log call/meeting/email activities inside each deal. |
| **HRM & Payroll** | `ERP & Operations → HRM & Payroll` | Manage employee directory, salaries, and performance ratings; approve/reject employee leave requests; record daily attendance check-ins; run monthly payroll cycles. |
| **Accounting & Billing** | `ERP & Operations → Accounting & Billing` | Record `Income` and `Expense` transactions in the General Ledger, issue client invoices, toggle invoice statuses (`Draft`, `Sent`, `Paid`, `Overdue`), and export CSV statements. |
| **Inventory & Stock** | `ERP & Operations → Inventory & Stock` | Manage SKUs, warehouse locations, unit cost vs. selling price, reorder thresholds, and manual stock-in / stock-out adjustments. |
| **POS & Sales** | `ERP & Operations → POS & Sales` | Build multi-item carts across `POS`, `B2B`, or `SaaS` channels with discount & tax rates. Completing an order automatically deducts stock and records ledger revenue. |
| **Purchases & Vendors** | `ERP & Operations → Purchases & Vendors` | Manage suppliers/vendors and create Purchase Orders (`Ordered → Received`). Marking a PO as `Received` automatically restocks inventory and logs expense. |
| **Projects & Daily Ops** | `ERP & Operations → Projects & Daily Ops` | Track client retainers/sprints, progress percentages, internal team Kanban/status tasks, and daily operational checklists. |
| **Customer Support** | `ERP & Operations → Customer Support` | Manage SLA tickets (`Urgent`, `High`, `Medium`, `Low`), assign agents, post public replies or internal notes, and update ticket statuses. |
| **Leads & Inbox** | `ERP & Operations → Leads & Inbox` | View incoming Quote Requests, Contact Form messages, Career Applications, and Newsletter Subscribers captured from your public site. |

### CMS Builder (8 Modules)
| Module | Sidebar Path | Where Options Live & What You Can Do |
|---|---|---|
| **Homepages** | `CMS Builder → Homepages` | Activate any of the 20 industry homepage presets as the site default, toggle active demos, customize Hero Kicker/Headline/Subheadline/CTA/Image/Sections, or build new homepage templates. |
| **Inner Pages** | `CMS Builder → Inner Pages` | Manage all 20 inner page categories (`About`, `Services`, `Solutions`, `ROI`, `Pricing`, `Security`, `Support`, `Legal`, etc.), pick active layout variants, and edit SEO meta titles/descriptions. |
| **Categories** | `CMS Builder → Categories` | Edit industry/business solution cards, metrics (`+45%`), timelines, bullet options, and target routes. |
| **Theme & Mode** | `CMS Builder → Theme & Mode` | Switch **Navigation Mode** (`Multi-Page` vs `Single-Page`), Primary/Secondary brand colors, Typography Font Pair, Footer Style (`Dark` / `Light`), Demo Switcher toggle, Sticky Header, **Maintenance Mode**, and Cookie Banner. |
| **Services & Projects** | `CMS Builder → Services & Projects` | Add, edit, or delete Service offerings and Case Study projects displayed across your public website. |
| **CMS Content** | `CMS Builder → CMS Content` | Sub-tabs for **Pricing Packages**, **Leadership Team**, **Client Testimonials**, **Insights / Blog Posts**, **FAQs**, and **Careers**. |
| **Announcements** | `CMS Builder → Announcements` | Create top notification bar announcements with custom background/text colors. |
| **Media Library** | `CMS Builder → Media Library` | Add and organize curated image URLs for reuse across CMS editors. |

### System & Administration (2 Modules)
| Module | Sidebar Path | Where Options Live & What You Can Do |
|---|---|---|
| **Users, ACL & Audit** | `System → Users, ACL & Audit` | Create/deactivate/remove staff accounts, inspect Role permissions (`Super Admin`, `Technical Manager`, `Advisory Editor`), revoke other active sessions, change your password, inspect Platform Security Hardening, and review the full System Audit Trail. |
| **General & SEO** | `System → General & SEO` | Update Brand Name, Header CTA label, Founded Year, Global SEO Title & Meta Description, Contact Email/Phone/Hours/Address, Currency (`USD`, `EUR`, `GBP`, `BDT`, `CAD`), Timezone, Google Analytics ID, Social Links, `robots.txt` indexing toggle, **Export/Import JSON Backup**, and **Reset Demo Data**. |

---

## 5. Public Website, 20 Homepages & Theme Controls

- **Live Demo Previewing**: Visitors can switch between enabled industry homepages using the **Demos** dropdown in the top navbar (unless you turn off `Show Demo Switcher` in `Theme & Mode`).
- **Multi-Page vs Single-Page Mode**:
  - `Multi-Page`: Navbar links open dedicated routes (`/services`, `/pricing`, `/projects`, `/solutions`, `/docs`, etc.).
  - `Single-Page`: Navbar links scroll smoothly to sections on the active homepage (`/`), while `/docs` and `/admin` remain directly accessible.
- **Built-In SEO Endpoints**:
  - `https://yourdomain.com/sitemap.xml` — Dynamically lists `/` and all enabled inner pages + `/docs`.
  - `https://yourdomain.com/robots.txt` — Respects your search indexing toggle in `General & SEO`.

---

## 6. Database, Backups & Maintenance Operations

### Creating & Restoring Full Backups
1. Go to **`/admin → System → General & SEO`**.
2. Scroll to **Full Platform Backup & Restore**.
3. Click **Export Backup JSON** to download a complete snapshot (`workshop-cms-backup-YYYY-MM-DD.json`) containing all pages, settings, CRM, HRM, inventory, invoices, and logs (excluding password hashes for security).
4. To restore on the same server or migrate data to another domain, click **Import Backup** (Super Admin only) and select your `.json` file.

### Enabling Maintenance Mode Safely
1. Go to **`/admin → CMS Builder → Theme & Mode`**.
2. Toggle **Maintenance Mode** ON and customize the maintenance title & message.
3. Public visitors see a branded maintenance screen, while **`/admin`** remains accessible so administrators can log in and turn Maintenance Mode off anytime.

---

## 7. Security Architecture & Access Control

- **Password Hashing**: Every admin/staff credential is hashed using `crypto.scryptSync` with a unique 16-byte random salt and verified with `crypto.timingSafeEqual`.
- **Session Expiration**: Tokens expire automatically after `SESSION_TTL_HOURS` (default `8` hours). Super Admins can invalidate all other active logins with **Revoke Other Sessions**.
- **Same-Origin CSRF Guard**: All `POST`, `PUT`, `PATCH`, and `DELETE` requests to `/api/admin/*` verify that the `Origin` header matches the live `Host` / `X-Forwarded-Host`.
- **Rate Limiting**: Brute-force throttling protects `/api/admin/login` (12 attempts / 15 min), `/api/install/*` (40 requests / 15 min), and public lead forms (25 submissions / 10 min).
- **Super Admin RBAC**: Staff creation/deletion, backup import, factory demo reset, and session revocation are restricted strictly to `super_user: true` accounts.

---

## 8. Troubleshooting & Problem-Solving Playbook

### Problem 1: Site opens the live homepage instead of the Installer Wizard on a new hosting server
- **Cause**: A leftover `data/install.lock.json` file was accidentally uploaded to the server.
- **Fix**: Delete `data/install.lock.json` from the server and reload `https://yourdomain.com`.

### Problem 2: `"Cross-origin administrative mutation blocked"` (`403` error when signing in or saving in `/admin`)
- **Cause**: Your Nginx/Apache reverse proxy is not forwarding the browser's `Host` header, so Express sees `localhost:3000` while the browser sends `Origin: https://yourdomain.com`.
- **Fix**: Add these two directives to your Nginx location block (or Apache VirtualHost):
  ```nginx
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;
  ```
  Then reload Nginx (`systemctl reload nginx`).

### Problem 3: `"License is bound to X, cannot activate on Y"` during installation
- **Cause**: Your Activation Key was issued for a specific domain, and your proxy either altered the `Host` header or you are installing on a different domain/subdomain.
- **Fix**:
  1. Ensure `Host` forwarding is configured as shown in Problem 2.
  2. Note that `www.yourdomain.com` and `yourdomain.com` are normalized automatically, but `staging.yourdomain.com` counts as a separate subdomain unless you hold a wildcard (`*`) license. Contact the vendor if you need your license re-issued for a new domain.

### Problem 4: PostgreSQL or MySQL `"Unable to connect"` / `"Connection timed out"` in Installer Step 3
- **Cause**: Wrong host/port, firewall blocking `3306`/`5432`, or database server not listening on TCP.
- **Fix**:
  1. Try `127.0.0.1` instead of `localhost` if your DB runs on the same VPS.
  2. Verify the database service is active (`systemctl status mysql` or `postgresql`) and that remote/local firewall allows TCP connections on that port.
  3. For quick setup without external SQL latency, choose **Local Persistent Store** in Step 3—you can still download and inspect `data/workshop_it_schema.sql` anytime.

### Problem 5: Page Not Found (`404`) when refreshing `/admin`, `/docs`, `/pricing`, or `/services`
- **Cause**: A web server (Apache/Nginx) is trying to serve static files directly instead of routing requests through Node.js (`server.ts`), or `npm run build` was not executed before `npm start`.
- **Fix**:
  1. Run `npm run build` so `dist/index.html` exists.
  2. Ensure all non-static HTTP traffic proxies to `http://127.0.0.1:3000` (`server.ts` handles all SPA routes natively).

### Problem 6: Forgot Super Admin Password or Locked Out (`429 Too many sign-in attempts`)
- **Cause**: Repeated wrong passwords triggered the 15-minute IP rate limit, or the Super Admin password was forgotten.
- **Fix**:
  1. Wait 15 minutes (or restart the Node.js process to reset the in-memory limiter).
  2. To reset access cleanly, temporarily add `ADMIN_PASSCODE=TempStrongPass2026` to `.env`, restart the Node server, sign into `/admin` with username `admin` and that temporary password, immediately set a new permanent password in **`Users, ACL & Audit`**, and then **remove `ADMIN_PASSCODE`** from `.env` and restart again.

### Problem 7: Changes in Admin Panel aren't persisting or Installer says `"Data directory is not writable"`
- **Cause**: The OS user running Node.js lacks write permissions on `/data`.
- **Fix**: Run:
  ```bash
  mkdir -p data
  chmod 755 data
  chown -R $USER:$USER data
  ```

### Problem 8: Server fails to start with `EADDRINUSE` (Port 3000 already in use)
- **Cause**: Another process or previous Node instance is still occupying port `3000`.
- **Fix**: Stop the older process (`pm2 delete all` or `fuser -k 3000/tcp`) or set a different `PORT` in `.env` and update your Nginx `proxy_pass` port to match.

### Problem 9: Stuck in Maintenance Mode
- **Cause**: Maintenance Mode was turned ON and you closed `/admin`.
- **Fix**: Navigate directly to **`https://yourdomain.com/admin`** (the admin route always bypasses Maintenance Mode), sign in, go to **`CMS Builder → Theme & Mode`**, and toggle **Maintenance Mode** OFF.

---

## 9. সংক্ষিপ্ত বাংলা গাইড (Quick Bengali Summary)

**১. হোস্টিং ও ডোমেইন সেটআপ করার নিয়ম:**
1. আপনার হোস্টিং সার্ভারে (`public_html` বা Node অ্যাপ ফোল্ডারে) স্ক্রিপ্টের সব ফাইল আপলোড করুন।
2. `.env.example` কপি করে `.env` ফাইল তৈরি করুন (`PORT=3000`, `NODE_ENV=production`)।
3. টার্মিনালে গিয়ে পর্যায়ক্রমে চালান: `npm install` → `npm run build` → `npm start` (VPS হলে `pm2` ব্যবহার করুন)।
4. ডোমেইন দিয়ে ব্রাউজারে ওপেন করলেই অটোমেটিক **4-Step Installer Wizard** চালু হবে। সেখানে আপনার **Activation Key** দিন, **ডাটাবেস** (`Local Store` বা `PostgreSQL / MySQL`) সেটআপ করুন এবং **Super Admin** অ্যাকাউন্ট তৈরি করে ইনস্টলেশন সম্পন্ন করুন।

**২. অ্যাডমিন প্যানেলে কোন অপশন কোথায় পাবেন (`/admin`):**
- **ব্যবসায়িক রিপোর্ট ও ওভারভিউ:** `ERP Executive Desk`
- **সেলস ও ক্লায়েন্ট ডিল:** `CRM Pipeline`
- **কর্মচারী, ছুটি ও বেতন:** `HRM & Payroll`
- **আয়-ব্যয়, লেজার ও ইনভয়েস:** `Accounting & Billing`
- **স্টক ও প্রোডাক্ট ম্যানেজমেন্ট:** `Inventory & Stock`
- **দোকান/অনলাইন অর্ডার ও বিলিং:** `POS & Sales`
- **সাপ্লায়ার ও পারচেজ অর্ডার:** `Purchases & Vendors`
- **প্রজেক্ট ও প্রতিদিনের কাজ:** `Projects & Daily Ops`
- **সাপোর্ট টিকেট ও কাস্টমার কেয়ার:** `Customer Support`
- **ওয়েবসাইটের ২০টি হোমপেজ ও ডিজাইন পরিবর্তন:** `Homepages`, `Inner Pages`, `Theme & Mode`
- **সার্ভিস, প্রজেক্ট, প্রাইসিং, টিম, ব্লগ ও FAQ:** `Services & Projects` ও `CMS Content`
- **ইউজার পারমিশন, পাসওয়ার্ড পরিবর্তন ও অডিট লগ:** `Users, ACL & Audit`
- **ব্র্যান্ড নাম, SEO, কারেন্সি, ব্যাকআপ নেওয়া ও রিস্টোর:** `General & SEO`

**৩. যেকোনো সমস্যায় দ্রুত সমাধান:**
- **ইনস্টলার না এলে:** সার্ভারের `data/install.lock.json` ফাইল থাকলে ডিলিট করে পেজ রিলোড দিন।
- **`Cross-origin blocked (403)` এলে:** Nginx/Apache প্রক্সিতে অবশ্যই `Host` এবং `X-Forwarded-Host` হেডার ফরওয়ার্ড করুন।
- **পাসওয়ার্ড ভুলে গেলে:** `.env` ফাইলে সাময়িকভাবে `ADMIN_PASSCODE=নতুনপাসওয়ার্ড` দিয়ে সার্ভার রিস্টার্ট করে লগইন করুন, এরপর `Users, ACL & Audit` থেকে স্থায়ী পাসওয়ার্ড পরিবর্তন করে `.env` থেকে লাইনটি মুছে ফেলুন।
- **ডাটা সেভ না হলে:** `/data` ফোল্ডারে রাইট পারমিশন (`chmod 755 data`) আছে কিনা চেক করুন।
- **মেইনটেন্যান্স মোডে আটকে গেলে:** সরাসরি `yourdomain.com/admin` লিংকে গিয়ে লগইন করে `Theme & Mode` থেকে মেইনটেন্যান্স মোড বন্ধ করুন।
