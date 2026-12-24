# WorkSphere Automated Testing Strategy
**Status:** Expanded frontend automation baseline · **Updated:** 24 December 2026

## Test pyramid
| Level | Tool | Responsibility | Trigger |
|---|---|---|---|
| Unit | Vitest via Angular CLI | Data invariants and pure workspace calculations | Every frontend change |
| Architecture | Node.js check script | Feature boundaries, core/shared isolation and lazy routes | Every frontend change |
| End-to-end | Playwright + Chromium | User-visible journeys, dialogs, hierarchy, access flows and responsive layout | Every frontend change |
| Production build | Angular CLI | Strict template/type checking and production compilation | Every frontend change |

## Automated coverage
### Unit and architecture checks
- Shared sample data: unique project names, valid task-to-project references and expected member count.
- Workspace metrics: task status, member access, priority mix, average project progress and empty inputs.
- Feature boundaries and lazy route conventions.

### Browser journeys
- Workspace root redirect and primary navigation.
- Dashboard task completion and report baseline.
- Project creation with visibility, version-control and process selections.
- Project catalog unit tests for copy isolation, blank names, case-insensitive duplicates and DevOps configuration defaults.
- Team directory unit tests for invitation normalization, duplicate detection, access suspension/restoration and reminder behavior.
- Work-item hierarchy rule tests for allowed parent-child relationships and default child types.
- CSV parser unit tests for quoted commas, escaped quotes and empty cells.
- Adding a work item under the selected project hierarchy.
- Inviting a member, assigning a role and finding the pending invitation.
- Creating a task from the task workspace.
- Previewing and confirming a valid parent-linked CSV import.
- Mobile viewport overflow.

The browser tests assert visible outcomes and use fresh page contexts so in-memory demo changes do not leak between test cases.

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
The single `Frontend Quality` workflow runs on frontend pull requests, pushes to `main`, and manual dispatch. It uploads Playwright reports when tests fail and publishes the production build artifact after successful validation. CI runs on Ubuntu 24.04 to match the supported Playwright browser environment.

## Dependency reproducibility
All direct frontend dependencies are pinned to exact versions in `package.json`. CI now bootstraps `frontend/package-lock.json` with the pinned Node/npm toolchain and commits it automatically on same-repository pull requests when it is missing. Subsequent runs use `npm ci --no-audit --no-fund`; forked pull requests retain read-only permissions and cannot trigger the lockfile commit step.

## Quality rules
- New business calculations require unit tests.
- New route-level features require at least one browser smoke test.
- Bug fixes should add regression coverage at the lowest useful level.
- Assert user-visible behavior rather than private implementation details.
- Avoid arbitrary sleeps; wait for observable UI state.
- Test empty, invalid and boundary inputs for data utilities.
- Demo tests do not prove backend security, persistence, tenant isolation or production readiness.

## Next extraction targets
- Extract CSV preview validation into an independently tested utility.
- Add browser coverage for CSV import validation and drag/drop once stable test hooks and fixtures are in place.
- Add browser coverage for CSV import validation and drag/drop once stable test hooks and fixtures are in place.

The automation baseline improves regression confidence but does not claim full feature coverage or production readiness. All currently exercised create/invite actions still operate on in-memory demo data.
