# SAT Frontend (UFPS) — AI Agent Guidelines & Architecture Rules

Welcome to **sat-frontend-ufps**, the frontend application for the **Sistema de Alertas Tempranas de Deserción Estudiantil (SAT)** at **Universidad Francisco de Paula Santander (UFPS)**.

This document serves as the single source of truth for AI agents (and human developers) working in this repository. Follow these architectural guidelines, conventions, and rules strictly.

---

## 1. System Architecture & Components

### 1.1 Tech Stack
- **Framework / UI Library:** React 19 (`react`, `react-dom`)
- **Language:** TypeScript ~5.9 with strict mode (`erasableSyntaxOnly: true`, `verbatimModuleSyntax: true`)
- **Bundler & Dev Server:** Vite 8 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss";`)
- **Routing:** React Router DOM v7 (`react-router-dom`)
- **Server State & Caching:** TanStack Query v5 (`@tanstack/react-query`)
- **Global Client State:** Zustand v5 (`zustand`)
- **Forms & Validation:** React Hook Form v7 (`react-hook-form`) + Zod v4 (`zod`, `@hookform/resolvers`)
- **Icons & UI Utilities:** Lucide React (`lucide-react`), React Hot Toast (`react-hot-toast`), React Joyride (`react-joyride`)
- **HTTP Client:** Axios v1 (`axios`) with custom interceptors for token refresh and mock fallbacks

### 1.2 Repository & Directory Structure
```
sat-frontend/
├── public/                 # Static assets (logos, favicon, etc.)
├── src/
│   ├── assets/             # Brand graphics, institutional images
│   ├── components/         # Shared, reusable components across features
│   │   ├── feedback/       # Alert banners, ErrorBoundaries, empty states
│   │   ├── layout/         # Navbar, Sidebar, PageHeader, Footers
│   │   ├── ui/             # Core UI atoms (Button, Input, Modal, Table, Badge, Card)
│   │   ├── AuthInitializer.tsx
│   │   ├── SessionGuard.tsx
│   │   └── Pagination.tsx
│   ├── config/             # Environment configs, route definitions, app constants
│   ├── features/           # Feature-Sliced modules by functional domain
│   │   ├── admin/          # User and role administration
│   │   ├── alerts/         # Academic risk alerts & notifications
│   │   ├── auth/           # Login, Google OAuth, session refresh, recovery
│   │   ├── ayuda/          # Help center & documentation views
│   │   ├── dashboard/      # Role-based dashboard widgets
│   │   ├── director/       # Program Director / Head of Plan views
│   │   ├── estudiante/     # Student portal & self-service view
│   │   ├── institucional/  # University-wide analytics & trends
│   │   ├── jefe-de-plan/   # Curriculum & cohort supervision
│   │   ├── materias/       # Course list, roster, grades, student risk cards
│   │   ├── medico/         # Medical welfare cases & clinical records
│   │   ├── onboarding/     # Guided tour steps (React Joyride)
│   │   ├── perfil/         # Authenticated user profile settings
│   │   ├── postulaciones/  # Teacher referrals for academic/wellbeing support
│   │   ├── psicologo/      # Psychological counseling, appointments, binnacle
│   │   ├── seguimiento/    # Follow-up logs, case history, interventions
│   │   ├── shared/         # Feature-agnostic shared helpers
│   │   └── vicerrector/    # Executive institutional dashboard
│   ├── hooks/              # Global custom hooks (e.g., useDebouncedValue)
│   ├── layouts/            # Route layouts: RootLayout, AuthLayout, DashboardLayout
│   ├── lib/                # Library clients (axios.ts API factory & interceptors)
│   ├── routes/             # AppRoutes.tsx, PrivateRoute.tsx, RoleRoute.tsx
│   ├── store/              # Zustand global stores (authStore, postulacionesStore, tourStore)
│   ├── App.tsx             # Root React element, query client provider
│   ├── index.css           # Tailwind CSS entrypoint (@import "tailwindcss";)
│   └── main.tsx            # DOM mount & strict mode wrapper
├── .env                    # Environment defaults
├── eslint.config.js        # ESLint 9 flat configuration
├── package.json            # Scripts & dependencies
├── tsconfig.app.json       # App TypeScript configuration
└── vite.config.ts          # Vite build & proxy configuration
```

### 1.3 Feature Module Pattern
Each module in `src/features/<feature-name>/` must follow this internal separation:
- `components/`: UI components exclusive to this feature.
- `pages/`: Route-level container components.
- `services/`: API communication functions wrapping Axios clients.
- `types/`: Domain-specific TypeScript interfaces and types.
- `mocks/`: Fixtures, mock endpoints, and fallback data generators for offline/mock mode.
- `utils/`: Domain-specific calculators, formatters, and helpers.

### 1.4 Architecture Flow & Gateway Proxy
```
[React SPA (:3000)]
       │
       │ Vite proxy (/api) in development
       │ Nginx reverse proxy (/api) in Docker production
       ▼
[gateway-service (:8090)]
       │── /api/auth/**      ──> auth-service (:8080)
       │── /api/alertas/**   ──> alerts-service (:8084)
       │── /api/v1/students/** ──> student-service (:8082)
       │── /api/binnacle/**  ──> followup-service (:8083)
       └── /api/sia/**       ──> sia-integration-service (:8081 / :9000)
```
- **Axios Clients in `src/lib/axios.ts`:**
  - `authApi`, `alertsApi`, `studentApi`, `followupApi`, `siaApi` all communicate with base `/api`.
  - Silent token refresh is automated via `POST /api/v1/auth/refresh` using httpOnly cookie `sat_refresh`.

### 1.5 Academic Risk Semaphore (Semáforo de Riesgo)
The core business entity is the Student Risk Index (IRD - Índice de Riesgo de Deserción):
- 🟢 **Sin riesgo (VERDE):** GPA ≥ 3.5 or IRD < 0.25
- 🟡 **Leve (AMARILLO):** GPA 3.0 – 3.49 or 0.25 ≤ IRD < 0.50
- 🟠 **Moderado (NARANJA):** GPA 2.5 – 2.99 or 0.50 ≤ IRD < 0.75
- 🔴 **Crítico (ROJO):** GPA < 2.5 or IRD ≥ 0.75
- ⚫ **AC012 (Competencias Comunicativas):** Special administrative indicator; requires priority tracking regardless of GPA.

### 1.6 Offline Mock Mode
When `gateway-service` (`:8090`) is unavailable, the frontend operates in **Mock Mode**:
- API calls fallback automatically to fixtures in `src/features/*/mocks/`.
- Test credentials in mock mode: `admin` / `admin123` or standard role accounts.
- AI Agents: Always keep mock fixtures in sync when adding or modifying backend contracts.

---

## 2. Naming Conventions

Strictly adhere to the following naming rules:

| Entity | Convention | Example |
|---|---|---|
| **React Components** | PascalCase | `StudentRiskCard.tsx`, `RiskBadge.tsx` |
| **Component Files** | PascalCase matching export | `RiskTable.tsx` exports `export const RiskTable` |
| **Custom Hooks** | camelCase with `use` prefix | `useDebouncedValue.ts`, `useStudentRisk.ts` |
| **Zustand Stores** | camelCase with `Store` suffix | `authStore.ts`, hook: `useAuthStore` |
| **Feature Services** | camelCase with `Service` suffix | `studentService.ts`, `alertsService.ts` |
| **Feature Modules** | kebab-case | `jefe-de-plan`, `postulaciones`, `materias` |
| **TypeScript Types/Interfaces** | PascalCase | `StudentRisk`, `RiskLevel`, `UserSession` |
| **Constants / Enums** | UPPER_SNAKE_CASE | `RISK_LEVELS`, `DEFAULT_PAGE_SIZE`, `TOKEN_KEY` |
| **CSS Utility Classes** | Tailwind standard | `flex items-center gap-2 rounded-xl` |

---

## 3. Best Practices & Code Standards

### 3.1 TypeScript & Type Safety
1. **Type Imports are Mandatory:**
   `tsconfig.app.json` enforces `"verbatimModuleSyntax": true`.
   You **MUST** use `import type { ... }` when importing types or interfaces:
   ```typescript
   // ✅ Correct
   import type { AxiosInstance } from 'axios';
   import type { StudentRisk, RiskLevel } from './types/studentTypes';
   import { calculateRisk } from './utils/riskCalculator';

   // ❌ Incorrect (will fail TypeScript build)
   import { AxiosInstance, StudentRisk } from './types/studentTypes';
   ```
2. **No `any`:**
   Use strict types. When dealing with unvalidated external data, use `unknown` and validate via Zod.
3. **No Unused Code:**
   `noUnusedLocals: true` and `noUnusedParameters: true` are enabled. Never leave unused variables, imports, or parameters.

### 3.2 State Management: Server vs. Client
1. **Server State (TanStack Query v5):**
   - Fetching and mutating remote data MUST use TanStack Query hooks (`useQuery`, `useMutation`).
   - Use declarative, structured query keys: `['students', programCode, period]`.
   - Invalidate cache after mutations: `queryClient.invalidateQueries({ queryKey: ['alerts'] })`.
   - Never mirror remote API responses into Zustand stores unless it is global session/auth data.
2. **Client State (Zustand v5):**
   - Use Zustand strictly for UI and user session state:
     - `authStore`: JWT access token, user profile, role permissions.
     - `postulacionesStore`: In-progress draft form data.
     - `tourStore`: Interactive onboarding tour progress.
3. **Forms (React Hook Form + Zod):**
   - Define forms using Zod schemas for validation and type inference:
   ```typescript
   const formSchema = z.object({
     studentCode: z.string().min(5),
     observation: z.string().min(10),
   });
   type FormValues = z.infer<typeof formSchema>;
   ```

### 3.3 UI, Styling & Accessibility
1. **Tailwind CSS v4 Usage:**
   - Do not create custom CSS classes unless necessary; leverage utility classes.
   - Maintain the institutional palette: UFPS Red accents (`#aa1916` / `#c0392b`), balanced dark/slate neutrals, and distinct semantic colors for risk statuses.
   - Use clean, modern aesthetics: subtle borders (`border-slate-200 dark:border-slate-800`), smooth transitions (`transition-colors duration-150`), and rounded cards (`rounded-xl` or `rounded-2xl`).
2. **Design Tokens & Accessibility:**
   - Provide accessible button labels, aria-attributes for modals, and proper heading hierarchy (`h1` -> `h2` -> `h3`).
   - Use unique IDs for interactive elements to facilitate automated browser testing.

### 3.4 Routing & Role Guards
- All authenticated routes must be wrapped with `<PrivateRoute>` in `src/routes/AppRoutes.tsx`.
- Role-restricted routes must be wrapped with `<RoleRoute allowedRoles={[Role.VICERRECTOR, Role.DIRECTOR]}>`.
- Supported roles in SAT:
  - `ADMIN`
  - `VICERRECTOR`
  - `DIRECTOR` / `JEFE_DE_PLAN`
  - `DOCENTE` / `COORDINADOR`
  - `PSICOLOGO`
  - `MEDICO`
  - `ESTUDIANTE`

---

## 4. AI Agent Workflow & Operational Rules

When an AI agent modifies or adds code to this repository:

1. **Package Manager:**
   Always use `npm` (never `pnpm` or `yarn` directly, as `package-lock.json` is the committed lockfile):
   - Dev server: `npm run dev`
   - Build validation: `npm run build`
   - Lint check: `npm run lint`
2. **Never Break Mock Mode:**
   If you add a new endpoint to a service file (e.g., `src/features/materias/services/materiaService.ts`), you **MUST** also provide the corresponding mock handler and sample data in `src/features/materias/mocks/` so the application runs offline.
3. **Validate Type Checking Before Finishing:**
   Run `npm run build` (which invokes `tsc -b && vite build`) or `npm run lint` to ensure there are no TypeScript compilation errors or ESLint violations.
4. **Preserve Documentation & Comments:**
   Do not delete existing comments explaining domain business logic (e.g. IRD calculations, AC012 exceptions).
5. **Security First:**
   Never commit or hardcode credentials, tokens, or sensitive API secrets into client-side code. Use environment variables prefixed with `VITE_`.
