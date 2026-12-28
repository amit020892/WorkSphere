# WorkSphere Task Overview — Visual Product Specification

**Status:** Approved visual direction  
**Reference date:** 26 December 2026  
**Reference:** User-provided Fokys Task Overview screenshot  
**Scope:** WorkSphere task workspace and related navigation, summary, and board experiences

## 1. Intent

Use the supplied screenshot as the primary visual benchmark for a polished, information-dense task workspace. Recreate its useful interaction and layout patterns in WorkSphere's own visual identity. Do not copy the Fokys name, logo, proprietary assets, or product-specific text.

This specification supplements, and does not replace, WorkSphere's existing requirements, UX research, frontend architecture, authorization, tenancy, and security decisions.

## 2. Page composition

The Task Overview should use a consistent three-region desktop composition:

1. **Persistent workspace navigation**
   - Compact left sidebar with WorkSphere identity and workspace context.
   - Grouped links aligned to the approved information architecture: Overview, Projects, My tasks, Team, Reports, Settings.
   - Clear active-page indication, keyboard navigation, accessible labels, and a user/workspace area.
   - Collapse to a compact navigation pattern on smaller screens without making primary destinations unreachable.

2. **Page header and action toolbar**
   - Clear page title and optional breadcrumb.
   - Global search entry point and contextual actions.
   - Primary actions such as Create task and Add project, shown only when the current user has permission.
   - Project, team, and date-range filters placed close to the task workspace they affect.
   - View switching for Board, List, and Calendar where those views are implemented.

3. **Task overview content**
   - A compact summary row for priority distribution, status distribution, and useful delivery indicators.
   - A task board with status columns, status counts, quick-add actions, and readable task cards.
   - Optional analytics cards should not displace the actual work board or create excessive vertical scrolling.

## 3. Task summary cards

Show a small number of decision-supporting metrics:

- Priority counts (High, Medium, Low).
- Status counts and proportional distribution.
- Average review/completion time only when a meaningful date history exists.
- Workload or capacity indicators only when assignment and availability data are available.

All values must be derived from the same filtered dataset shown in the board/list. Filters must update the summary and task results together. Never use decorative hard-coded percentages or imply historical analytics when only demo data exists. Explain when values are illustrative.

Use text labels and accessible names in addition to color; color must not be the sole way to communicate priority or status.

## 4. Board and task cards

The default Board view should support the configured workflow statuses. The initial demo workflow may include:

- Scheduled / To do
- In Progress
- Review
- Completed

Status names must come from the workflow configuration when that capability is introduced; do not permanently hard-code the sample labels into the domain model.

Each task card should prioritize:
- Task title and project/context.
- Assignee or unassigned state.
- Priority.
- Due date when present.
- Progress only when the task type supports meaningful progress.
- Comment/activity count only when backed by actual data.

Cards should have a clear click target for opening task details. Quick-add should create a task in the selected column with validation and visible feedback. Empty columns need a useful empty state.

## 5. Interactions and accessibility

- Search filters by task title and relevant project/context.
- Project, team, date, priority, and status filters combine predictably and have a clear reset action.
- Drag-and-drop status changes must have a keyboard-accessible alternative (for example, a status action in the task menu or details panel).
- Provide visible focus indicators, semantic headings, labelled controls, live status feedback, and sufficient contrast.
- Respect reduced-motion preferences.
- On narrow screens, allow intentional horizontal board scrolling or a single-column status selector; avoid nested scroll traps.
- Destructive actions require confirmation and appropriate authorization.
- Every visible control must perform a real action or be omitted until implemented.

## 6. Data, permissions, and demo honesty

- Summary cards, board columns, and list view must share one source of truth for the current page state.
- Filters must be applied consistently before metrics are calculated.
- The frontend may use demo/local state until API integration is complete, but must disclose that changes are temporary.
- In the production flow, the API is the source of truth for authorization and tenant isolation.
- The client must never select a tenant by supplying an authoritative TenantId. Tenant context is derived from authenticated, validated membership.
- Create, edit, move, assign, comment, and share actions must be guarded by the relevant server-side permissions.
- Do not expose cross-tenant data through search, filters, counts, exports, or task relationships.

## 7. Responsive behavior

- **Wide desktop:** persistent sidebar, compact toolbar, summary cards and multi-column board.
- **Tablet:** narrower/collapsible sidebar, summary cards reflow, board remains horizontally navigable.
- **Mobile:** compact navigation, stacked summary cards, readable task cards, and a deliberate board navigation pattern. Keep primary actions reachable without requiring excessive scrolling.

## 8. Implementation sequence

1. Reconcile the current task data model and shared demo data so dashboard, task list, reports, and board metrics agree.
2. Introduce a reusable task query/filter state for search, project, team, date, priority, and status.
3. Build the Task Overview header, summary cards, and functional Board/List view switching.
4. Implement task-card details and quick-add flows with validation and feedback.
5. Add keyboard-accessible status transitions and responsive board behavior.
6. Add unit/component and Playwright tests for filtering, metric consistency, status transitions, permissions affordances, and responsive navigation.
7. Integrate with the .NET API only through stable contracts; enforce authorization and tenant isolation on the server.

## 9. Acceptance criteria

- The task workspace follows the approved composition and WorkSphere branding.
- Search and filters update both visible tasks and summary counts.
- No displayed metric is fabricated or inconsistent with the filtered tasks.
- Board actions work and provide confirmation/validation feedback.
- Status can be changed without drag-and-drop.
- The interface remains usable at desktop, tablet, and mobile widths.
- Keyboard and screen-reader users can reach and operate all core task controls.
- Demo-only behavior is explicit until persistence and server authorization are implemented.
- Automated tests cover core interactions and metric consistency.
