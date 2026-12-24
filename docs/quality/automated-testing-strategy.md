# WorkSphere Automated Testing Strategy
**Status:** Initial automation baseline · **Updated:** 24 December 2026

## Test pyramid
| Level | Tool | Responsibility | Trigger |
|---|---|---|---|
| Unit | Vitest via Angular CLI | Data invariants and pure workspace calculations | Every frontend change |
| Architecture | Node.js check script | Feature boundaries, core/shared isolation and lazy routes | Every frontend change |
| End-to-end | Playwright + Chromium | Navigation, user-visible actions and responsive layout | Every frontend change |
| Production build | Angular CLI | Strict template/type checking and production compilation | Every frontend change |

## Initial coverage
- Shared sample data: unique project names, valid task-to-project references, expected member count.
- Workspace metrics: task status, member access, priority mix, average project progress and empty inputs.
- Browser journeys: root redirect, primary navigation, task completion, reports baseline and mobile viewport overflow.

## Commands
Run from `frontend/`:
```bash
npm run check:architecture
npm run test:unit
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
npm run verify
```

## CI policy
The single `Frontend Quality` workflow runs on frontend pull requests, pushes to `main`, and manual dispatch. It uploads Playwright reports when tests fail and publishes the production build artifact after successful validation.

## Quality rules
- New business calculations require unit tests.
- New route-level features require at least one browser smoke test.
- Bug fixes should add regression coverage at the lowest useful level.
- Assert user-visible behavior rather than private implementation details.
- Avoid arbitrary sleeps; wait for observable UI state.
- Test empty, invalid and boundary inputs for data utilities.
- Demo tests do not prove backend security, persistence, tenant isolation or production readiness.

The first pass establishes the automation infrastructure and baseline tests; it is not a claim of complete feature coverage. Add tests for hierarchy editing, drag/drop, invitations, import and project creation as those behaviors are extracted into testable services and components.
