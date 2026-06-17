# QA Automation & Sprint Management — Frontend Architecture Design

> **Phase 1 — Architecture, UX & Integration Blueprint**
> No code generation. Design only.

---

## 1. Project Baseline & Required Configuration Changes

The project was scaffolded with Angular CLI v22 (standalone components, SSR enabled, Vitest).

> [!IMPORTANT]
> **Changes needed before development begins:**
> - Switch stylesheet from **CSS → SCSS** in `angular.json` (`"styles": ["src/styles.scss"]`) and rename existing `.css` files.
> - Install **Angular Material** (`ng add @angular/material`) — choose the custom theme option with purple primary.
> - Install **Angular CDK** (comes with Material).
> - Install supplementary libraries: `chart.js`, `ng2-charts` (charting), `xlsx` & `jspdf` (exports), `date-fns` (date utilities).
> - Enable `strict` mode in `tsconfig.json` (`"strict": true`).
> - Configure path aliases: `@core/*`, `@shared/*`, `@features/*`, `@environments/*`.

---

## 2. Folder Structure

```
src/
├── app/
│   ├── app.ts                          # Root standalone component
│   ├── app.routes.ts                   # Top-level route definitions (lazy)
│   ├── app.config.ts                   # App providers (HttpClient, Router, Material, etc.)
│   ├── app.config.server.ts            # SSR providers
│   │
│   ├── core/                           # Singleton services, guards, interceptors
│   │   ├── auth/
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.guard.ts
│   │   │   ├── no-auth.guard.ts
│   │   │   └── auth.interceptor.ts
│   │   ├── services/
│   │   │   ├── notification.service.ts
│   │   │   ├── theme.service.ts
│   │   │   ├── loading.service.ts
│   │   │   └── error-handler.service.ts
│   │   ├── interceptors/
│   │   │   ├── jwt.interceptor.ts
│   │   │   ├── error.interceptor.ts
│   │   │   └── loading.interceptor.ts
│   │   ├── models/
│   │   │   ├── user.model.ts
│   │   │   ├── sprint.model.ts
│   │   │   ├── module.model.ts
│   │   │   ├── feature.model.ts
│   │   │   ├── test-case.model.ts
│   │   │   ├── execution.model.ts
│   │   │   ├── defect.model.ts
│   │   │   ├── report.model.ts
│   │   │   └── api-response.model.ts
│   │   └── constants/
│   │       ├── api-endpoints.ts
│   │       └── app.constants.ts
│   │
│   ├── shared/                         # Reusable components, directives, pipes
│   │   ├── components/
│   │   │   ├── page-header/
│   │   │   ├── kpi-card/
│   │   │   ├── data-table/
│   │   │   ├── confirm-dialog/
│   │   │   ├── status-badge/
│   │   │   ├── severity-chip/
│   │   │   ├── priority-chip/
│   │   │   ├── empty-state/
│   │   │   ├── search-input/
│   │   │   ├── filter-panel/
│   │   │   ├── breadcrumb/
│   │   │   ├── detail-drawer/
│   │   │   ├── stat-widget/
│   │   │   └── loading-skeleton/
│   │   ├── directives/
│   │   │   ├── auto-focus.directive.ts
│   │   │   └── click-outside.directive.ts
│   │   ├── pipes/
│   │   │   ├── relative-time.pipe.ts
│   │   │   ├── truncate.pipe.ts
│   │   │   └── status-label.pipe.ts
│   │   └── validators/
│   │       ├── password-match.validator.ts
│   │       └── no-whitespace.validator.ts
│   │
│   ├── layout/                         # Shell components
│   │   ├── main-layout/
│   │   │   └── main-layout.ts          # Shell: topbar + sidenav + <router-outlet>
│   │   ├── topbar/
│   │   │   └── topbar.ts
│   │   ├── sidenav/
│   │   │   └── sidenav.ts
│   │   └── auth-layout/
│   │       └── auth-layout.ts          # Full-bleed layout for login/register
│   │
│   └── features/                       # Lazy-loaded feature areas
│       ├── auth/
│       │   ├── auth.routes.ts
│       │   ├── pages/
│       │   │   ├── login/
│       │   │   │   └── login.ts
│       │   │   └── register/
│       │   │       └── register.ts
│       │   ├── services/
│       │   │   └── auth-api.service.ts
│       │   └── models/
│       │       └── auth.models.ts
│       │
│       ├── dashboard/
│       │   ├── dashboard.routes.ts
│       │   ├── pages/
│       │   │   └── dashboard/
│       │   │       └── dashboard.ts
│       │   ├── components/
│       │   │   ├── kpi-strip/
│       │   │   ├── pass-fail-chart/
│       │   │   ├── defect-severity-chart/
│       │   │   ├── execution-trend-chart/
│       │   │   ├── sprint-progress-chart/
│       │   │   ├── recent-defects-widget/
│       │   │   ├── upcoming-activities-widget/
│       │   │   ├── notifications-widget/
│       │   │   └── pending-work-widget/
│       │   └── services/
│       │       └── dashboard-api.service.ts
│       │
│       ├── sprint-workspace/
│       │   ├── sprint-workspace.routes.ts
│       │   ├── pages/
│       │   │   └── workspace-shell/
│       │   │       └── workspace-shell.ts      # Master-detail container
│       │   ├── components/
│       │   │   ├── workspace-nav-tree/         # Left nav tree
│       │   │   ├── sprint-list/
│       │   │   ├── sprint-form-dialog/
│       │   │   ├── module-list/
│       │   │   ├── module-form-dialog/
│       │   │   ├── feature-list/
│       │   │   ├── feature-form-dialog/
│       │   │   ├── test-case-list/
│       │   │   ├── test-case-form-dialog/
│       │   │   ├── test-case-detail-panel/
│       │   │   ├── execution-panel/
│       │   │   ├── execution-history/
│       │   │   ├── defect-list/
│       │   │   ├── defect-form-dialog/
│       │   │   └── defect-detail-drawer/
│       │   ├── services/
│       │   │   ├── sprint-api.service.ts
│       │   │   ├── module-api.service.ts
│       │   │   ├── feature-api.service.ts
│       │   │   ├── test-case-api.service.ts
│       │   │   ├── execution-api.service.ts
│       │   │   └── defect-api.service.ts
│       │   └── models/
│       │       └── workspace.models.ts
│       │
│       └── reports/
│           ├── reports.routes.ts
│           ├── pages/
│           │   └── reports-shell/
│           │       └── reports-shell.ts
│           ├── components/
│           │   ├── report-filter-sidebar/
│           │   ├── sprint-report/
│           │   ├── defect-report/
│           │   ├── execution-report/
│           │   └── module-report/
│           └── services/
│               └── reports-api.service.ts
│
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
│
├── styles/                              # Global SCSS
│   ├── _variables.scss
│   ├── _mixins.scss
│   ├── _typography.scss
│   ├── _theme.scss                      # Angular Material custom theme
│   ├── _layout.scss
│   ├── _animations.scss
│   └── _utilities.scss
│
├── assets/
│   ├── icons/
│   ├── images/
│   │   └── auth-illustration.svg
│   └── fonts/
│
├── styles.scss                          # Master stylesheet (imports partials)
├── index.html
├── main.ts
├── main.server.ts
└── server.ts
```

---

## 3. Routing Strategy

### 3.1 Top-Level Routes (`app.routes.ts`)

```
Path                        Component / Redirect             Guard              Layout
─────────────────────────────────────────────────────────────────────────────────────────
/                           → redirect to /dashboard         —                  —
/auth/**                    lazy → auth.routes               NoAuthGuard        AuthLayout
/dashboard                  lazy → dashboard.routes          AuthGuard          MainLayout
/workspace/**               lazy → sprint-workspace.routes   AuthGuard          MainLayout
/reports/**                 lazy → reports.routes            AuthGuard          MainLayout
**                          → redirect to /dashboard         —                  —
```

### 3.2 Auth Routes (`auth.routes.ts`)

```
/auth/login                 LoginComponent
/auth/register              RegisterComponent
```

### 3.3 Dashboard Routes (`dashboard.routes.ts`)

```
/dashboard                  DashboardComponent
```

### 3.4 Sprint Workspace Routes (`sprint-workspace.routes.ts`)

```
/workspace                           WorkspaceShellComponent (master-detail)
    /workspace/sprints               SprintListComponent
    /workspace/sprints/:sprintId     → redirects to modules
    /workspace/modules               ModuleListComponent          (query: ?sprintId=)
    /workspace/features              FeatureListComponent         (query: ?moduleId=)
    /workspace/test-cases            TestCaseListComponent        (query: ?featureId=)
    /workspace/executions            ExecutionPanelComponent      (query: ?testCaseId=)
    /workspace/defects               DefectListComponent          (query: ?sprintId=)
```

> [!NOTE]
> The workspace uses a **shell route with nested `<router-outlet>`**. The left navigation tree drives context; the center area renders the active child route. Query parameters carry filter state so URLs are shareable and bookmarkable.

### 3.5 Reports Routes (`reports.routes.ts`)

```
/reports                    ReportsShellComponent
    /reports/sprint         SprintReportComponent
    /reports/defect         DefectReportComponent
    /reports/execution      ExecutionReportComponent
    /reports/module         ModuleReportComponent
```

### 3.6 Layout Strategy

Two layout shells:

| Layout | Usage | Structure |
|--------|-------|-----------|
| `AuthLayout` | `/auth/*` | Centered card + illustration. No topbar/sidenav. |
| `MainLayout` | Everything else | Topbar + Sidenav + Content `<router-outlet>` |

The root `app.ts` uses a bare `<router-outlet>`. Each top-level route loads one of these layout wrappers, which in turn host their own `<router-outlet>`.

---

## 4. Component Hierarchy

### 4.1 Application Shell

```
AppComponent
├── AuthLayoutComponent                      (route: /auth/**)
│   └── <router-outlet>
│       ├── LoginComponent
│       └── RegisterComponent
│
└── MainLayoutComponent                      (route: /dashboard, /workspace/**, /reports/**)
    ├── TopbarComponent
    │   ├── Logo
    │   ├── GlobalSearchInput
    │   ├── NotificationBellComponent
    │   └── UserMenuComponent
    ├── SidenavComponent
    │   ├── NavItem: Dashboard
    │   ├── NavItem: Sprint Workspace (expandable)
    │   │   ├── Sprints
    │   │   ├── Modules
    │   │   ├── Features
    │   │   ├── Test Cases
    │   │   ├── Executions
    │   │   └── Defects
    │   └── NavItem: Reports (expandable)
    │       ├── Sprint Report
    │       ├── Defect Report
    │       ├── Execution Report
    │       └── Module Report
    └── <router-outlet>                       (content area)
```

### 4.2 Dashboard Component Tree

```
DashboardComponent
├── BreadcrumbComponent
├── PageHeaderComponent                       ("Dashboard" title + date range)
├── KpiStripComponent
│   ├── KpiCardComponent × 8
│   │   (Total Sprints | Active Sprints | Modules | Features |
│   │    Total Test Cases | Executed Tests | Pass Rate | Open Defects)
├── ChartsRowComponent
│   ├── PassFailChartComponent                (Doughnut)
│   ├── DefectSeverityChartComponent          (Horizontal Bar)
│   ├── ExecutionTrendChartComponent          (Line)
│   └── SprintProgressChartComponent          (Stacked Bar)
└── WidgetsRowComponent
    ├── RecentDefectsWidgetComponent          (Mini table)
    ├── UpcomingActivitiesWidgetComponent      (Timeline list)
    ├── NotificationsWidgetComponent           (Feed list)
    └── PendingWorkWidgetComponent             (Count badges)
```

### 4.3 Sprint Workspace Component Tree

```
WorkspaceShellComponent
├── BreadcrumbComponent
├── WorkspaceNavTreeComponent                  (left panel, 240px)
│   ├── TreeNode: Sprint Selector (dropdown)
│   ├── TreeNode: Modules
│   ├── TreeNode: Features
│   ├── TreeNode: Test Cases
│   ├── TreeNode: Executions
│   └── TreeNode: Defects
│
├── <router-outlet>                            (center panel)
│   │
│   ├── SprintListComponent
│   │   ├── PageHeaderComponent + "New Sprint" button
│   │   ├── DataTableComponent
│   │   │   └── Columns: Name | Start | End | Status | Actions
│   │   └── [Dialog] SprintFormDialogComponent
│   │
│   ├── ModuleListComponent
│   │   ├── PageHeaderComponent + Sprint filter chip + "New Module" button
│   │   ├── DataTableComponent
│   │   │   └── Columns: Name | Sprint | Description | Actions
│   │   └── [Dialog] ModuleFormDialogComponent
│   │
│   ├── FeatureListComponent
│   │   ├── PageHeaderComponent + Module filter chip + "New Feature" button
│   │   ├── DataTableComponent
│   │   │   └── Columns: Name | Module | Description | Actions
│   │   └── [Dialog] FeatureFormDialogComponent
│   │
│   ├── TestCaseListComponent
│   │   ├── PageHeaderComponent + Feature filter + Search + "New Test Case" button
│   │   ├── DataTableComponent (expandable rows)
│   │   │   └── Columns: ID | Title | Priority | Status | Steps | Actions
│   │   │   └── Expanded: TestCaseDetailPanelComponent
│   │   └── [Dialog] TestCaseFormDialogComponent
│   │
│   ├── ExecutionPanelComponent
│   │   ├── PageHeaderComponent + Test Case filter
│   │   ├── ExecutionToolbarComponent
│   │   │   └── Bulk actions: Pass All | Fail All | Mark Blocked
│   │   ├── ExecutionTableComponent
│   │   │   └── Columns: Test Case | Status | Remarks | Executed By | Date | Actions
│   │   │   └── Inline: Status dropdown + Remarks input
│   │   └── ExecutionHistoryComponent (slide-over drawer)
│   │
│   └── DefectListComponent
│       ├── PageHeaderComponent + Filters + Search + "New Defect" button
│       ├── DataTableComponent
│       │   └── Columns: ID | Title | Severity | Status | Linked Execution | Created | Actions
│       │   └── SeverityChipComponent
│       │   └── StatusBadgeComponent
│       ├── [Dialog] DefectFormDialogComponent
│       └── [Drawer] DefectDetailDrawerComponent
│           └── Tabs: Details | Linked Execution | History
```

### 4.4 Reports Component Tree

```
ReportsShellComponent
├── BreadcrumbComponent
├── ReportFilterSidebarComponent              (left panel, 280px)
│   ├── Sprint Dropdown
│   ├── Date Range Picker
│   ├── Module Dropdown
│   ├── Severity Multi-select
│   ├── Status Multi-select
│   ├── Apply Button
│   └── Reset Button
│
└── <router-outlet>                            (right content)
    ├── SprintReportComponent
    │   ├── Summary KPI cards
    │   ├── Sprint progress chart
    │   ├── Module breakdown table
    │   └── Export toolbar (PDF | Excel)
    │
    ├── DefectReportComponent
    │   ├── Defect counts by severity (bar chart)
    │   ├── Defect trend over time (line chart)
    │   ├── Defect detail table
    │   └── Export toolbar
    │
    ├── ExecutionReportComponent
    │   ├── Execution summary KPIs
    │   ├── Pass/Fail/Blocked pie chart
    │   ├── Execution timeline chart
    │   ├── Detailed execution log table
    │   └── Export toolbar
    │
    └── ModuleReportComponent
        ├── Module health matrix
        ├── Test coverage per module (stacked bar)
        ├── Module detail table
        └── Export toolbar
```

---

## 5. Screen Wireframe Descriptions

### 5.1 Authentication — Login

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│   ┌────────────────────────┐   ┌────────────────────────────────┐   │
│   │                        │   │                                │   │
│   │   ILLUSTRATION PANEL   │   │   ╔══════════════════════╗     │   │
│   │                        │   │   ║   QA Automation       ║     │   │
│   │   • Abstract purple    │   │   ║   Platform             ║     │   │
│   │     geometric shapes   │   │   ╚══════════════════════╝     │   │
│   │   • Subtle animation   │   │                                │   │
│   │   • Brand gradient     │   │   Welcome back                 │   │
│   │     (#A100FF → #7C4DFF)│   │   Sign in to your account     │   │
│   │                        │   │                                │   │
│   │                        │   │   ┌──────────────────────┐     │   │
│   │                        │   │   │ Email                │     │   │
│   │                        │   │   └──────────────────────┘     │   │
│   │                        │   │   ┌──────────────────────┐ 👁  │   │
│   │                        │   │   │ Password             │     │   │
│   │                        │   │   └──────────────────────┘     │   │
│   │                        │   │                                │   │
│   │                        │   │   ☐ Remember me    Forgot?     │   │
│   │                        │   │                                │   │
│   │                        │   │   ┌──────────────────────┐     │   │
│   │                        │   │   │     SIGN IN ▸        │     │   │
│   │                        │   │   └──────────────────────┘     │   │
│   │                        │   │                                │   │
│   │                        │   │   Don't have an account?       │   │
│   │                        │   │   Register →                   │   │
│   │                        │   │                                │   │
│   └────────────────────────┘   └────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**UX Notes:**
- 50/50 split layout. Left: brand illustration. Right: form card.
- On mobile: illustration hides, form takes full width.
- Password toggle icon inside the field.
- "Sign In" button is full-width, purple primary.
- Loading spinner replaces button text during API call.
- Validation: real-time with red underline + helper text.
- JWT token stored in `localStorage` (with "Remember Me") or `sessionStorage`.

---

### 5.2 Authentication — Register

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│   ┌────────────────────────┐   ┌────────────────────────────────┐   │
│   │                        │   │                                │   │
│   │   ILLUSTRATION PANEL   │   │   Create Account               │   │
│   │   (same as login)      │   │   Get started with QA Platform │   │
│   │                        │   │                                │   │
│   │                        │   │   ┌──────────────────────┐     │   │
│   │                        │   │   │ Full Name            │     │   │
│   │                        │   │   └──────────────────────┘     │   │
│   │                        │   │   ┌──────────────────────┐     │   │
│   │                        │   │   │ Email                │     │   │
│   │                        │   │   └──────────────────────┘     │   │
│   │                        │   │   ┌──────────────────────┐ 👁  │   │
│   │                        │   │   │ Password             │     │   │
│   │                        │   │   └──────────────────────┘     │   │
│   │                        │   │   ┌──────────────────────┐ 👁  │   │
│   │                        │   │   │ Confirm Password     │     │   │
│   │                        │   │   └──────────────────────┘     │   │
│   │                        │   │   Password strength bar        │   │
│   │                        │   │                                │   │
│   │                        │   │   ┌──────────────────────┐     │   │
│   │                        │   │   │   CREATE ACCOUNT ▸   │     │   │
│   │                        │   │   └──────────────────────┘     │   │
│   │                        │   │                                │   │
│   │                        │   │   Already have an account?     │   │
│   │                        │   │   Sign in →                    │   │
│   │                        │   │                                │   │
│   └────────────────────────┘   └────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**UX Notes:**
- Same layout as login for visual consistency.
- Password strength indicator (weak/medium/strong) with color bar.
- Confirm password validated against password with `passwordMatch` custom validator.
- On success: snackbar notification + auto-redirect to login.

---

### 5.3 Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  TOPBAR: [Logo]  [═══ Search ═══]                    🔔(3)  [Avatar ▾]    │
├────────┬────────────────────────────────────────────────────────────────────┤
│        │  Dashboard  /  Overview                                           │
│  NAV   │                                                                   │
│        │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐                │
│  □ Dash│  │Total    │ │Active   │ │Modules  │ │Features │                │
│        │  │Sprints  │ │Sprints  │ │  24     │ │  89     │                │
│  ▸ Work│  │  12     │ │   3     │ │         │ │         │                │
│  space │  └─────────┘ └─────────┘ └─────────┘ └─────────┘                │
│        │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐                │
│  ▸ Rep │  │Total    │ │Executed │ │Pass     │ │Open     │                │
│  orts  │  │Cases    │ │Tests    │ │Rate     │ │Defects  │                │
│        │  │  430    │ │  312    │ │ 87.2%   │ │  18     │                │
│        │  └─────────┘ └─────────┘ └─────────┘ └─────────┘                │
│        │                                                                   │
│        │  ┌────────────────────┐  ┌────────────────────┐                   │
│        │  │  Pass vs Fail      │  │  Defect Severity   │                   │
│        │  │   ╭───╮            │  │  ████ Critical  5  │                   │
│        │  │  ╱ 87% ╲           │  │  ██████ High   12  │                   │
│        │  │  ╲     ╱           │  │  ████████ Med  22  │                   │
│        │  │   ╰───╯            │  │  ██ Low         3  │                   │
│        │  └────────────────────┘  └────────────────────┘                   │
│        │  ┌────────────────────┐  ┌────────────────────┐                   │
│        │  │  Execution Trend   │  │  Sprint Progress   │                   │
│        │  │  ╱╲  ╱╲            │  │  ▓▓▓▓░░ Sprint 1   │                   │
│        │  │ ╱  ╲╱  ╲──         │  │  ▓▓▓▓▓░ Sprint 2   │                   │
│        │  └────────────────────┘  └────────────────────┘                   │
│        │                                                                   │
│        │  ┌────────────────────┐  ┌────────────────────┐                   │
│        │  │  Recent Defects    │  │  Upcoming           │                   │
│        │  │  • DEF-042 Crit.   │  │  • Sprint 5 end     │                   │
│        │  │  • DEF-041 High    │  │  • UAT Review       │                   │
│        │  │  • DEF-039 Med     │  │  • Release v2.4     │                   │
│        │  └────────────────────┘  └────────────────────┘                   │
│        │  ┌────────────────────┐  ┌────────────────────┐                   │
│        │  │  Notifications     │  │  Pending Work       │                   │
│        │  │  • 3 new defects   │  │  • 14 unexecuted    │                   │
│        │  │  • Sprint closed   │  │  • 5 unresolved     │                   │
│        │  └────────────────────┘  └────────────────────┘                   │
└────────┴────────────────────────────────────────────────────────────────────┘
```

**UX Notes:**
- KPI cards: 4 per row (desktop), 2 per row (tablet), 1 per row (mobile).
- Each KPI card shows: icon, label, value, optional trend arrow (↑↓).
- Charts in a 2×2 grid. Each chart card has a header with title and optional "View Details" link.
- Widgets in a 2×2 grid below charts. Each widget is a card with a scrollable inner list (max 5 items).
- Auto-refresh every 60 seconds (configurable).
- All data fetched in parallel on route activation.

---

### 5.4 Sprint Workspace

```
┌────────────────────────────────────────────────────────────────────────────────┐
│  TOPBAR: [Logo]  [═══ Search ═══]                          🔔(3) [Avatar ▾]  │
├────────┬──────────────┬────────────────────────────────────────┬────────────── │
│        │  WORKSPACE   │  Workspace / Sprints / Test Cases      │              │
│  NAV   │  NAV TREE    │                                        │  DETAIL      │
│        │              │  ┌─────────────────────────────────┐   │  DRAWER      │
│  □ Dash│  Sprint ▾    │  │ Search...    [+ New Test Case]  │   │  (slides in) │
│        │  ┌──────────┐│  └─────────────────────────────────┘   │              │
│  ■ Work│  │Sprint 5 ▾││                                        │  ┌─────────┐ │
│  space │  └──────────┘│  ┌──┬────────┬────┬────┬───┬──────┐   │  │TC-042   │ │
│   ├ Spr│              │  │ID│Title   │Pri │Sts │Stp│ Acts │   │  │         │ │
│   ├ Mod│  ▸ Modules   │  ├──┼────────┼────┼────┼───┼──────┤   │  │Priority:│ │
│   ├ Fea│  ▸ Features  │  │42│Login   │🔴 │✅  │ 5 │ ✏🗑 │   │  │ High    │ │
│   ├ TC │  ■ Test Cases│  │43│Search  │🟡 │⬜  │ 3 │ ✏🗑 │   │  │         │ │
│   ├ Exe│  ▸ Executions│  │44│Export  │🟢 │⬜  │ 4 │ ✏🗑 │   │  │Steps:   │ │
│   └ Def│  ▸ Defects   │  │  │ ▾ expanded row detail...     │   │  │ 1. ...  │ │
│        │              │  │45│Filter  │🔴 │❌  │ 2 │ ✏🗑 │   │  │ 2. ...  │ │
│  ▸ Rep │              │  └──┴────────┴────┴────┴───┴──────┘   │  │ 3. ...  │ │
│  orts  │              │                                        │  │         │ │
│        │              │  ◀ 1 2 3 ▸    Showing 1-10 of 45       │  │Expected:│ │
│        │              │                                        │  │ ...     │ │
│        │              │                                        │  └─────────┘ │
└────────┴──────────────┴────────────────────────────────────────┴──────────────┘
```

**UX Notes:**
- **Three-panel layout**: Left nav tree (240px collapsible) | Center content (fluid) | Right detail drawer (360px, slides in on row click).
- Navigation tree highlights the active section with a purple left border.
- Sprint selector dropdown at the top of the tree sets the context for all child views.
- Tables use Angular Material `mat-table` with sorting, pagination, and optional expandable rows.
- Forms open in `MatDialog` (modal) for create/edit operations.
- Detailed view opens in a `MatDrawer` (side panel) for read-only inspection.
- Priority chips: 🔴 Critical | 🟠 High | 🟡 Medium | 🟢 Low.
- Status badges: color-coded rounded pills.
- Defect list distinguishes **manual** vs **auto-created** defects with a small badge.

---

### 5.5 Execution Panel (within Workspace)

```
┌────────────────────────────────────────────────────────────────────┐
│  Workspace / Sprint 5 / Executions                                 │
│                                                                    │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │  Bulk Actions:  [▶ Execute All]  [✓ Pass All]  [✗ Fail All]│   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                    │
│  ┌──┬────────────┬──────────┬───────────────┬──────────┬──────┐   │
│  │☐ │ Test Case   │ Status ▾ │ Remarks       │ Exec By  │ Date │   │
│  ├──┼────────────┼──────────┼───────────────┼──────────┼──────┤   │
│  │☐ │ Login Flow  │ [Pass ▾] │ [All good   ] │ J. Smith │ Today│   │
│  │☐ │ Search API  │ [Fail ▾] │ [Null resp. ] │ —        │ —    │   │
│  │☐ │ Export CSV  │ [Block▾] │ [Env issue  ] │ —        │ —    │   │
│  │☑ │ User CRUD   │ [Pass ▾] │ [Verified   ] │ A. Lee   │ Today│   │
│  └──┴────────────┴──────────┴───────────────┴──────────┴──────┘   │
│                                                                    │
│  ☑ 1 selected    [Mark Pass] [Mark Fail] [Mark Blocked]            │
│                                                                    │
│  [View Execution History →]                                        │
└────────────────────────────────────────────────────────────────────┘
```

**UX Notes:**
- **Inline editing**: Status dropdown and remarks field are editable directly in the table row.
- Checkbox column for bulk selection. Bulk action toolbar appears when items are selected.
- When a test is marked **Fail**, a prompt offers to auto-create a defect.
- "View Execution History" opens a slide-over drawer with a timeline of past executions.
- Optimized for keyboard navigation (Tab through rows, Enter to save).

---

### 5.6 Reports

```
┌────────────────────────────────────────────────────────────────────────────────┐
│  TOPBAR                                                                        │
├────────┬──────────────────┬────────────────────────────────────────────────────┤
│        │  FILTER SIDEBAR  │  Reports / Sprint Report                           │
│  NAV   │                  │                                                    │
│        │  Sprint          │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐      │
│        │  [Sprint 5    ▾] │  │Total   │ │Passed  │ │Failed  │ │Blocked │      │
│        │                  │  │ 120    │ │  98    │ │  15    │ │   7    │      │
│        │  Date Range      │  └────────┘ └────────┘ └────────┘ └────────┘      │
│        │  [06/01] → [06/10│                                                    │
│        │                  │  ┌──────────────────────────────────────────┐      │
│        │  Module          │  │          Sprint Progress Chart           │      │
│        │  [All Modules  ▾]│  │  ▓▓▓▓▓▓▓▓▓▓░░░░                       │      │
│        │                  │  └──────────────────────────────────────────┘      │
│        │  Severity        │                                                    │
│        │  ☑ Critical      │  ┌──────────────────────────────────────────┐      │
│        │  ☑ High          │  │  Module Breakdown                        │      │
│        │  ☑ Medium        │  │  ┌────────┬──────┬──────┬───────┬──────┐│      │
│        │  ☐ Low           │  │  │Module  │Total │Pass  │Fail   │Cover ││      │
│        │                  │  │  ├────────┼──────┼──────┼───────┼──────┤│      │
│        │  Status          │  │  │Auth    │  25  │  22  │   3   │ 88%  ││      │
│        │  ☑ Open          │  │  │Search  │  30  │  28  │   2   │ 93%  ││      │
│        │  ☑ In Progress   │  │  └────────┴──────┴──────┴───────┴──────┘│      │
│        │  ☐ Resolved      │  └──────────────────────────────────────────┘      │
│        │  ☐ Closed        │                                                    │
│        │                  │  ┌──────────────────────────────────────────┐      │
│        │  [Apply Filters] │  │  [📄 Export PDF]  [📊 Export Excel]     │      │
│        │  [Reset]         │  └──────────────────────────────────────────┘      │
│        │                  │                                                    │
└────────┴──────────────────┴────────────────────────────────────────────────────┘
```

**UX Notes:**
- Filter sidebar is persistent (not collapsible) on desktop; becomes a bottom sheet on mobile.
- Filters emit reactive form value changes that trigger report re-fetch.
- Export buttons generate client-side PDF (jsPDF) and Excel (xlsx) files.
- Reports tab navigation (Sprint | Defect | Execution | Module) rendered as Material tabs or route links inside the report content area.

---

## 6. State Management Strategy

### Approach: **Angular Signals + Lightweight Service Stores**

No heavy state management library (NgRx/NGXS). Instead, use a pattern of **Signal-based service stores** for each domain:

| Store Service | Signals | Purpose |
|---------------|---------|---------|
| `AuthStore` | `currentUser`, `isAuthenticated`, `token`, `isLoading` | Auth state across the app |
| `SprintStore` | `sprints`, `activeSprint`, `selectedSprint`, `isLoading` | Sprint context |
| `ModuleStore` | `modules`, `selectedModule`, `isLoading` | Module state |
| `FeatureStore` | `features`, `selectedFeature`, `isLoading` | Feature state |
| `TestCaseStore` | `testCases`, `selectedTestCase`, `isLoading`, `searchQuery` | Test case state |
| `ExecutionStore` | `executions`, `selectedExecution`, `isLoading` | Execution state |
| `DefectStore` | `defects`, `selectedDefect`, `isLoading`, `filters` | Defect state |
| `DashboardStore` | `kpis`, `chartData`, `widgets`, `isLoading` | Dashboard aggregates |

### Pattern for each store:

```
@Injectable({ providedIn: 'root' })
export class SprintStore {
  // State signals
  private _sprints = signal<Sprint[]>([]);
  private _isLoading = signal(false);
  private _error = signal<string | null>(null);

  // Public read-only signals
  readonly sprints = this._sprints.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly activeSprints = computed(() =>
    this._sprints().filter(s => s.status === 'Active')
  );

  // Actions that call API + update state
  loadSprints(): void { ... }
  createSprint(dto: CreateSprintDto): void { ... }
  updateSprint(id: number, dto: UpdateSprintDto): void { ... }
  deleteSprint(id: number): void { ... }
}
```

> [!TIP]
> This keeps things simple, testable, and fully tree-shakable. If the application grows significantly, migration to a signal-based NgRx (SignalStore) is straightforward since the pattern is similar.

---

## 7. Core Services, Guards & Interceptors

### 7.1 Interceptors

| Interceptor | Purpose |
|-------------|---------|
| `jwtInterceptor` | Attaches `Authorization: Bearer <token>` header to all API requests (functional interceptor) |
| `errorInterceptor` | Catches HTTP errors. 401 → redirect to login. 403 → show forbidden. 5xx → show generic error snackbar |
| `loadingInterceptor` | Sets `LoadingService.isLoading` signal to `true` during API calls. Integrates with `MatProgressBar` in topbar |

### 7.2 Guards

| Guard | Purpose |
|-------|---------|
| `authGuard` | Protects `/dashboard`, `/workspace/**`, `/reports/**`. Checks `AuthStore.isAuthenticated`. Redirects to `/auth/login` if false |
| `noAuthGuard` | Protects `/auth/**`. Redirects to `/dashboard` if already authenticated |

### 7.3 Core Services

| Service | Purpose |
|---------|---------|
| `AuthService` | Login, register, getCurrentUser, logout. Manages JWT token lifecycle |
| `NotificationService` | Wraps `MatSnackBar` for success/error/info/warning toasts |
| `ThemeService` | Manages Angular Material theme, stores preference in `localStorage` |
| `LoadingService` | Global loading state signal consumed by the topbar progress bar |
| `ErrorHandlerService` | Centralized error formatting and logging |

---

## 8. Models (TypeScript Interfaces)

### 8.1 API Response Wrapper

```
ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}
```

### 8.2 Domain Models

```
User {
  id: number;
  fullName: string;
  email: string;
  role?: string;
  createdAt: string;
}

Sprint {
  sprintId: number;
  name: string;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Closed' | 'Planned';
  createdAt: string;
}

Module {
  moduleId: number;
  name: string;
  description?: string;
  sprintId: number;
  sprintName?: string;
}

Feature {
  featureId: number;
  name: string;
  description?: string;
  moduleId: number;
  moduleName?: string;
}

TestCase {
  testCaseId: number;
  title: string;
  description?: string;
  preconditions?: string;
  steps: string;
  expectedResult: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Active' | 'Draft' | 'Deprecated';
  featureId: number;
  featureName?: string;
  createdAt: string;
}

Execution {
  executionId: number;
  testCaseId: number;
  testCaseTitle?: string;
  status: 'Pass' | 'Fail' | 'Blocked' | 'Not Executed';
  remarks?: string;
  executedBy?: string;
  executedAt?: string;
  sprintId: number;
}

Defect {
  defectId: number;
  title: string;
  description?: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  executionId?: number;           // null for manual defects
  isAutoCreated: boolean;
  sprintId: number;
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
}
```

---

## 9. API Integration Documentation

### 9.1 Authentication APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 1 | `/api/Auth/login` | POST | Authenticate user | `{ email: string, password: string }` | `{ token: string, user: User }` | ✗ | Login |
| 2 | `/api/Auth/register` | POST | Register new user | `{ fullName: string, email: string, password: string, confirmPassword: string }` | `{ message: string }` | ✗ | Register |
| 3 | `/api/Auth/me` | GET | Get current user | — | `User` | ✓ | Topbar (UserMenu), App Init |

---

### 9.2 Dashboard APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 4 | `/api/Dashboard/kpis` | GET | Fetch KPI metrics | — | `DashboardKpis` | ✓ | Dashboard |
| 5 | `/api/Dashboard/charts/pass-fail` | GET | Pass vs Fail data | `?sprintId=` | `{ pass: number, fail: number, blocked: number }` | ✓ | Dashboard |
| 6 | `/api/Dashboard/charts/defect-severity` | GET | Defect severity dist. | `?sprintId=` | `{ critical: number, high: number, medium: number, low: number }` | ✓ | Dashboard |
| 7 | `/api/Dashboard/charts/execution-trend` | GET | Execution trend | `?sprintId=` | `ExecutionTrendPoint[]` | ✓ | Dashboard |
| 8 | `/api/Dashboard/charts/sprint-progress` | GET | Sprint progress data | — | `SprintProgress[]` | ✓ | Dashboard |
| 9 | `/api/Dashboard/widgets/recent-defects` | GET | Latest defects | `?count=5` | `Defect[]` | ✓ | Dashboard |
| 10 | `/api/Dashboard/widgets/upcoming` | GET | Upcoming activities | — | `Activity[]` | ✓ | Dashboard |
| 11 | `/api/Dashboard/widgets/notifications` | GET | Notifications feed | — | `Notification[]` | ✓ | Dashboard |
| 12 | `/api/Dashboard/widgets/pending` | GET | Pending work counts | — | `PendingWork` | ✓ | Dashboard |

---

### 9.3 Sprint APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 13 | `/api/Sprints` | GET | List all sprints | — | `Sprint[]` | ✓ | Sprint List, Filters |
| 14 | `/api/Sprints/{id}` | GET | Get sprint by ID | — | `Sprint` | ✓ | Sprint Detail |
| 15 | `/api/Sprints` | POST | Create sprint | `CreateSprintDto` | `Sprint` | ✓ | Sprint Form |
| 16 | `/api/Sprints/{id}` | PUT | Update sprint | `UpdateSprintDto` | `Sprint` | ✓ | Sprint Form |
| 17 | `/api/Sprints/{id}` | DELETE | Delete sprint | — | `void` | ✓ | Sprint List |

---

### 9.4 Module APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 18 | `/api/Modules` | GET | List modules | `?sprintId=` | `Module[]` | ✓ | Module List |
| 19 | `/api/Modules/{id}` | GET | Get module | — | `Module` | ✓ | Module Detail |
| 20 | `/api/Modules` | POST | Create module | `CreateModuleDto` | `Module` | ✓ | Module Form |
| 21 | `/api/Modules/{id}` | PUT | Update module | `UpdateModuleDto` | `Module` | ✓ | Module Form |
| 22 | `/api/Modules/{id}` | DELETE | Delete module | — | `void` | ✓ | Module List |

---

### 9.5 Feature APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 23 | `/api/Features` | GET | List features | `?moduleId=` | `Feature[]` | ✓ | Feature List |
| 24 | `/api/Features/{id}` | GET | Get feature | — | `Feature` | ✓ | Feature Detail |
| 25 | `/api/Features` | POST | Create feature | `CreateFeatureDto` | `Feature` | ✓ | Feature Form |
| 26 | `/api/Features/{id}` | PUT | Update feature | `UpdateFeatureDto` | `Feature` | ✓ | Feature Form |
| 27 | `/api/Features/{id}` | DELETE | Delete feature | — | `void` | ✓ | Feature List |

---

### 9.6 Test Case APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 28 | `/api/TestCases` | GET | List test cases | `?featureId=&search=&page=&pageSize=` | `PaginatedResponse<TestCase>` | ✓ | Test Case List |
| 29 | `/api/TestCases/{id}` | GET | Get test case | — | `TestCase` | ✓ | Test Case Detail |
| 30 | `/api/TestCases` | POST | Create test case | `CreateTestCaseDto` | `TestCase` | ✓ | Test Case Form |
| 31 | `/api/TestCases/{id}` | PUT | Update test case | `UpdateTestCaseDto` | `TestCase` | ✓ | Test Case Form |
| 32 | `/api/TestCases/{id}` | DELETE | Delete test case | — | `void` | ✓ | Test Case List |

---

### 9.7 Execution APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 33 | `/api/Executions` | GET | List executions | `?sprintId=&testCaseId=` | `Execution[]` | ✓ | Execution Panel |
| 34 | `/api/Executions/{id}` | GET | Get execution | — | `Execution` | ✓ | Execution Detail |
| 35 | `/api/Executions` | POST | Create/execute | `CreateExecutionDto` | `Execution` | ✓ | Execution Panel |
| 36 | `/api/Executions/{id}` | PUT | Update execution | `UpdateExecutionDto` | `Execution` | ✓ | Execution Panel |
| 37 | `/api/Executions/bulk` | POST | Bulk execute | `BulkExecutionDto` | `Execution[]` | ✓ | Execution Panel |
| 38 | `/api/Executions/history/{testCaseId}` | GET | Execution history | — | `Execution[]` | ✓ | Execution History |

---

### 9.8 Defect APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 39 | `/api/Defects` | GET | List defects | `?sprintId=&severity=&status=&search=` | `Defect[]` | ✓ | Defect List |
| 40 | `/api/Defects/{id}` | GET | Get defect | — | `Defect` | ✓ | Defect Detail Drawer |
| 41 | `/api/Defects` | POST | Create defect (manual) | `CreateDefectDto` | `Defect` | ✓ | Defect Form |
| 42 | `/api/Defects/{id}` | PUT | Update defect | `UpdateDefectDto` | `Defect` | ✓ | Defect Form |
| 43 | `/api/Defects/{id}/status` | PATCH | Change status | `{ status: string }` | `Defect` | ✓ | Defect List |

---

### 9.9 Report APIs

| # | Endpoint | Method | Purpose | Request DTO | Response DTO | Auth | Screen |
|---|----------|--------|---------|-------------|--------------|------|--------|
| 44 | `/api/Reports/sprint` | GET | Sprint report data | `?sprintId=&from=&to=` | `SprintReportData` | ✓ | Sprint Report |
| 45 | `/api/Reports/defect` | GET | Defect report data | `?sprintId=&severity=&status=&from=&to=` | `DefectReportData` | ✓ | Defect Report |
| 46 | `/api/Reports/execution` | GET | Execution report | `?sprintId=&moduleId=&from=&to=` | `ExecutionReportData` | ✓ | Execution Report |
| 47 | `/api/Reports/module` | GET | Module report | `?sprintId=&moduleId=` | `ModuleReportData` | ✓ | Module Report |

---

## 10. Theme & Design System

### 10.1 Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `$primary` | `#A100FF` | Buttons, active nav, selected states, links |
| `$primary-dark` | `#7B00C9` | Hover states, topbar background option |
| `$primary-light` | `#E8D5FF` | Selected row background, tag backgrounds |
| `$surface` | `#FFFFFF` | Cards, dialogs, page backgrounds |
| `$background` | `#F5F5F7` | App background, body |
| `$text-primary` | `#1A1A2E` | Headings, body text |
| `$text-secondary` | `#6B7280` | Captions, hints, secondary labels |
| `$border` | `#E5E7EB` | Card borders, dividers, table lines |
| `$success` | `#10B981` | Pass status, success messages |
| `$warning` | `#F59E0B` | Warning alerts, medium severity |
| `$danger` | `#EF4444` | Fail status, critical severity, errors |
| `$info` | `#3B82F6` | Info badges, blocked status |

### 10.2 Typography

| Element | Font | Weight | Size | Color |
|---------|------|--------|------|-------|
| H1 (Page title) | Inter | 700 | 28px | `$text-primary` |
| H2 (Section title) | Inter | 600 | 22px | `$text-primary` |
| H3 (Card title) | Inter | 600 | 18px | `$text-primary` |
| Body | Inter | 400 | 14px | `$text-primary` |
| Caption | Inter | 400 | 12px | `$text-secondary` |
| KPI Value | Inter | 700 | 32px | `$text-primary` |
| KPI Label | Inter | 500 | 13px | `$text-secondary` |
| Button | Inter | 600 | 14px | white / `$primary` |
| Table Header | Inter | 600 | 13px | `$text-secondary` (uppercase) |
| Table Cell | Inter | 400 | 14px | `$text-primary` |

### 10.3 Spacing & Layout

| Token | Value |
|-------|-------|
| `$spacing-xs` | 4px |
| `$spacing-sm` | 8px |
| `$spacing-md` | 16px |
| `$spacing-lg` | 24px |
| `$spacing-xl` | 32px |
| `$spacing-2xl` | 48px |
| `$border-radius-sm` | 6px |
| `$border-radius-md` | 10px |
| `$border-radius-lg` | 16px |
| `$card-shadow` | `0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)` |
| `$card-shadow-hover` | `0 4px 12px rgba(0,0,0,0.08)` |
| `$sidebar-width` | 240px |
| `$sidebar-collapsed` | 64px |
| `$topbar-height` | 64px |
| `$drawer-width` | 360px |

### 10.4 Angular Material Custom Theme

- **Primary palette**: Generated from `#A100FF`
- **Accent palette**: Generated from `#7C4DFF`
- **Warn palette**: Default Material red
- **Typography config**: Inter font family, custom sizes
- **Density**: Compact (-1) for data-heavy tables
- **Component overrides**: Rounded buttons, flat cards with subtle borders, outlined form fields

### 10.5 Animation Tokens

| Animation | Duration | Easing | Usage |
|-----------|----------|--------|-------|
| Fade in | 200ms | ease-out | Page transitions, card appearance |
| Slide right | 250ms | cubic-bezier(0.4, 0, 0.2, 1) | Drawer open/close |
| Scale up | 150ms | ease-out | Dialog open |
| Skeleton pulse | 1.5s | ease-in-out (infinite) | Loading skeletons |
| KPI count-up | 800ms | ease-out | Dashboard number animation |
| Hover lift | 150ms | ease | Card hover elevation |

---

## 11. Shared Component Inventory

| Component | Description | Inputs | Outputs | Material Deps |
|-----------|-------------|--------|---------|---------------|
| `PageHeaderComponent` | Page title + subtitle + breadcrumb + action buttons | `title`, `subtitle`, `actions: TemplateRef` | — | — |
| `KpiCardComponent` | Metric card with icon, label, value, trend | `icon`, `label`, `value`, `trend`, `trendDirection`, `color` | `(click)` | `MatCard`, `MatIcon` |
| `DataTableComponent` | Generic sortable/paginated table | `columns`, `data`, `isLoading`, `pageSizeOptions`, `expandable` | `(rowClick)`, `(edit)`, `(delete)`, `(pageChange)` | `MatTable`, `MatSort`, `MatPaginator` |
| `ConfirmDialogComponent` | "Are you sure?" modal | `title`, `message`, `confirmText`, `cancelText`, `type` | `(confirmed)` | `MatDialog` |
| `StatusBadgeComponent` | Colored pill for status | `status`, `statusMap` | — | — |
| `SeverityChipComponent` | Severity indicator chip | `severity` | — | `MatChip` |
| `PriorityChipComponent` | Priority indicator with icon | `priority` | — | `MatChip`, `MatIcon` |
| `EmptyStateComponent` | No-data placeholder | `icon`, `title`, `message`, `actionLabel` | `(action)` | `MatIcon`, `MatButton` |
| `SearchInputComponent` | Debounced search field | `placeholder`, `debounceMs` | `(searchChange)` | `MatFormField`, `MatInput`, `MatIcon` |
| `FilterPanelComponent` | Configurable filter sidebar | `filters: FilterConfig[]` | `(filtersChanged)` | `MatSelect`, `MatDatepicker`, `MatCheckbox` |
| `BreadcrumbComponent` | Route-driven breadcrumbs | Auto-detected from router | `(navigate)` | — |
| `DetailDrawerComponent` | Right-side slide-over panel | `isOpen`, `title`, `width` | `(closed)` | `MatDrawer` |
| `StatWidgetComponent` | Mini widget card for dashboards | `title`, `items`, `icon`, `viewAllLink` | `(viewAll)` | `MatCard`, `MatList` |
| `LoadingSkeletonComponent` | Content placeholder while loading | `type: 'card' \| 'table' \| 'list'`, `count` | — | — |

---

## 12. Navigation Flow Diagram

```mermaid
graph TD
    A["App Launch"] --> B{"Authenticated?"}
    B -- No --> C["Auth Layout"]
    C --> D["Login Page"]
    C --> E["Register Page"]
    D -- "POST /api/Auth/login" --> F{"Success?"}
    F -- Yes --> G["Store JWT → Redirect"]
    F -- No --> D
    E -- "POST /api/Auth/register" --> H{"Success?"}
    H -- Yes --> D
    H -- No --> E
    G --> I["Main Layout"]
    B -- Yes --> I

    I --> J["Dashboard"]
    I --> K["Sprint Workspace"]
    I --> L["Reports"]

    K --> K1["Sprints"]
    K --> K2["Modules"]
    K --> K3["Features"]
    K --> K4["Test Cases"]
    K --> K5["Executions"]
    K --> K6["Defects"]

    K5 -- "Mark Fail" --> K6a["Auto-create Defect?"]
    K6a -- Yes --> K6

    L --> L1["Sprint Report"]
    L --> L2["Defect Report"]
    L --> L3["Execution Report"]
    L --> L4["Module Report"]

    I -- "Logout" --> D
```

---

## 13. UX Recommendations

### 13.1 Interaction Patterns

| Pattern | Implementation |
|---------|---------------|
| **Optimistic UI** | For status changes (defect status, execution status) — update UI immediately, revert on API error |
| **Skeleton Loading** | Show skeleton placeholders instead of spinners for tables and cards |
| **Inline Editing** | Execution table supports inline status/remarks editing without opening a dialog |
| **Contextual Breadcrumbs** | Auto-generated from route hierarchy: Dashboard / Workspace / Sprints |
| **Keyboard Navigation** | Tab-order for execution panel, Escape to close drawers/dialogs |
| **Confirmation Dialogs** | Required for all delete operations; optional for status changes |
| **Toast Notifications** | Bottom-right snackbar for success/error feedback (auto-dismiss 3s) |
| **Empty States** | Illustrated placeholder with action CTA when no data exists |
| **Responsive Collapse** | Sidebar collapses to icon-only on tablet; becomes hamburger on mobile |

### 13.2 Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| Desktop | ≥1280px | Full three-panel workspace |
| Laptop | 1024–1279px | Sidebar collapsed to icons |
| Tablet | 768–1023px | Sidebar hidden (hamburger), drawer becomes bottom sheet |
| Mobile | <768px | Single column, stacked cards, no detail drawer |

### 13.3 Accessibility

- All interactive elements have `aria-label` or `aria-labelledby`.
- Color-coded status always paired with an icon (not color-only).
- Focus management: trap focus in dialogs, restore focus after close.
- Minimum contrast ratio: 4.5:1 for body text, 3:1 for large text.
- Keyboard: all operations available without mouse.

### 13.4 Performance

| Strategy | Detail |
|----------|--------|
| Lazy loading | All 4 feature modules loaded on demand |
| OnPush change detection | All shared components use `ChangeDetectionStrategy.OnPush` |
| Virtual scrolling | CDK virtual scroll for lists exceeding 100 items |
| Debounced search | 300ms debounce on search inputs |
| Image optimization | SVG for icons, WebP for illustrations, lazy load images |
| Bundle budgets | Warning at 500KB, error at 1MB (already configured) |
| SSR | Pre-render auth pages for fast first paint |

---

## 14. Angular Material Component Mapping (Per Screen)

> [!IMPORTANT]
> Every UI element below maps to a **standard Angular Material** (`mat-*`) or **Angular CDK** component. No custom widgets where Material provides a solution. This ensures consistency, accessibility, theming support, and production-readiness out of the box.

### 14.1 Material Modules Required (imported per standalone component)

```
@angular/material/toolbar        → MatToolbar
@angular/material/sidenav        → MatSidenav, MatSidenavContainer, MatDrawer
@angular/material/icon           → MatIcon
@angular/material/button         → MatButton, MatIconButton, MatFabButton, MatMiniFab
@angular/material/card           → MatCard, MatCardHeader, MatCardContent, MatCardActions
@angular/material/table          → MatTable, MatHeaderRow, MatRow, MatColumnDef, MatCell
@angular/material/sort           → MatSort, MatSortHeader
@angular/material/paginator      → MatPaginator
@angular/material/form-field     → MatFormField, MatLabel, MatError, MatHint, MatPrefix, MatSuffix
@angular/material/input          → MatInput
@angular/material/select         → MatSelect, MatOption
@angular/material/checkbox       → MatCheckbox
@angular/material/datepicker     → MatDatepicker, MatDatepickerInput, MatDatepickerToggle
@angular/material/dialog         → MatDialog, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose
@angular/material/snack-bar      → MatSnackBar
@angular/material/menu           → MatMenu, MatMenuTrigger, MatMenuItem
@angular/material/chips          → MatChip, MatChipSet
@angular/material/badge          → MatBadge
@angular/material/tooltip        → MatTooltip
@angular/material/divider        → MatDivider
@angular/material/progress-bar   → MatProgressBar
@angular/material/progress-spinner → MatProgressSpinner
@angular/material/tabs           → MatTab, MatTabGroup
@angular/material/expansion      → MatExpansionPanel, MatExpansionPanelHeader
@angular/material/list           → MatList, MatListItem, MatNavList
@angular/material/tree           → MatTree, MatTreeNode, MatNestedTreeNode
@angular/material/slide-toggle   → MatSlideToggle
@angular/material/autocomplete   → MatAutocomplete
@angular/cdk/layout              → BreakpointObserver
@angular/cdk/scrolling           → CdkVirtualScrollViewport
@angular/cdk/drag-drop           → CdkDragDrop (future: reorder)
@angular/cdk/a11y                → FocusTrap, LiveAnnouncer
```

---

### 14.2 Screen → Material Component Matrix

#### Auth — Login & Register

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Page layout | `MatCard` | Elevated card on right panel with `mat-elevation-z2` |
| Logo / Title | `<h1>` + `MatIcon` | Custom typography, brand icon |
| Email field | `MatFormField` + `MatInput` + `MatLabel` + `MatError` | `appearance="outline"`, email validator |
| Password field | `MatFormField` + `MatInput` + `MatSuffix` (eye icon) | `type="password"`, `MatIconButton` suffix for show/hide |
| Remember Me | `MatCheckbox` | Bound to reactive form control |
| Sign In button | `MatButton` (`mat-flat-button`) | `color="primary"`, full-width, `disabled` when form invalid |
| Loading state | `MatProgressSpinner` | `diameter="20"`, inline inside button during API call |
| Forgot / Register link | `<a routerLink>` | Styled with `$primary` color |
| Validation messages | `MatError` inside `MatFormField` | Conditional: required, email format, minlength |
| Full Name field (register) | `MatFormField` + `MatInput` | `appearance="outline"` |
| Confirm Password (register) | `MatFormField` + `MatInput` + `MatError` | Custom `passwordMatch` validator |
| Password strength bar | Custom SCSS only | 4-segment bar (weak/fair/good/strong) — no Material component exists |
| Success notification | `MatSnackBar` | "Registration successful" → auto-redirect to login |

---

#### Layout — Topbar

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Top bar container | `MatToolbar` | `color="primary"`, fixed top, `64px` height |
| Logo area | `MatIcon` + `<span>` | Router link to `/dashboard` |
| Global search | `MatFormField` + `MatInput` + `MatIcon` (prefix) + `MatAutocomplete` | `appearance="outline"`, rounded, compact density |
| Notification bell | `MatIconButton` + `MatBadge` | `matBadge="3"`, `matBadgeColor="warn"` |
| Notification dropdown | `MatMenu` | `MatMenuTrigger` on bell, `MatMenuItem` per notification, `MatDivider` between items |
| User avatar + menu | `MatMenu` | `MatMenuTrigger` on avatar, items: Profile, Settings, Logout |
| Loading bar | `MatProgressBar` | `mode="indeterminate"`, positioned at bottom of toolbar, shown when `LoadingService.isLoading()` |

---

#### Layout — Sidenav

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Sidenav container | `MatSidenavContainer` + `MatSidenav` | `mode="side"` (desktop), `mode="over"` (mobile via `BreakpointObserver`) |
| Nav items | `MatNavList` + `MatListItem` | `routerLink`, `routerLinkActive="active"` |
| Nav icons | `MatIcon` | Material icons: `dashboard`, `work_outline`, `assessment` |
| Expandable sections | `MatExpansionPanel` | For "Sprint Workspace" and "Reports" sub-menus, `hideToggle`, flat styling |
| Sub-nav items | `MatNavList` (nested) | Indented with left padding, smaller font |
| Collapse toggle | `MatIconButton` | `menu` / `chevron_left` icon, toggles `$sidebar-width` ↔ `$sidebar-collapsed` |
| Active indicator | Custom SCSS | `3px` left border in `$primary` on `routerLinkActive` |

---

#### Dashboard

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| KPI cards | `MatCard` + `MatCardHeader` + `MatCardContent` | 8 cards in CSS Grid (4 cols desktop). Each contains: `MatIcon`, label `<span>`, value `<h2>`, trend `MatIcon` (arrow_upward/arrow_downward) |
| Chart cards | `MatCard` | Wraps `<canvas>` from Chart.js/ng2-charts. `MatCardHeader` with title + `MatIconButton` (more_vert menu) |
| Chart canvases | `baseChart` directive (ng2-charts) | Doughnut, Horizontal Bar, Line, Stacked Bar. Themed with `$primary` palette |
| Widget cards | `MatCard` + `MatCardHeader` + `MatCardContent` | "View All" link in header via `MatCardActions` |
| Recent Defects widget | `MatList` + `MatListItem` | Each item: severity `MatChip`, title, date. Max 5 items |
| Upcoming Activities | `MatList` + `MatListItem` + `MatIcon` | Timeline-style with `event` icon, date subtext |
| Notifications feed | `MatList` + `MatListItem` + `MatBadge` | Unread indicator via `MatBadge`, `MatDivider` between items |
| Pending Work | `MatList` + `MatListItem` | Count displayed in `MatChip` with `color="warn"` |
| Refresh indicator | `MatProgressBar` | `mode="query"` during auto-refresh, positioned under topbar |
| Empty state | Custom component | `MatIcon` (large), message, `MatButton` CTA |

---

#### Sprint Workspace — Shell

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Three-panel container | `MatSidenavContainer` + 2× `MatDrawer` | Left: nav tree (240px, `mode="side"`). Right: detail drawer (360px, `mode="over"`, `position="end"`) |
| Workspace nav tree | `MatTree` + `MatTreeNode` + `MatNestedTreeNode` | Sprint selector as `MatSelect` at top. Tree nodes for each section. `MatIcon` per node |
| Sprint context selector | `MatSelect` + `MatOption` | Dropdown at top of nav tree, persisted in query params |
| Active nav indicator | `routerLinkActive` + SCSS | Purple left border + light purple background |
| Breadcrumbs | Custom with `MatIcon` (`chevron_right` separator) | Auto-generated from activated route data |

---

#### Sprint Workspace — All List Views (Sprints, Modules, Features, Test Cases, Defects)

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Page header | Custom: `<h1>` + `MatButton` ("+ New") | `mat-flat-button color="primary"`, `MatIcon` prefix (`add`) |
| Search bar | `MatFormField` + `MatInput` + `MatIcon` (search prefix) | `appearance="outline"`, 300ms debounce |
| Filter chips | `MatChipSet` + `MatChip` | Removable filter chips showing active filters (e.g., "Sprint: Sprint 5 ✕") |
| Data table | `MatTable` + `MatSort` + `MatPaginator` | Standard Material table. `matSort` on headers. `MatPaginator` with `[5, 10, 25]` page sizes |
| Table header cells | `MatHeaderCell` + `MatSortHeader` | Uppercase, `$text-secondary`, 13px |
| Table body cells | `MatCell` | 14px, `$text-primary` |
| Priority column | `MatChip` (inside cell) | Color-coded: Critical=`#EF4444`, High=`#F59E0B`, Medium=`#3B82F6`, Low=`#10B981` |
| Status column | Custom `StatusBadge` with SCSS | Rounded pill span, color-coded per status |
| Actions column | `MatIconButton` × 2–3 | `edit` icon, `delete` icon, `visibility` icon. Wrapped in `MatTooltip` |
| Expandable row (test cases) | `MatTable` + `CdkDetailRowDirective` | Expand/collapse via `MatIconButton` (`expand_more`/`expand_less`). Shows test steps inside |
| Empty state | `MatIcon` (large) + `MatButton` | "No data found. Create your first {entity}" |
| Delete confirmation | `MatDialog` | `ConfirmDialogComponent` with `MatDialogTitle`, `MatDialogContent`, `MatDialogActions` |

---

#### Sprint Workspace — Create/Edit Form Dialogs

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Dialog container | `MatDialog` | `width: '600px'`, `disableClose: true` while saving |
| Dialog title | `MatDialogTitle` | e.g., "Create Sprint", "Edit Module" |
| Dialog content | `MatDialogContent` | Contains the reactive form |
| Name field | `MatFormField` + `MatInput` | `appearance="outline"`, required validator |
| Description field | `MatFormField` + `MatInput` | `appearance="outline"`, `cdkTextareaAutosize`, multiline |
| Sprint selector (modules) | `MatFormField` + `MatSelect` + `MatOption` | Populated from `SprintStore.sprints()` |
| Module selector (features) | `MatFormField` + `MatSelect` + `MatOption` | Filtered by selected sprint |
| Feature selector (test cases) | `MatFormField` + `MatSelect` + `MatOption` | Filtered by selected module |
| Date fields (sprints) | `MatFormField` + `MatDatepickerInput` + `MatDatepickerToggle` + `MatDatepicker` | Start and End date with min/max validation |
| Priority selector (test cases) | `MatFormField` + `MatSelect` + `MatOption` | Options: Critical, High, Medium, Low |
| Severity selector (defects) | `MatFormField` + `MatSelect` + `MatOption` | Options: Critical, High, Medium, Low |
| Status selector | `MatFormField` + `MatSelect` + `MatOption` | Options per entity type |
| Steps field (test cases) | `MatFormField` + `MatInput` (`textarea`) | `cdkTextareaAutosize`, `minRows="3"` |
| Expected result (test cases) | `MatFormField` + `MatInput` (`textarea`) | `cdkTextareaAutosize` |
| Cancel button | `MatButton` (`mat-stroked-button`) | `[mat-dialog-close]`, left position |
| Save button | `MatButton` (`mat-flat-button`) | `color="primary"`, `[disabled]="form.invalid \|\| isSaving"`, right position |
| Save loading | `MatProgressSpinner` inline | `diameter="20"`, replaces save button text during API call |
| Validation errors | `MatError` | Required, minlength, pattern — shown per field |

---

#### Sprint Workspace — Execution Panel

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Bulk action toolbar | `MatToolbar` (secondary) | Contains: `MatButton` × 3 (Execute All, Pass All, Fail All), shown only when checkboxes selected |
| Checkbox column | `MatCheckbox` | Select all header checkbox + per-row checkboxes |
| Status dropdown (inline) | `MatSelect` (compact) | Options: Pass, Fail, Blocked, Not Executed. Inside table cell |
| Remarks input (inline) | `MatFormField` + `MatInput` | `appearance="outline"`, compact, inside table cell |
| Selection count bar | `MatToolbar` (tertiary) | "☑ N selected" + bulk action `MatButton` group |
| Execution history link | `MatButton` (`mat-stroked-button`) | Opens `MatDrawer` (right panel) |
| History drawer | `MatDrawer` (`position="end"`) | `MatList` with execution timeline entries |
| History entries | `MatListItem` + `MatIcon` | Status icon + date + executor name + remarks |
| Auto-create defect prompt | `MatDialog` | Triggered when status changes to "Fail". "Create defect from this failure?" |

---

#### Sprint Workspace — Defect Detail Drawer

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Drawer container | `MatDrawer` | `position="end"`, `360px` width, overlay mode |
| Drawer header | Custom `<div>` | Title + `MatIconButton` (close), severity `MatChip` |
| Tab navigation | `MatTabGroup` + `MatTab` | Tabs: Details, Linked Execution, History |
| Details tab | `MatList` | Key-value pairs: Title, Description, Severity, Status, Created By, Created At |
| Status change | `MatSelect` (inline) | Change status directly in drawer |
| Linked Execution tab | `MatCard` | Shows linked test case, execution result, remarks |
| History tab | `MatList` | Audit log of status changes with timestamps |

---

#### Reports — Shell & Filter Sidebar

| UI Element | Angular Material Component | Details |
|------------|---------------------------|---------|
| Layout | `MatSidenavContainer` + `MatSidenav` | Left filter sidebar (280px, `mode="side"` desktop, `mode="over"` mobile) |
| Report type nav | `MatTabGroup` or `MatNavList` | Tab-style navigation: Sprint \| Defect \| Execution \| Module |
| Sprint filter | `MatFormField` + `MatSelect` | Single select, all sprints |
| Date range | 2× `MatFormField` + `MatDatepickerInput` + `MatDatepicker` | From/To date pickers |
| Module filter | `MatFormField` + `MatSelect` | Single select, all modules |
| Severity filter | `MatCheckbox` × 4 | Multi-select: Critical, High, Medium, Low |
| Status filter | `MatCheckbox` × 4 | Multi-select: Open, In Progress, Resolved, Closed |
| Apply button | `MatButton` (`mat-flat-button`) | `color="primary"`, triggers report re-fetch |
| Reset button | `MatButton` (`mat-stroked-button`) | Resets all filter controls |
| Report KPI cards | `MatCard` | Summary stats at top of each report |
| Report charts | `MatCard` + ng2-charts `baseChart` | Chart type varies per report |
| Report tables | `MatTable` + `MatSort` + `MatPaginator` | Detailed data below charts |
| Export PDF | `MatButton` (`mat-stroked-button`) + `MatIcon` (`picture_as_pdf`) | Triggers jsPDF generation |
| Export Excel | `MatButton` (`mat-stroked-button`) + `MatIcon` (`table_chart`) | Triggers xlsx generation |

---

### 14.3 Angular Material Theme Configuration

```scss
// Custom theme using Angular Material 3 (M3) theming system
// File: src/styles/_theme.scss

@use '@angular/material' as mat;

// Define custom palettes from brand purple
$qa-primary: mat.m2-define-palette((
  50:  #F3E5FF,
  100: #E1BEF7,
  200: #CE93F0,
  300: #BA68E8,
  400: #AB47E3,
  500: #A100FF,  // ← Primary brand color
  600: #9100E0,
  700: #7B00C9,
  800: #6600B2,
  900: #42008A,
  contrast: (50: black, 100: black, 200: black, 300: white,
             400: white, 500: white, 600: white, 700: white,
             800: white, 900: white)
));

$qa-theme: mat.m2-define-light-theme((
  color: (
    primary: $qa-primary,
    accent: mat.m2-define-palette(mat.$m2-deep-purple-palette),
    warn: mat.m2-define-palette(mat.$m2-red-palette)
  ),
  typography: mat.m2-define-typography-config(
    $font-family: 'Inter, sans-serif',
    $headline-1: mat.m2-define-typography-level(28px, 36px, 700),
    $headline-6: mat.m2-define-typography-level(18px, 26px, 600),
    $body-1: mat.m2-define-typography-level(14px, 22px, 400),
    $body-2: mat.m2-define-typography-level(13px, 20px, 400),
    $caption: mat.m2-define-typography-level(12px, 16px, 400),
    $button: mat.m2-define-typography-level(14px, 14px, 600),
  ),
  density: -1,  // Compact density for data-heavy tables
));

@include mat.core();
@include mat.all-component-themes($qa-theme);
```

### 14.4 Material Component Styling Overrides

```scss
// File: src/styles/_overrides.scss — Global overrides for enterprise look

// Cards: subtle border instead of heavy shadow
.mat-mdc-card {
  border: 1px solid $border;
  box-shadow: $card-shadow !important;
  border-radius: $border-radius-md;
  transition: box-shadow 0.15s ease;

  &:hover {
    box-shadow: $card-shadow-hover !important;
  }
}

// Buttons: rounded with proper padding
.mat-mdc-button,
.mat-mdc-raised-button,
.mat-mdc-flat-button,
.mat-mdc-stroked-button {
  border-radius: 8px;
  padding: 0 24px;
  height: 40px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

// Form fields: clean outline appearance
.mat-mdc-form-field {
  .mdc-text-field--outlined {
    border-radius: 8px;
  }
}

// Tables: clean borders, subtle row hover
.mat-mdc-table {
  .mat-mdc-header-row {
    background: $background;
    .mat-mdc-header-cell {
      color: $text-secondary;
      font-weight: 600;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
  }
  .mat-mdc-row:hover {
    background: rgba($primary, 0.03);
  }
}

// Toolbar: clean flat design
.mat-toolbar {
  background: $surface;
  border-bottom: 1px solid $border;
  color: $text-primary;
}

// Sidenav: clean with subtle border
.mat-sidenav {
  border-right: 1px solid $border;
  background: $surface;
}

// Dialog: rounded corners
.mat-mdc-dialog-container {
  border-radius: $border-radius-lg !important;
}

// Snackbar: rounded with proper positioning
.mat-mdc-snack-bar-container {
  border-radius: $border-radius-md;
  margin: 16px;
}

// Chips: compact with proper border radius
.mat-mdc-chip {
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

// Paginator: right-aligned, clean
.mat-mdc-paginator {
  background: transparent;
  border-top: 1px solid $border;
}

// Expansion panel: flat for sidenav tree
.mat-expansion-panel:not(.mat-expanded) {
  box-shadow: none !important;
}
```

---

### 14.5 Material Icon Set Reference

| Icon Name | Usage |
|-----------|-------|
| `dashboard` | Sidenav — Dashboard link |
| `work_outline` | Sidenav — Sprint Workspace |
| `assessment` | Sidenav — Reports |
| `sprint` | Sprint list icon |
| `view_module` | Module list icon |
| `featured_play_list` | Feature list icon |
| `fact_check` | Test case list icon |
| `play_circle_outline` | Execution panel icon |
| `bug_report` | Defect list icon |
| `search` | Search input prefix |
| `add` | "New" button prefix |
| `edit` | Edit action button |
| `delete` | Delete action button |
| `visibility` | View detail action |
| `close` | Drawer/dialog close |
| `chevron_right` | Breadcrumb separator |
| `expand_more` / `expand_less` | Expandable rows, tree nodes |
| `check_circle` | Pass status |
| `cancel` | Fail status |
| `block` | Blocked status |
| `notifications` | Notification bell |
| `person` | User avatar fallback |
| `logout` | Logout menu item |
| `settings` | Settings menu item |
| `picture_as_pdf` | PDF export |
| `table_chart` | Excel export |
| `arrow_upward` / `arrow_downward` | KPI trend indicators |
| `filter_list` | Filter button |
| `more_vert` | Card menu trigger |
| `visibility` / `visibility_off` | Password show/hide |

---

## 15. User Review Required

> [!IMPORTANT]
> **SCSS**: Will switch from CSS to SCSS during Phase 2 setup. This is required for the Material theme configuration shown above.

> [!IMPORTANT]
> **Angular 22**: Project uses Angular 22 (latest stable). All architecture patterns above are fully compatible.

## Open Questions

1. **API Base URL**: What is the backend API base URL? (e.g., `http://localhost:5000`)
2. **Role-based access**: Any different user roles with restricted screens/actions?
3. **Dark mode**: Light-only, or also build a dark mode toggle?
4. **Swagger spec**: Can you share the OpenAPI/Swagger doc for exact DTO alignment?

---

## Verification Plan

### After code generation (per-screen):

#### Automated
- `ng build --configuration production` — zero errors
- `ng test` — all specs pass
- `ng lint` — no lint violations

#### Manual
- Browser test at 1440px, 1024px, 768px, 375px breakpoints
- Verify routing (lazy loading via Network tab)
- Verify auth flow (login → redirect → protected routes)
- Verify API integration with backend
- Verify all Material components render correctly with custom theme

---

## Execution Plan (Phased)

| Phase | Deliverable | Dependencies |
|-------|-------------|--------------|
| **Phase 1** ✅ | Architecture design (this document) | — |
| **Phase 2** | Project setup: SCSS migration, Angular Material install, custom theme, folder scaffold, path aliases, core services, interceptors, guards, models | User approval |
| **Phase 3** | Auth module: AuthLayout, Login, Register (all `mat-*` form components) | Phase 2 |
| **Phase 4** | Layout shell: MainLayout (`MatToolbar` + `MatSidenav`), Topbar, Sidenav | Phase 2 |
| **Phase 5** | Dashboard: KPI `MatCard`s, Chart `MatCard`s, Widget `MatList`s | Phase 4 |
| **Phase 6** | Sprint Workspace: Shell (`MatSidenavContainer` + `MatTree` + `MatDrawer`) + all 6 CRUD sub-sections (`MatTable` + `MatDialog` + `MatForm`) | Phase 4 |
| **Phase 7** | Reports: Filter sidebar (`MatSidenav` + `MatSelect` + `MatDatepicker` + `MatCheckbox`) + 4 report types + export | Phase 4 |
| **Phase 8** | Polish: animations, responsive (`BreakpointObserver`), accessibility (`CdkA11y`), performance (`CdkVirtualScroll`) | All phases |
