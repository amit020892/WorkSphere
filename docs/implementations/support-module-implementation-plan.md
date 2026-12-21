# WorkSphere — Support Module Implementation Plan

**Document Version:** 1.0  
**Status:** Proposed Implementation Plan  
**Last Updated:** 21 December 2026  
**Related Documents:**
- `docs/architecture/database-design.md` — Version 3.1
- `docs/requirements/support-requirements.md` — Version 1.1

---

## 1. Purpose

This document defines the implementation approach for the WorkSphere Support Module.

It translates the approved database architecture and support requirements into an incremental development plan.

The implementation will prioritize:

- Clear module ownership.
- Loose coupling.
- Secure authentication and authorization.
- Organization-level data isolation.
- Maintainable application structure.
- Automated testing.
- Incremental delivery.

Implementation must follow the approved architecture and requirements. Any change to approved architectural or database decisions must be documented and reviewed before implementation.

## 2. Implementation Scope

The initial Support Module will provide:

1. Support plan management.
2. Organization support-plan assignments.
3. Support-agent management.
4. Support ticket creation and management.
5. Ticket assignment.
6. Ticket communication and history.
7. Ticket priority and status management.
8. Support-related audit logging.
9. Response and resolution SLA calculations.

The following remain outside Version 1 scope:

- Email-to-ticket automation.
- Live chat.
- File attachments.
- Internal-only ticket notes.
- Advanced escalation automation.
- Business-hours and holiday calculations.
- AI-based ticket classification.

## 3. Architectural Approach

The Support Module will be implemented as an independently owned module within the WorkSphere modular monolith.

### 3.1 Database Ownership

The Support Module will use:

- Control Plane database.
- `support` database schema.
- `SupportDbContext`.
- Module-owned entity configurations.
- Module-owned migrations.

The five approved Support tables are:

1. `SupportPlans`
2. `OrganizationSupportPlans`
3. `SupportAgents`
4. `SupportTickets`
5. `SupportTicketUpdates`

The Audit Module owns `AuditLogs`. The Support Module must not directly modify Audit Module tables.

### 3.2 Module Communication

The Support Module will use application contracts to communicate with other modules.

Examples:

| Required Information | Owning Module | Communication |
|---|---|---|
| Organization validation | Identity | Identity application contract |
| Organization user validation | Identity | Identity application contract |
| Support-agent authorization | Support Agent identity/security design | Approved authentication and authorization contract |
| Audit recording | Audit | Audit application contract |
| Ticket SLA targets | Support | Support-owned business logic |

The Support Module must not directly query or modify tables owned by other modules.

### 3.3 Database Isolation

Support operations are platform-level operations and will remain in the Control Plane database.

Project and task information will remain in the organization's tenant database.

The Support Module must not require direct access to tenant database tables.

---

## 4. Implementation Phases

### Phase 0 — Support Agent Identity and Authorization Design

**Priority:** Critical  
**Status:** Not Started

The approved requirements explicitly state that Support Agents are distinct from organization users.

Before implementing support-agent endpoints, we must define how support agents authenticate and what they are allowed to do.

#### Activities

1. Evaluate the support-agent authentication approach.
2. Define the support-agent identity lifecycle.
3. Define login and logout behavior.
4. Define credential management and password security, if local credentials are selected.
5. Define token or session handling.
6. Define support-agent authorization.
7. Define platform administrator privileges.
8. Define account activation and deactivation.
9. Define authorization checks for support operations.
10. Define how support-agent identities are represented in audit records.

#### Important Design Constraints

- Organization-user roles must not grant support-agent privileges.
- Support agents must not automatically receive organization-user accounts.
- Inactive support agents must not access protected support operations.
- Backend authorization must protect every privileged operation.
- Credentials and authentication tokens must never be stored as plaintext.
- The design must avoid unnecessary coupling between organization identity and support-agent identity.

#### Deliverables

- Support Agent Identity Design.
- Support Agent Authorization Matrix.
- Authentication flow diagram.
- Authorization flow diagram.
- Documented architectural decisions.

#### Acceptance Criteria

- Authentication responsibilities are clearly defined.
- Support-agent permissions are documented.
- Organization-user and support-agent access are separated.
- Audit identity requirements are addressed.
- The design is reviewed before support-agent authentication code is written.

---

### Phase 1 — Support Module Foundation

**Priority:** High  
**Status:** Planned

Establish the module structure and its dependencies.

#### Activities

1. Establish the Support Module project structure.
2. Define the module's public application contracts.
3. Establish dependency injection registration.
4. Configure module boundaries.
5. Establish the Support API integration approach.
6. Configure database schema ownership.
7. Define error handling and validation conventions.
8. Establish testing project structure.

#### Deliverables

- Support module project structure.
- Dependency registration.
- Application contracts.
- Initial architecture tests.

#### Acceptance Criteria

- The Support Module can be registered independently.
- Other modules cannot directly access Support internal data entities.
- The module does not reference another module's internal EF Core entities.
- Dependencies follow the approved architecture.

---

### Phase 2 — Support Database Implementation

**Priority:** High  
**Status:** Planned

Implement the five approved Support database entities.

#### Activities

1. Create `SupportDbContext`.
2. Create the five entity classes.
3. Implement entity configurations.
4. Configure primary keys and indexes.
5. Configure unique constraints.
6. Configure appropriate relationships within the Support Module.
7. Configure UTC timestamp handling.
8. Create the initial Support Module migration.
9. Apply the migration to the Control Plane database.
10. Verify the resulting schema.

#### Deliverables

- `SupportDbContext`.
- Five entity classes.
- Entity configurations.
- Initial database migration.
- Database implementation tests.

#### Acceptance Criteria

- All five approved tables exist.
- The database schema matches the approved design.
- Required constraints and indexes are present.
- No unauthorized cross-module foreign keys are introduced.
- Migration can be applied and verified successfully.

---

### Phase 3 — Support Plan Management

**Priority:** High  
**Status:** Planned

Implement platform-level support plan administration.

#### Activities

1. Create support plans.
2. Retrieve support plans.
3. Update support plan details.
4. Activate support plans.
5. Deactivate support plans.
6. Validate response-time targets.
7. Validate optional resolution-time targets.
8. Prevent unsafe modification of support targets used by existing assignments.

#### Deliverables

- Support plan application services.
- Support plan API endpoints.
- Validation rules.
- Unit and integration tests.

#### Acceptance Criteria

- Support plan codes are unique.
- Response-time targets are positive.
- Resolution-time targets are positive when configured.
- Only active plans are available for new assignments.
- Existing assignment history remains intact.
- Used support-plan targets cannot be silently changed.

---

### Phase 4 — Organization Support-Plan Assignment

**Priority:** High  
**Status:** Planned

Implement support-plan assignment to organizations.

#### Activities

1. Validate organizations through the Identity Module contract.
2. Assign active support plans.
3. Maintain assignment start and end dates.
4. Prevent multiple effective active assignments.
5. Support assignment changes.
6. Preserve assignment history.
7. Validate assignment eligibility when creating tickets.

#### Deliverables

- Organization support-plan assignment services.
- API endpoints.
- Identity integration contract.
- Assignment validation tests.

#### Acceptance Criteria

- An organization has no more than one effective active support-plan assignment.
- Historical assignments are retained.
- Inactive support plans cannot be newly assigned.
- Assignment changes are auditable.
- Organizations without an active support plan cannot submit new tickets.

---

### Phase 5 — Support Agent Management

**Priority:** High  
**Status:** Planned

Implement support-agent administration after Phase 0 has been approved.

#### Activities

1. Create support-agent records.
2. Retrieve support-agent records.
3. Update support-agent information.
4. Activate support agents.
5. Deactivate support agents.
6. Validate unique email addresses.
7. Enforce the approved support-agent authorization model.

#### Deliverables

- Support-agent application services.
- Support-agent API endpoints.
- Authorization policies.
- Unit and integration tests.

#### Acceptance Criteria

- Support-agent email addresses are unique.
- Inactive agents cannot access protected operations.
- Only authorized administrators can manage support agents.
- Support-agent permissions are enforced on the backend.

---

### Phase 6 — Support Ticket Management

**Priority:** High  
**Status:** Planned

Implement ticket creation and management.

#### Activities

1. Create support tickets.
2. Validate organization-user identity.
3. Resolve organization membership through trusted server-side context.
4. Validate active support-plan assignment.
5. Set default ticket priority to Normal.
6. Implement ticket assignment.
7. Implement ticket reassignment.
8. Implement priority changes.
9. Implement status transitions.
10. Implement ticket closure and reopening.

#### Deliverables

- Ticket application services.
- Ticket API endpoints.
- Ticket validation rules.
- Unit and integration tests.

#### Acceptance Criteria

- A ticket belongs to exactly one organization.
- The organization identifier comes from trusted server-side identity information.
- Users cannot access another organization's tickets.
- New tickets require an active support-plan assignment.
- Default priority is Normal.
- Only permitted ticket status transitions are accepted.
- Tickets cannot be closed before reaching Resolved.

---

### Phase 7 — Ticket Communication and History

**Priority:** High  
**Status:** Planned

Implement customer-visible ticket communication.

#### Activities

1. Allow authorized organization users to add ticket updates.
2. Allow authorized support agents to add ticket updates.
3. Validate ticket access for each author.
4. Maintain author type and author identifier.
5. Preserve communication history.
6. Retrieve ticket communication history.

#### Deliverables

- Ticket communication services.
- Ticket update API endpoints.
- Communication authorization policies.
- Integration tests.

#### Acceptance Criteria

- Every update belongs to an existing ticket.
- Every update identifies its author.
- Organization users can only access tickets belonging to their organization.
- Support agents must be active and authorized.
- Version 1 updates are customer-visible.
- Communication history is retained.

---

### Phase 8 — Audit and SLA Integration

**Priority:** High  
**Status:** Planned

Integrate Support operations with the Audit Module and implement SLA calculations.

#### Activities

1. Define audit events for important Support operations.
2. Integrate with the Audit Module contract.
3. Record support-ticket status changes.
4. Record ticket assignment and priority changes.
5. Record support-plan assignment changes.
6. Identify the first meaningful support-agent response.
7. Calculate response SLA.
8. Identify the first transition to Resolved.
9. Calculate resolution SLA.
10. Handle ticket reopening without overwriting original SLA measurements.

#### Deliverables

- Audit integration.
- SLA calculation services.
- SLA tests.
- Audit integration tests.

#### Acceptance Criteria

- Audit records identify the actor type and actor identifier correctly.
- Support does not directly modify Audit Module tables.
- Automatic acknowledgements do not count as meaningful agent responses.
- Response SLA uses ticket creation and first meaningful agent response timestamps.
- Resolution SLA uses ticket creation and first transition to Resolved.
- Reopening does not overwrite original response or first-resolution measurements.
- SLA calculations use the support-plan targets applicable at ticket creation.

---

### Phase 9 — Integration, Security and Quality Assurance

**Priority:** Critical  
**Status:** Planned

Verify the completed Support Module as an integrated system.

#### Activities

1. Execute unit tests.
2. Execute integration tests.
3. Test organization isolation.
4. Test support-agent authorization.
5. Test organization-user authorization.
6. Test invalid ticket status transitions.
7. Test support-plan expiration.
8. Test ticket reopening.
9. Test SLA calculations.
10. Test audit integration.
11. Review logging and sensitive-data handling.
12. Review API validation and error responses.
13. Perform code quality and architecture checks.

#### Deliverables

- Automated test suite.
- Security verification results.
- Architecture test results.
- Implementation documentation.

#### Acceptance Criteria

- All critical automated tests pass.
- Cross-organization access is prevented.
- Unauthorized support-agent operations are rejected.
- Database ownership boundaries are maintained.
- Audit and SLA behavior matches approved requirements.
- No sensitive credentials are exposed through logs or API responses.

---

## 5. Development and Testing Standards

All implementation work must follow these standards.

### 5.1 Code Quality

- Use clear naming conventions.
- Follow SOLID principles where appropriate.
- Keep business logic out of controllers.
- Avoid unnecessary abstractions.
- Keep module boundaries explicit.
- Use asynchronous operations for database and I/O operations.
- Pass cancellation tokens where appropriate.

### 5.2 Database Standards

- Use Entity Framework Core configurations.
- Avoid uncontrolled database schema changes.
- Keep migrations within the owning module.
- Use explicit indexes and constraints.
- Store timestamps in UTC.
- Never expose database credentials to clients.

### 5.3 Testing Standards

Each feature should include appropriate:

- Unit tests.
- Integration tests.
- Authorization tests.
- Validation tests.
- Architecture tests where module boundaries are involved.

Tests should verify expected behavior as well as important failure conditions.

### 5.4 Git Standards

Each implementation task should be committed independently.

Suggested commit message format:

`feat(support): add support plan management`

`test(support): add support plan validation tests`

`docs(support): document support agent authorization`

A commit should contain one logical change rather than unrelated modifications.

---

## 6. Implementation Dependencies

The following dependencies must be respected:

1. Support Agent identity and authorization design must precede protected support-agent endpoints.
2. Support Module foundation must precede Support database implementation.
3. Support database implementation must precede database-dependent business services.
4. Identity integration must be available before organization-dependent ticket operations.
5. Support-plan assignment must be available before ticket creation.
6. Ticket management must precede ticket communication and SLA calculations.
7. Audit integration must use the Audit Module contract.
8. Integration and security testing must verify the complete workflow.

The phases are an implementation sequence, not a requirement to build every feature in one large release. Each phase should be reviewed before the next begins.

---

## 7. Change Management

The approved Database Design and Support Requirements documents are the implementation baselines.

If implementation reveals a missing requirement or an architectural inconsistency:

1. Stop the affected implementation task.
2. Document the issue.
3. Identify the impact on existing modules and database ownership.
4. Propose a solution.
5. Update the relevant architecture or requirements document.
6. Review and approve the change.
7. Resume implementation using the updated baseline.

Database changes must not be introduced merely to simplify an isolated coding task if they compromise module ownership or create unnecessary coupling.

---

## 8. Definition of Done

A Support Module feature is considered complete only when:

- Business requirements are satisfied.
- Code follows approved module boundaries.
- Required database changes are implemented.
- Input validation is implemented.
- Authorization is enforced server-side.
- Automated tests pass.
- Error handling is appropriate.
- Documentation is updated.
- Changes are committed to Git.
- The implementation has been reviewed.

---

## 9. Current Status

**Current Phase:** Phase 0 — Support Agent Identity and Authorization Design

**Next Deliverable:** Support Agent Identity and Authorization Design Document.

No Support Module implementation should begin until the identity and authorization design has been reviewed and approved.

---

*End of Document*