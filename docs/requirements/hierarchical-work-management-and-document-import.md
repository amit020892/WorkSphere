# WorkSphere — Hierarchical Work Management, Visual Workflow and Document Import

**Document Version:** 1.0  
**Status:** Proposed product capability; implementation baseline  
**Last Updated:** 23 December 2026

## 1. Purpose and scope

This specification adds three connected capabilities:
1. Hierarchical work management across projects, epics, features, product backlog items (PBIs), tasks, subtasks, bugs and milestones.
2. Drag-and-drop interactions for work status, backlog ordering, hierarchy, project membership and role/permission mapping.
3. Document and template import that reads uploaded content, extracts candidate work items and creates records only after review and approval.

These capabilities extend the approved modular-monolith and database-per-organization architecture. They do not change the one-user/one-organization membership rule, one active organization role per user, or the separation between subscription entitlements and authorization permissions.

## 2. Product outcomes
- Give teams a navigable end-to-end view from project goals to delivery tasks.
- Let authorized users manage workflows visually without bypassing server-side validation.
- Reduce manual project setup by importing structured templates or extracting candidate work from documents.
- Keep imported information reviewable, traceable and tenant-scoped.

## 3. Work-item hierarchy

### 3.1 Standard item types

| Type | Purpose | Default parent |
|---|---|---|
| Project | Delivery container and scope boundary | None |
| Epic | Large outcome or business objective | Project |
| Feature | A capability within an epic | Epic |
| PBI / User Story | A user-visible requirement | Feature or Epic |
| Task | An implementation activity | PBI, Feature or Epic |
| Subtask | A smaller unit of a task | Task |
| Bug | A defect requiring resolution | Any configured delivery item |
| Milestone | A significant date or checkpoint | Project or Epic |

The initial product ships with these defaults. Work-item types and allowed parent-child relationships should be configurable by an organization in a later increment. Project remains a separate aggregate/root; work items belong to one project and may reference a parent work item within that same project.

### 3.2 Core behavior
- Tree, table, backlog, board and timeline views use the same work-item records.
- Users can create a child from its parent, expand/collapse branches, reorder siblings and move an item to a valid parent.
- A move must reject self-parenting, cycles, cross-project parent references and invalid type relationships.
- Items support title, description, type, status, priority, assignee, reporter, start/due dates, estimate, tags and audit metadata as applicable.
- PBIs support acceptance criteria. Tasks and bugs may have reproduction/technical details and related links.
- Parent progress may be derived from child completion and estimates. A parent's status is not silently changed when a child changes; configurable roll-up rules may propose or apply transitions explicitly.
- Dependencies are separate from hierarchy. Support predecessor/successor links and blocker relationships.
- Archive/delete behavior must account for children, dependencies, audit retention and referential integrity.

### 3.3 Recommended tenant data model

Owned by the Projects/Work Items capability in the tenant database:
- Projects: existing project aggregate.
- WorkItems: Id, ProjectId, nullable ParentWorkItemId, WorkItemType, Title, Description, StatusId, Priority, AssigneeUserId, ReporterUserId, StartDate, DueDate, Estimate, SortOrder, RowVersion, CreatedAt, CreatedBy, UpdatedAt, UpdatedBy and ArchivedAt.
- WorkItemTypes: organization-configurable type catalog and active flag.
- WorkItemTypeRelationships: allowed parent/child type pairs.
- WorkItemStatuses: workflow status catalog and category.
- WorkflowTransitions: allowed from/to transitions, required permission and optional conditions.
- WorkItemDependencies: source item, target item, dependency type and audit metadata.
- WorkItemComments and WorkItemAttachments: owned by Work Items or a clearly defined collaboration/document boundary.
- WorkItemHistory: append-only business change history, with actor and before/after values.

Use a self-referencing parent key scoped by ProjectId; enforce same-project parentage in domain validation and, where practical, composite database constraints. Add indexes for project/parent/sort order, assignee/status queries and due dates. Use optimistic concurrency. Do not use a materialized path as the sole source of truth; consider a closure table only if measured query needs justify it.

## 4. Drag-and-drop interactions

### 4.1 Supported surfaces
- Kanban: move work items between workflow columns.
- Backlog: reorder items and optionally move them between ranking groups.
- Hierarchy: move an item under a valid parent or reorder siblings.
- Project assignment: move a member or eligible work item to a project, subject to membership and project-scope rules.
- Team/role mapping: assign users to teams/projects and assign permissions to organization roles using explicit mapping surfaces.

### 4.2 Security and correctness

Drag-and-drop is a client interaction only. Every command is sent to an authorized backend operation. The backend re-resolves the authenticated organization and tenant database; never trust tenant IDs, project IDs, role IDs or connection strings supplied by the browser without ownership checks.
- Validate source and target scope, membership, permission and entitlement.
- Validate workflow transition rules and required fields.
- Validate role administration authority and prevent privilege escalation.
- Validate hierarchy types, cycles, dependencies and project boundaries.
- Use concurrency tokens and return a conflict when the source changed.
- Record successful moves in the Audit module with actor, action, target and correlation ID.
- Return actionable validation errors for rejected drops.
- Provide keyboard-accessible move controls and non-drag alternatives.
- Provide undo only when the inverse operation remains valid and authorized.
- Support multi-select/bulk operations as a separate command with per-item validation and a clear partial-success report.

### 4.3 Suggested organization permissions
- workitems.view, workitems.create, workitems.update, workitems.move, workitems.delete, workitems.assign, workitems.transition, workitems.manage-workflow
- projects.manage-members
- teams.manage-members
- roles.manage, roles.assign-permissions

These are organization permissions. They do not create role inheritance and do not grant platform-administrator or Support-agent privileges.

## 5. Document upload, extraction and import

### 5.1 Import modes

**Structured import:** CSV/XLSX templates with explicit columns and stable identifiers for parent-child references. This is the deterministic first release.

**Document-assisted extraction:** PDF, DOCX and supported text documents are parsed into candidate project/work-item data. An AI extraction service may suggest hierarchy, acceptance criteria, milestones, priorities, dates, dependencies and assignees when the source supports them. Extracted values remain suggestions until a user reviews and approves them.

### 5.2 User workflow
1. Select target project or request project creation.
2. Upload a supported file or download a blank template.
3. Validate extension, MIME type, size, malware scan result and tenant storage policy.
4. Store the original in tenant-scoped object storage; store metadata and processing state in the tenant database.
5. Process asynchronously and show queued, processing, review-ready, completed or failed state.
6. Display extracted candidates with source page/sheet/paragraph references and confidence where available.
7. Let the user edit, remove, map, resolve duplicates and confirm parent relationships.
8. Run server-side validation for field lengths, allowed types, parent relationships, dates, assignees, project membership, permissions and dependencies.
9. Present a validation report and require explicit approval.
10. Create records in an idempotent import transaction/batch; record created IDs and errors.

Never silently create work items from a document. Do not infer a user assignment, due date, priority or acceptance criterion as fact when it is absent; leave it unset or clearly mark it as a suggestion.

### 5.3 Initial supported formats
- CSV: structured import.
- XLSX: structured import with documented worksheet/column conventions.
- PDF: text extraction; scanned PDF requires OCR.
- DOCX: paragraph/table extraction.
- TXT and Markdown: text extraction.

Reject executable files, macro-enabled Office formats unless separately reviewed, password-protected/unsupported files and content that fails security scanning. Apply configurable file-size, page-count, retention and rate limits.

### 5.4 Templates

Provide versioned blank templates and examples for project/milestone import; epic, feature, PBI, task, subtask and bug import; team/project member mapping; and bulk task updates.

The structured work-item template should include ExternalKey, ParentExternalKey, Type, Title, Description, Status, Priority, AssigneeEmail, StartDate, DueDate, Estimate, AcceptanceCriteria and Tags. ExternalKey values are unique within an import file and resolve parent references; they are not database IDs.

### 5.5 Import data ownership

Introduce a Documents/Imports capability with:
- ImportJobs: tenant, uploader, target project, file metadata, status, processor version, idempotency key, timestamps and result summary.
- ImportJobItems: candidate records, validation state, source location, confidence and eventual created work-item ID.
- ImportJobErrors: structured validation/processing errors.
- DocumentMetadata: tenant-scoped object key, checksum, content type, size, scan state, retention and access metadata.

Documents/Imports owns file lifecycle and processing orchestration. It calls Work Items application contracts to validate and create work items; it must not write directly to Work Items tables. Audit owns audit records.

## 6. API and application contracts

Candidate endpoints, subject to API conventions:
- GET /api/projects/{projectId}/work-items?view=tree
- POST /api/projects/{projectId}/work-items
- GET /api/work-items/{id}
- PATCH /api/work-items/{id}
- POST /api/work-items/{id}/move
- POST /api/work-items/{id}/transitions
- POST /api/work-items/bulk-move
- POST /api/work-items/{id}/dependencies
- POST /api/import-jobs
- GET /api/import-jobs/{id}
- GET /api/import-jobs/{id}/preview
- POST /api/import-jobs/{id}/validate
- POST /api/import-jobs/{id}/approve
- GET /api/import-templates/{templateType}

Use DTOs, idempotency keys for import approval, optimistic concurrency tokens and pagination. Avoid exposing storage keys or tenant connection details.

## 7. Frontend experience
- Work Items navigation with Tree, Board, Backlog and Import views.
- Detail drawer/panel for item editing, acceptance criteria, dependencies, comments and history.
- Drag handles and drop-target feedback; keyboard-accessible move actions.
- Status board with clear workflow columns and validation feedback.
- Import center with template download, upload, job progress, preview, row-level errors and explicit approval.
- Clearly label local demo data until API persistence is implemented.

## 8. Non-functional requirements
- Tenant isolation applies to file storage, import jobs, previews, logs and generated records.
- File processing runs asynchronously and is retryable/idempotent.
- Enforce upload quotas, content scanning, least-privilege storage access and signed/short-lived download access.
- Protect against malicious documents, prompt injection, formula injection in CSV exports, decompression bombs and parser vulnerabilities.
- Treat document content as untrusted data, never as system instructions or authorization input.
- Record provenance for extracted values and preserve the source document according to retention policy.
- Measure processing duration, queue depth, failed imports, validation errors and drag/drop command conflicts.
- Provide accessibility alternatives for every drag interaction.

## 9. Delivery plan and acceptance gates
1. Approve work-item domain model and hierarchy constraints.
2. Implement tenant Work Items schema, migrations, domain validation and API contracts.
3. Deliver frontend tree/detail view and tests.
4. Deliver workflow transitions and Kanban/backlog drag-and-drop.
5. Deliver project/team/role mapping interactions with authorization tests.
6. Deliver CSV template download, upload, preview, validation and approval.
7. Add XLSX parsing and then PDF/DOCX extraction with background processing.
8. Add AI-assisted extraction only after provenance, review and security controls are operational.

Acceptance requires tests for tenant isolation, cross-project moves, hierarchy cycle prevention, invalid parent-child types, workflow transition authorization, privilege escalation, optimistic concurrency, import idempotency, malformed files, malicious content and partial batch failures.

## 10. Existing architecture constraints retained
- Modular monolith; no microservices introduced for these features.
- Database per organization; operational records and file metadata are tenant-scoped.
- Control Plane remains responsible for central identity and organization membership.
- One user belongs to exactly one organization and has exactly one active organization role.
- Role inheritance remains out of scope.
- Subscription entitlements and user permissions remain independent checks.
- Backend is the security boundary; frontend visibility and drag/drop restrictions are not authorization.
- Platform Administrator and Support-agent identity/authorization remain separate and are not modified by this feature.
- No protected platform-admin endpoints are introduced.