# WorkSphere Frontend Architecture
**Status:** Initial feature-first baseline · **Updated:** 24 December 2026

## Overview
WorkSphere uses a feature-first, layered Angular architecture. Routes are composition boundaries; features own their page components. Core owns application-wide contracts and deterministic demo data. Shared contains dependency-light reusable utilities and UI primitives.

```mermaid
flowchart TB
 Browser[Browser] --> Shell[Application shell\nRouter · Navigation · Top bar]
 Shell --> Dashboard[Dashboard feature]
 Shell --> Projects[Projects + work hierarchy]
 Shell --> Tasks[My tasks feature]
 Shell --> Team[Team feature]
 Shell --> Reports[Reports feature]
 Shell --> Settings[Settings feature]
 Dashboard --> Core[Core\nConfiguration · Demo data · App services]
 Projects --> Core
 Tasks --> Core
 Team --> Core
 Reports --> Core
 Settings --> Core
 Dashboard --> Shared[Shared\nUI · Models · Pure utilities]
 Projects --> Shared
 Tasks --> Shared
 Team --> Shared
 Reports --> Shared
 Settings --> Shared
 Core --> Shared
```

## Structure
```text
frontend/src/app/
  app.component.ts
  app.config.ts
  app.routes.ts
  core/demo/
  features/
    dashboard/pages/
    projects/pages/        # Includes work-item hierarchy
    tasks/pages/
    team/pages/
    reports/pages/
    settings/pages/
  shared/
    models/
    ui/
    utils/
frontend/e2e/
frontend/scripts/
```

## Dependency rules
1. The app shell composes feature routes; page components are lazy-loaded.
2. A feature may depend on its own feature, `core`, and `shared`.
3. A feature must not import another feature's internals; promote contracts to core or reusable primitives to shared.
4. Core must not import feature pages.
5. Shared must not import core or feature code.
6. Components own presentation state; calculations belong in pure utilities or domain services.
7. Demo data is temporary and is not a persistence or security boundary.

`npm run check:architecture` enforces lazy routes and core/shared/feature boundaries.

## State and data ownership
- Feature-local state stays inside the feature component or a feature-scoped service.
- Deterministic demo records live in `core/demo/demo-workspace.data.ts`.
- Cross-page counts and derived calculations live in `shared/utils/workspace-metrics.ts`.
- Components clone mutable records rather than mutating the module-level sample baseline.
- API persistence, identity, tenant resolution and authorization remain backend responsibilities.

## Quality pipeline
Every frontend push and pull request runs one workflow: install, architecture check, Vitest coverage, production build, Playwright Chromium browser tests and artifact upload. A failed browser run retains its HTML report and traces.

## Evolution
Add feature-owned data-access services and typed API DTOs when the backend is ready. Replace the demo provider behind stable contracts; do not put credentials, tenant database identifiers or authorization decisions in client-side state.

Related: [System architecture](./system-architecture.md) · [Automated testing strategy](../quality/automated-testing-strategy.md)
