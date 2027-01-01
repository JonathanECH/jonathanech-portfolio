import { technologies } from '@/data/portfolio'
import type {
  ContactChannel,
  PortfolioContent,
  Profile,
  Project,
  TechFilterOption,
} from '@/types/portfolio'

const techFilterOptions: readonly TechFilterOption[] = [
  { value: 'all', label: 'ALL' },
  { value: 'frontend', label: 'FRONTEND' },
  { value: 'backend', label: 'BACKEND & RUNTIMES' },
  { value: 'database', label: 'DATABASES & ORM' },
  { value: 'devops', label: 'DEVOPS & TOOLS' },
]

const projects: readonly Project[] = [
  {
    slug: 'tilyshop-inventory',
    name: 'TilyShop Inventory',
    sector: 'STOCK AUDIT',
    title: 'TILYSHOP',
    titleHighlight: 'INVENTORY',
    year: '2026',
    updatedAt: '2026-11-10',
    status: 'IN PRODUCTION',
    summary:
      'Offline-first inventory system for retail POS: client-side effective stock calculation, atomic batch traceability and transactional synchronization.',
    metaDescription:
      'Offline-first inventory system for retail POS: effective stock, traceable batches and transactional synchronization.',
    problem:
      'Retail POS points with unstable connectivity and overselling risks across concurrent terminals. The previous setup lacked atomicity and audit trails for stock adjustments.',
    techTags: ['Vue 3', 'TypeScript', 'Node.js', 'PostgreSQL', 'Pinia', 'Tailwind CSS'],
    role: 'Full-Stack Developer (Frontend, Backend & Database Architecture)',
    client: 'Confecciones TilyShop',
    duration: '6 Weeks // October 2026 – November 2026',
    stackKey: 'Vue 3 • Node.js • PostgreSQL',
    links: {
      demo: 'https://tilyshop-inventory.vercel.app/',
      whitepaper: '/docs/tilyshop-whitepaper.pdf',
    },
    liveHost: 'tilyshop-inventory.vercel.app',
    accent: '#00E5FF',
    galleryDescription:
      'Real interfaces from the operational flow: overview panel, inventory administration, sales history and profile security.',
    gallery: [
      {
        id: 'dashboard',
        title: 'Overview Panel & Sales',
        caption:
          'Unit summary, pending orders and quick sale registration from a single view.',
        path: 'dashboard',
        badges: ['Operations Summary', 'Sale Entry', 'Stock'],
        image: '/projects/tilyshop-inventory/dashboard-tilyshop-inventory.webp',
        alt: 'TilyShop overview panel with unit metrics, pending orders and sale registration',
      },
      {
        id: 'admin',
        title: 'Inventory Administration',
        caption:
          'Catalogue with filters by institution, name, color and size; per-product editing and deletion.',
        path: 'admin/inventory',
        badges: ['Catalogue', 'Filters', 'Sizes'],
        image: '/projects/tilyshop-inventory/admin-tilyshop-inventory.webp',
        alt: 'Inventory administration table with filters by institution, color and size',
      },
      {
        id: 'sales',
        title: 'Sales Log & History',
        caption:
          'Filters by date range, garment and seller, with unit and revenue totals.',
        path: 'sales',
        badges: ['Sales', 'Filters', 'Totals'],
        image: '/projects/tilyshop-inventory/ventas-tilyshop-inventory.webp',
        alt: 'Sales history with filters by date, garment and seller',
      },
      {
        id: 'profile',
        title: 'Profile & Security',
        caption: 'Credential management and password change with client-side validation.',
        path: 'profile',
        badges: ['Profile', 'Security', 'Credentials'],
        image: '/projects/tilyshop-inventory/perfil-tilyshop-inventory.webp',
        alt: 'Profile screen with a password change form',
      },
    ],
    challenge: {
      intro:
        'Before the redesign, inventory aggregated stock by reference and ignored granularity by size, color and batch. Each terminal wrote independently to the same row, with no optimistic locking and no single source of truth.',
      findings: [
        'Stock aggregated by reference: without granularity by size, color or batch, physical and digital inventory diverged silently.',
        'Non-atomic writes: two terminals could sell the same unit and overwrite stock without locking or reconciliation.',
        'N+1 reads and missing composite indexes: the telemetry panel took up to 4,820 ms to respond.',
      ],
    },
    audit: {
      diagnosis:
        'The previous inventory reconciled stock through manual processes and non-atomic writes. Batches were grouped by reference, without size granularity, and concurrent operations overwrote stock without optimistic locking.',
      resolution:
        'The data model was redesigned with atomic batches per SKU and size, an immutable transactional ledger and an offline-first reactive layer with optimistic locks. Critical queries were indexed and N+1 reads were eliminated.',
      badge: 'VERIFIED ARCHITECTURE',
    },
    modules: [
      {
        code: 'MOD-A',
        title: 'Reactivity',
        subtitle: 'Reactive Layer with Vue 3 & Composition API',
        description:
          'Decoupled components, derived state and surgical watchers for live telemetry without unnecessary re-renders.',
        points: [
          'Domain-typed composables',
          'Derived state without duplication',
          'Lazy views with Suspense',
        ],
        icon: 'reactivity',
      },
      {
        code: 'MOD-B',
        title: 'Global State',
        subtitle: 'Predictable State Management with Pinia',
        description:
          'Domain stores with offline-first persistence and optimistic locks for concurrent warehouse operations.',
        points: [
          'Offline-first with sync queue',
          'Optimistic locks per SKU and batch',
          'Devtools and action traceability',
        ],
        icon: 'state',
      },
      {
        code: 'MOD-C',
        title: 'Persistence',
        subtitle: 'Transactional Integrity & Database',
        description:
          'PostgreSQL in strict ACID mode, versioned migrations and constraints that make silent mismatches impossible.',
        points: [
          'ACID transactions per movement',
          'Composite indexes and query tuning',
          'Reproducible migrations and seeds',
        ],
        icon: 'database',
      },
    ],
  },
  {
    slug: 'clima-vue',
    name: 'Clima Vue',
    sector: 'WEATHER API',
    title: 'CLIMA',
    titleHighlight: 'VUE',
    year: '2026',
    updatedAt: '2026-11-13',
    status: 'DEPLOYED',
    summary:
      'Real-time weather web app: city autocomplete with the Geocoding API, validated GPS geolocation, local search history and explicit error handling on top of OpenWeatherMap data.',
    metaDescription:
      'Weather app built with Vue 3: city autocomplete, validated GPS, local history and explicit errors on OpenWeatherMap data.',
    problem:
      'Weather lookup required typing the exact city name, with no suggestions, location validation or history; network or permission errors left the interface without a useful response.',
    techTags: ['Vue 3', 'JavaScript', 'Vite', 'Tailwind CSS', 'Axios', 'OpenWeatherMap'],
    role: 'Frontend Developer',
    client: 'Personal Project',
    duration: 'Personal Project // 2026',
    stackKey: 'Vue 3 • Vite • OpenWeatherMap',
    links: {
      demo: 'https://clima-vue-vert.vercel.app/',
      repo: 'https://github.com/JonathanECH/clima-vue',
    },
    liveHost: 'clima-vue-vert.vercel.app',
    accent: '#38BDF8',
    galleryDescription:
      'Main interface, city autocomplete and mobile view of the weather lookup flow.',
    gallery: [
      {
        id: 'home',
        title: 'Current Weather',
        caption:
          'Temperature, description, humidity, feels-like, min/max and wind in a single view.',
        path: 'home',
        badges: ['Current Weather', 'OpenWeatherMap', 'Glassmorphism'],
        image: '/projects/clima-vue/home-clima-vue.webp',
        alt: 'Clima Vue main view with current temperature and weather metrics',
      },
      {
        id: 'search',
        title: 'Search & Autocomplete',
        caption:
          'Real-time suggestions by city, region and country with a 350 ms debounce.',
        path: 'search',
        badges: ['Geocoding', '350 ms Debounce', 'History'],
        image: '/projects/clima-vue/search-clima-vue.webp',
        alt: 'City autocomplete with suggestions by region and country',
      },
      {
        id: 'mobile',
        title: 'Responsive Mobile View',
        caption:
          'Adaptive layout with form, weather cards and error states on small screens.',
        path: 'mobile',
        badges: ['Responsive', 'Mobile First', 'Error States'],
        image: '/projects/clima-vue/mobile-clima-vue.webp',
        alt: 'Clima Vue mobile view with form and weather cards',
      },
    ],
    challenge: {
      intro:
        'The first version resolved search with a direct free-text request. Without debounce or validation, ambiguous names produced inconsistent results and every interaction could trigger multiple API calls.',
      findings: [
        'Free-text search without autocomplete: ambiguous names and unsupported countries produced inconsistent results.',
        'Unvalidated geolocation: invalid or unsupported coordinates filled the location without checking the reverse geocoding result.',
        'Silent errors and scattered state: city not found, permission denied, timeout or lack of browser support left the UI without a clear message or reusable history.',
      ],
    },
    audit: {
      diagnosis:
        'Lookups were made with a direct request by city name, with no debounce, no suggestions and no validation of the GPS-derived location. Loading, error and history state lived scattered across components.',
      resolution:
        'The flow was centralized in the useClima composable: a 350 ms debounce for autocomplete, OpenWeatherMap Geocoding and current weather via Axios, reverse geocoding to validate GPS, localStorage history (max 5) and explicit messages for every error scenario.',
      badge: 'VERIFIED API & UX',
    },
    modules: [
      {
        code: 'MOD-A',
        title: 'Reactivity',
        subtitle: 'Reactive Layer with Vue 3 & Composition API',
        description:
          'The useClima composable centralizes search, loading, error and current weather; the UI only consumes derived state and avoids duplicate requests.',
        points: [
          'UseClima composable with clear responsibility',
          '350 ms debounce on autocomplete',
          'Explicit loading and error state',
        ],
        icon: 'reactivity',
      },
      {
        code: 'MOD-B',
        title: 'API Integration',
        subtitle: 'OpenWeatherMap Current Weather & Geocoding',
        description:
          'Axios requests against the weather and geocoding APIs, with reverse geocoding to validate the GPS location and filter supported countries.',
        points: [
          'Current Weather + Geocoding',
          'Reverse geocoding for GPS',
          'Supported-country validation',
        ],
        icon: 'state',
      },
      {
        code: 'MOD-C',
        title: 'Local Persistence',
        subtitle: 'History and Client-Side Privacy',
        description:
          'History of the last five searches in localStorage, with no backend and no coordinates stored on a server.',
        points: [
          'History capped at 5 searches',
          'LocalStorage as the only persistence',
          'GPS processed only in the browser',
        ],
        icon: 'database',
      },
    ],
  },
  {
    slug: 'gestion-medica',
    name: 'Clínica Razetti',
    sector: 'HOSPITAL MANAGEMENT',
    title: 'CLÍNICA',
    titleHighlight: 'RAZETTI',
    year: '2026',
    updatedAt: '2026-11-10',
    status: 'CASE STUDY',
    summary:
      'Full-stack hospital management application for patients, specialists, clinical schedules and reports: reactive architecture with Angular 19 Signals, strict RBAC security and PDF medical records.',
    metaDescription:
      'Hospital platform with Angular 19 Signals: clinical schedules, PDF records and audited role-based access.',
    problem:
      'Fragmented workflow across paper records and isolated schedules; risk of IDOR vulnerabilities in clinical data and need for strict role-based access control and medical auditing.',
    techTags: ['Angular 19', 'TypeScript', 'Node.js', 'PostgreSQL', 'SCSS'],
    role: 'Frontend Developer & UI Architecture (Signals)',
    client: 'Hospital Management / Clínica Razetti',
    duration: '8 Weeks // April 2, 2026 – May 28, 2026',
    stackKey: 'Angular • TypeScript • PostgreSQL',
    links: {
      repo: 'https://github.com/JonathanECH',
    },
    liveHost: 'razetti.hospital',
    accent: 'var(--ech-razetti-accent)',
    galleryDescription:
      'Real interfaces from the hospital workflow: admin dashboard, specialist and schedule management, dynamic patient registration, clinical reports hub and secure authentication.',
    gallery: [
      {
        id: 'dashboard',
        title: 'Admin Dashboard',
        caption:
          'Central dashboard with hospital metrics, modular navigation and clinical activity monitoring.',
        path: 'dashboard',
        badges: ['Overview', 'Metrics', 'Hospital'],
        image: '/projects/clinica-razetti/dashboard-clinica-razetti.webp',
        alt: 'Clínica Razetti admin dashboard with hospital metrics and direct navigation',
      },
      {
        id: 'pacientes',
        title: 'Patient Registration & Records',
        caption:
          'Dynamic dual-mode form (create/edit), real-time reactive validation and input sanitization.',
        path: 'pacientes/registro',
        badges: ['Patients', 'Reactive Forms', 'Dual Mode'],
        image: '/projects/clinica-razetti/registro-paciente-clinica-razetti.webp',
        alt: 'Patient registration and edit form with reactive validations',
      },
      {
        id: 'medicos',
        title: 'Specialists & Schedule Management',
        caption:
          'Directory of clinical specialists, shift assignment, appointment quotas and availability control.',
        path: 'medicos',
        badges: ['Specialists', 'Schedules', 'Availability'],
        image: '/projects/clinica-razetti/medicos-clinica-razetti.webp',
        alt: 'Specialists directory and consultation schedule management',
      },
      {
        id: 'reportes',
        title: 'Clinical Reports & Analytics Hub',
        caption:
          'Department-segmented tabs, instant filtering with Signals and medical record export to PDF.',
        path: 'reportes',
        badges: ['PDF Reports', 'Signals', 'Analytics'],
        image: '/projects/clinica-razetti/reportes-clinica-razetti.webp',
        alt: 'Clinical reports hub with department tabs and PDF medical record export',
      },
      {
        id: 'usuarios',
        title: 'User & Role Administration',
        caption:
          'Strict RBAC access control, privilege escalation protection and logical deletion for record integrity.',
        path: 'usuarios',
        badges: ['RBAC', 'RoleGuard', 'Audit'],
        image: '/projects/clinica-razetti/usuarios-clinica-razetti.webp',
        alt: 'User and role administration module with security policies',
      },
      {
        id: 'login',
        title: 'Authentication & Secure Login',
        caption:
          'Secure login with JWT Bearer tokens, 401/403 interception, rate limiting and real-time session revocation.',
        path: 'login',
        badges: ['JWT Bearer', 'Rate Limiting', 'Security'],
        image: '/projects/clinica-razetti/login-clinica-razetti.webp',
        alt: 'Authentication and secure login screen for hospital system',
      },
    ],
    challenge: {
      intro:
        'Hospital management relied on fragmented records and manual processes with risks of double bookings and sensitive data leaks across roles without centralized auditing.',
      findings: [
        'Potential Insecure Direct Object Reference (IDOR/BOLA) risks across consultation records and orders.',
        'Privilege escalation vulnerabilities in registration flows and unauthorized role alterations.',
        'Specialist overbooking and schedule saturation due to lack of atomic slot and quota validations.',
      ],
    },
    audit: {
      diagnosis:
        'Previous clinic workflows lacked strict token-level role controls, allowed hard deletes without audit trails and had no real-time JWT token revocation when deactivating users.',
      resolution:
        'Engineered a reactive Angular 19 SPA with Signals and functional RoleGuards, backed by a Node.js/PostgreSQL API with Zod, real-time active user JWT checks and mandatory soft deletes for legal compliance.',
      badge: 'VERIFIED QA & SECURITY',
    },
    modules: [
      {
        code: 'MOD-A',
        title: 'Reactivity',
        subtitle: 'Reactive Architecture with Angular 19 Signals',
        description:
          'State management via signal(), computed() and effect() for instant filters, report tabs and counters without ChangeDetectorRef overhead.',
        points: [
          'Native Angular 19 signals',
          'Dual-mode reactive forms',
          'Centralized Toast UI and modals',
        ],
        icon: 'reactivity',
      },
      {
        code: 'MOD-B',
        title: 'Security',
        subtitle: 'RBAC Access Control & Anti-IDOR Hardening',
        description:
          'Functional RoleGuard route protection, JWT Bearer interceptor with 401/403 handling, rate limiting and real-time active session validation.',
        points: [
          'RoleGuard and 401/403 handling',
          'BOLA / IDOR endpoint protection',
          'Instant token revocation',
        ],
        icon: 'state',
      },
      {
        code: 'MOD-C',
        title: 'Persistence',
        subtitle: 'Hospital Data Integrity in PostgreSQL',
        description:
          'PostgreSQL with parameterized queries, mandatory soft deletes for medical legal history and strict payload validation via Zod schemas.',
        points: [
          'Soft deletes (estado_id)',
          'Optimized connection pooling with pg',
          'Zod schema validation against SQLi',
        ],
        icon: 'database',
      },
    ],
  },
  {
    slug: 'erp-contable',
    name: 'ERP Lubriken',
    sector: 'TRANSACTIONAL ERP',
    title: 'ERP',
    titleHighlight: 'LUBRIKEN',
    year: '2026',
    updatedAt: '2026-11-09',
    status: 'CASE STUDY',
    summary:
      'Full-stack accounting platform with double-entry bookkeeping, bank reconciliation and reproducible financial reports on a transactional database.',
    metaDescription:
      'Accounting ERP with double-entry bookkeeping, bank reconciliation and reproducible financial reports on PostgreSQL.',
    problem:
      'Accounting close depended on disconnected spreadsheets; entries were duplicated and monthly reconciliation consumed days of manual work.',
    techTags: ['Vue 3', 'Node.js', 'PostgreSQL', 'Docker'],
    role: 'Frontend Developer & Business Logic',
    client: 'Commercial Distribution / ERP Case Study',
    duration: '16 Weeks // July 2026 – November 2026',
    stackKey: 'Vue 3 • Node.js • PostgreSQL',
    links: {
      repo: 'https://github.com/JonathanECH',
    },
    liveHost: 'erp.local',
    accent: '#A78BFA',
    galleryDescription:
      'Real interfaces from the accounting ERP: financial dashboard, general ledger, inventory, suppliers, audit and login.',
    gallery: [
      {
        id: 'dashboard',
        title: 'Financial Dashboard',
        caption:
          'Revenue, expenses, profitability and main accounts for the fiscal year in real time.',
        path: 'dashboard',
        badges: ['Revenue', 'Expenses', 'Profitability'],
        image: '/projects/erp-lubriken/dashboard-ERP-lubriken.webp',
        alt: 'Financial dashboard with revenue, expenses and main accounts',
      },
      {
        id: 'accounting',
        title: 'Accounting & General Ledger',
        caption:
          'Chart of accounts, double-entry journal entries and fiscal periods in a single console.',
        path: 'accounting',
        badges: ['Double Entry', 'General Ledger', 'Periods'],
        image: '/projects/erp-lubriken/contabilidad-ERP-lubriken.webp',
        alt: 'Accounting module with general ledger and double-entry entries',
      },
      {
        id: 'inventory',
        title: 'Products & Inventory',
        caption:
          'Catalogue, stock and Kardex movements with low-stock alerts and adjustments.',
        path: 'inventory',
        badges: ['Kardex', 'Low Stock', 'Catalogue'],
        image: '/projects/erp-lubriken/inventrario-ERP-lubriken.webp',
        alt: 'Products and inventory module with stock and Kardex movements',
      },
      {
        id: 'suppliers',
        title: 'Supplier Management',
        caption: 'Supplier directory with tax ID, contacts, purchases and account status.',
        path: 'suppliers',
        badges: ['Suppliers', 'Purchases', 'Tax ID'],
        image: '/projects/erp-lubriken/proveedores-ERP-lubriken.webp',
        alt: 'Supplier management with tax ID, contacts and account status',
      },
      {
        id: 'audit',
        title: 'System Audit',
        caption: 'Access and action log per user, with IP, result and timestamp.',
        path: 'audit',
        badges: ['Audit', 'Access', 'Traceability'],
        image: '/projects/erp-lubriken/auditoria-ERP-lubriken.webp',
        alt: 'System audit log with access and actions per user',
      },
      {
        id: 'login',
        title: 'System Login',
        caption: 'Accounting panel authentication with a secure session and access control.',
        path: 'login',
        badges: ['Authentication', 'Session', 'Security'],
        image: '/projects/erp-lubriken/login-ERP-lubriken.webp',
        alt: 'Lubriken C.A. sign-in screen',
      },
    ],
    challenge: {
      intro:
        'The accounting close was assembled from spreadsheets that nobody versioned. Entries were duplicated across departments and bank reconciliation was done by hand, without a reliable audit trail.',
      findings: [
        'Duplicate entries from manual imports without idempotency.',
        'Artisanal bank reconciliation: days of work and carry-over errors.',
        'Non-reproducible reports: every close depended on whoever assembled it.',
      ],
    },
    audit: {
      diagnosis:
        'Lubriken operated with a fragmented accounting model: spreadsheets, manual imports and ad hoc reports. There was no idempotency or common audit trail between banks and the general ledger.',
      resolution:
        'A double-entry ledger with hash-based idempotency, assisted reconciliation and reports generated from the same transactional source was implemented. Docker guarantees parity between close and production environments.',
      badge: 'VERIFIED ACCOUNTING INTEGRITY',
    },
    modules: [
      {
        code: 'MOD-A',
        title: 'Reactivity',
        subtitle: 'Reactive Accounting Interface',
        description:
          'Dashboards and entries recalculated derivatively, without manual DOM mutations.',
        points: [
          'Entry and report composables',
          'Derived and memoized calculations',
          'Inline editing with validation',
        ],
        icon: 'reactivity',
      },
      {
        code: 'MOD-B',
        title: 'Global State',
        subtitle: 'Predictable State for Entries',
        description:
          'Period, draft and reconciliation stores with action history and optimistic locking.',
        points: [
          'Persistent drafts per period',
          'Optimistic locks per entry',
          'Auditable action history',
        ],
        icon: 'state',
      },
      {
        code: 'MOD-C',
        title: 'Persistence',
        subtitle: 'Double Entry & ACID Integrity',
        description:
          'PostgreSQL with balance constraints, hash idempotency and reproducible migrations.',
        points: [
          'Debit = credit constraints',
          'Idempotency by import hash',
          'Environment parity with Docker',
        ],
        icon: 'database',
      },
    ],
  },
  {
    slug: 'gestor-multisucursal',
    name: 'Gestor Multisucursal',
    sector: 'PAYMENTS & BILLING',
    title: 'MULTI-BRANCH',
    titleHighlight: 'MANAGER',
    year: '2026',
    updatedAt: '2026-12-21',
    status: 'IN DEVELOPMENT',
    summary:
      'Full-stack platform for multi-branch service billing, USD/EUR exchange rates, CSV bank reconciliation and verifiable PDF receipts.',
    metaDescription:
      'Multi-branch billing, USD/EUR exchange rates, transactional CSV reconciliation and PDF receipts with RBAC and PostgreSQL.',
    problem:
      'Operating multiple branches without strict data isolation or traceable bank reconciliation exposes teams to cross-branch leaks, stale exchange rates and duplicate approvals.',
    techTags: ['SvelteKit', 'Svelte 5', 'Express 5', 'TypeScript', 'PostgreSQL', 'Docker'],
    role: 'Full-Stack Developer (Frontend, Backend & Database)',
    client: 'Independent project',
    duration: 'December 2026',
    stackKey: 'SvelteKit • Express 5 • PostgreSQL',
    links: {
      repo: 'https://github.com/JonathanECH/gestor-multisucursal',
    },
    liveHost: 'github.com/JonathanECH/gestor-multisucursal',
    accent: 'var(--ech-multisucursal-accent)',
    galleryDescription:
      'Real desktop and mobile workflows: authentication, overview with active exchange rates, branch management and CSV bank reconciliation.',
    gallery: [
      {
        id: 'admin',
        title: 'Overview & Active Exchange Rates',
        caption:
          'Branch KPIs, USD/EUR rates with quick manual adjustment and access to the immutable rate history.',
        path: 'admin',
        badges: ['KPIs', 'USD/EUR Rates', 'Sync'],
        image: '/projects/gestor-multisucursal/admin-gestor-multisucursal.webp',
        alt: 'Multi-branch manager overview dashboard showing KPIs and active USD and EUR rates',
      },
      {
        id: 'branches',
        title: 'Branch Management & Security',
        caption:
          'Branch CRUD with search, status filters and superadmin password confirmation for critical updates.',
        path: 'admin/sucursales',
        badges: ['RBAC', 'Isolation', 'Confirmation'],
        image: '/projects/gestor-multisucursal/sucursales-gestor-multisucursal.webp',
        alt: 'Branch management table with status filters and password-protected actions',
      },
      {
        id: 'reconciliation',
        title: 'CSV Bank Reconciliation',
        caption:
          'Drag-and-drop CSV upload (up to 5 MB), discrepancy preview and transactional approval using a signed token.',
        path: 'sucursal/conciliacion',
        badges: ['CSV', 'Transactions', 'Audit'],
        image: '/projects/gestor-multisucursal/conciliacion-gestor-multisucursal.webp',
        alt: 'Bank reconciliation view with CSV dropzone and pending payments table',
      },
      {
        id: 'login',
        title: 'Encrypted Access & httpOnly Session',
        caption:
          'Unified login screen featuring a verified rate preview card and httpOnly cookie session protection.',
        path: 'login',
        badges: ['Auth', 'httpOnly', 'RBAC'],
        image: '/projects/gestor-multisucursal/login-gestor-multisucursal.webp',
        alt: 'Multi-branch manager login screen with brand overview side panel',
      },
      {
        id: 'mobile',
        title: 'Hybrid Mobile Navigation',
        caption:
          'Compact top bar, ergonomic bottom tab bar and slide-up More sheet with safe-area padding and light/dark theme.',
        path: 'admin (mobile)',
        badges: ['Mobile-First', 'Bottom Sheet', 'WCAG AA'],
        image: '/projects/gestor-multisucursal/mobile-gestor-multisucursal.webp',
        alt: 'Mobile dashboard layout with compact top bar, bottom tab bar and rate summary',
      },
    ],
    challenge: {
      intro:
        'Multi-branch operations must strictly isolate clients, services, invoices and payments per location while preventing external API outages or tampered CSV files from corrupting balances.',
      findings: [
        'Cross-branch data leak risk whenever branchId is trusted from the client or solely from JWT claims without database revalidation.',
        'Binary floating-point rounding drift and mutable exchange rates that could alter historical payment records.',
        'CSV batch approvals vulnerable to client tampering without a server-signed preview token.',
      ],
    },
    audit: {
      diagnosis:
        'A typical multi-branch setup trusts client-sent branch filters, lacks real JWT revocation and risks cent-level rounding errors when converting currencies or reconciling batches.',
      resolution:
        'Implemented backend-enforced branchScope with composite PostgreSQL foreign keys, httpOnly JWTs with token_version revocation, exact NUMERIC rounding and transactional CSV batch approvals via signed preview tokens with manual rate fallback.',
      badge: 'VERIFIED ISOLATION & SECURITY',
    },
    modules: [
      {
        code: 'MOD-A',
        title: 'Reactivity',
        subtitle: 'SvelteKit 3 & Svelte 5 (Runes) in Pure JS',
        description:
          'BFF powered by Form Actions, Fade & Lift transitions, zero-FOUC light/dark/system theming and native-like mobile navigation.',
        points: [
          'Server hooks with role guards and CSP headers',
          'Hybrid bottom bar and accessible Bottom Sheet',
          'Self-hosted fonts and WCAG AA contrast',
        ],
        icon: 'reactivity',
      },
      {
        code: 'MOD-B',
        title: 'Global State',
        subtitle: 'Security, RBAC & Reconciliation Flows',
        description:
          'Layered Express 5 + TypeScript API with Zod 4 validation, rate limiting and strict role and branch scoping.',
        points: [
          'httpOnly JWT with token_version revocation',
          'Signed token between CSV preview and approve',
          'Automatic manual fallback when rate API fails',
        ],
        icon: 'state',
      },
      {
        code: 'MOD-C',
        title: 'Persistence',
        subtitle: 'PostgreSQL 16 ACID & PDF Receipts',
        description:
          'Relational schema with composite foreign keys, immutable rate snapshots and SQL transactions for batch approvals.',
        points: [
          'Exact monetary rounding with NUMERIC(18,2)',
          'FOR UPDATE locking and atomic batch rollback',
          'Verifiable PDF receipts via pdfkit',
        ],
        icon: 'database',
      },
    ],
  },
]

const profile: Profile = {
  name: 'Jonathan Campos',
  role: 'Frontend Developer',
  headline: ['WEB DEVELOPER', 'FRONTEND ENGINEER'],
  location: 'Barquisimeto, Venezuela (UTC-4)',
  education: 'Associate Degree in Computer Science (TSU Informática • IUTEPAL)',
  bio: 'Frontend Web Developer based in Barquisimeto, Venezuela (UTC-4). I design and build reactive, accessible, high-performance interfaces with modular architecture, strict typing, and the adaptability to learn and work with any tool or framework a project calls for. I collaborate with remote and international teams, delivering measurable, well-documented, production-ready solutions.',
  bioAi:
    'I use Artificial Intelligence as a productivity multiplier: auditing accessibility, validating edge cases, documenting technical decisions and accelerating the delivery of measurable interfaces.',
  philosophyPath: '~/profile/philosophy.md',
  stats: [
    { label: 'FOCUS', value: 'FRONTEND & PWA' },
    { label: 'CORE STACK', value: 'VUE 3 + TS' },
    { label: 'TIMEZONE', value: 'UTC-4 • REMOTE' },
  ],
  performance: [
    { label: 'PERFORMANCE', value: 98 },
    { label: 'ACCESSIBILITY', value: 100 },
    { label: 'BEST PRACTICES', value: 100 },
    { label: 'SEO', value: 100 },
  ],
  environment: [
    { label: 'OS', value: 'Linux custom kernel' },
    { label: 'EDITOR', value: 'VS Code + Vim' },
    { label: 'DESIGN', value: 'Figma / Penpot' },
    { label: 'RUNTIME', value: 'Node 24 + pnpm' },
    { label: 'LANGUAGES', value: 'Spanish (Native) • English (A2, technical reading)' },
  ],
}

const contactChannels: readonly ContactChannel[] = [
  {
    id: 'email',
    label: 'DIRECT EMAIL',
    value: 'jonathancamposbusiness@gmail.com',
    href: 'mailto:jonathancamposbusiness@gmail.com',
    description: 'Reply within 24 hours.',
    icon: 'mail',
    actionLabel: 'Send email',
    copyValue: 'jonathancamposbusiness@gmail.com',
  },
  {
    id: 'github',
    label: 'CODEBASE',
    value: 'github.com/jonathanech',
    href: 'https://github.com/jonathanech',
    description: 'Repositories, experiments and open source.',
    icon: 'github',
    actionLabel: 'GitHub Profile',
    external: true,
    rel: 'me noopener noreferrer',
  },
  {
    id: 'linkedin',
    label: 'NETWORK',
    value: 'linkedin.com/in/jonathanech',
    href: 'https://linkedin.com/in/jonathanech',
    description: 'Career, collaborations and professional contact.',
    icon: 'linkedin',
    actionLabel: 'LinkedIn Sync',
    external: true,
    rel: 'me noopener noreferrer',
  },
  {
    id: 'whatsapp',
    label: 'INSTANT WIRE',
    value: '+58 4121966931',
    href: 'https://wa.me/584121966931',
    description: 'Instant communication for opportunities.',
    icon: 'whatsapp',
    actionLabel: 'WhatsApp Direct Pulse',
    external: true,
    rel: 'noopener noreferrer',
  },
]

export const enContent: PortfolioContent = {
  technologies,
  techFilterOptions,
  projects,
  profile,
  contactChannels,
}
