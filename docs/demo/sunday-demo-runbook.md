# WorkSphere Sunday demo runbook

**Target demo date:** Sunday, 3 January 2027  
**Environment:** Angular interactive demo, Acme Studio sample workspace  
**Audience:** Product, engineering and stakeholder walkthrough

## Demo objective

Show how a small organization can understand delivery health, organize projects and work items, coordinate a team, and review progress from one workspace.

This is a frontend demonstration. Sample data and edits are held in browser memory and reset when the app reloads. Real authentication, server-side authorization, tenant isolation, API persistence, email delivery and live analytics are not part of this demo.

## Before the demo

1. Use Node.js 24.15+ and npm.
2. From `frontend/`, run `npm ci`.
3. Run `npm run verify` (architecture checks, coverage, production build and Playwright E2E).
4. Start the app with `npm start` and open `http://localhost:4200`.
5. Use a current desktop browser at 1440×900 or wider; confirm the layout at a tablet/mobile width too.
6. Refresh the app before the walkthrough to restore the clean sample state.
7. Keep this runbook available and do not present demo-only controls as production security or persistence.

## Suggested 12–15 minute walkthrough

### 1. Workspace overview (2 minutes)
- Introduce Acme Studio and the workspace navigation.
- Review project count, tasks in progress, completed work and people.
- Explain the portfolio progress and personal priorities.
- Open Projects from the hierarchy callout.

### 2. Projects and delivery hierarchy (3 minutes)
- Search/filter the project portfolio.
- Open Website redesign and explore its work-item hierarchy.
- Explain the path from project/epic to feature, backlog item and task.
- Return to the project list and create a clearly named temporary demo project.
- Point out that project changes are in-memory only.

### 3. Task execution (3 minutes)
- Open Task overview.
- Search tasks and filter by priority.
- Move a task between To do, In progress and Completed; show summary metrics updating.
- Create a temporary task and demonstrate completion/reopen.
- Explain that task changes reset on reload.

### 4. Team and organization (3 minutes)
- Open Team and review members, roles and access states.
- Show Organization to explain the sample reporting structure.
- Show Invitations and the invite interaction.
- Show Roles & permissions, making clear these descriptions are illustrative and are not server-enforced permissions.

### 5. Reports and settings (2–4 minutes)
- Open Reports and explain project progress, task status, priority mix and access distribution.
- Clarify that report values are sample data, not live analytics.
- Open Settings and demonstrate saving a local workspace preference.

## Demo-safe talking points

- WorkSphere is designed as a multi-tenant SaaS platform with a modular monolith architecture.
- The frontend demonstrates the intended user journeys and product direction.
- The current demo is not a production-ready SaaS deployment.
- Authentication, backend authorization, tenant database routing, persistent data, email and live reporting remain backend integration work.
- Do not use real customer data, credentials or sensitive information during the demo.

## Go/no-go checklist

- [ ] Latest main branch CI is green.
- [ ] `npm ci` succeeds from a clean checkout.
- [ ] Architecture check, unit coverage, production build and Playwright E2E all pass.
- [ ] Dashboard, Projects, Tasks, Team, Reports and Settings load without console/runtime errors.
- [ ] Project creation and hierarchy navigation work.
- [ ] Task create, search, filter, move and complete/reopen work.
- [ ] Team tabs and invitation interaction work.
- [ ] Reports render sensible non-zero values without broken/empty charts.
- [ ] Responsive navigation and board scrolling are usable.
- [ ] Browser refresh restores the expected sample state.
- [ ] No automatic Netlify deployment is triggered.

## Recovery plan

If a live walkthrough interaction behaves unexpectedly, refresh the browser to restore the sample state and continue with the pre-demo data. Do not attempt risky code or configuration changes during the stakeholder session.
