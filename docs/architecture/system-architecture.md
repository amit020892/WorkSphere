# WorkSphere — System Architecture

**Document Version:** 2.3  
**Status:** Approved Version 1 Baseline  
**Last Updated:** 23 December 2026

---

## 1. Purpose

This document defines the high-level system architecture of WorkSphere, a multi-tenant project and task management SaaS platform.

WorkSphere allows multiple organizations to use the same application while maintaining strict organization-level data isolation.

The platform provides:

- Organization registration and management.
- Centralized user identity and authentication.
- Organization-specific roles and permissions.
- Subscription and feature entitlement management.
- Automatic tenant database provisioning.
- Project and task management.
- Centralized customer support.
- Platform auditing and administration.

The architecture is designed to support loose coupling, maintainability, scalability, security, and future module-level extensibility.

## 2. Architecture Principles

WorkSphere follows these architectural principles:

1. **Database per tenant:** Every organization receives its own operational database.
2. **Modular monolith:** Business capabilities are separated into independently owned modules within the backend application.
3. **Clear module ownership:** Every module owns its business logic, data access, entities, and database migrations.
4. **Loose coupling:** Modules communicate through explicit application contracts rather than directly accessing another module's internal implementation.
5. **Centralized identity:** User authentication and organization membership are managed centrally.
6. **Backend security:** Authentication, authorization, tenant isolation, and feature entitlement checks are enforced by the backend.
7. **Automatic provisioning:** Organization registration initiates an automated tenant database provisioning workflow.
8. **Independent feature entitlement:** Subscription, feature entitlement, and user permissions remain separate concepts.
9. **Secure configuration:** Database credentials are retrieved through a secure secret-management mechanism.
10. **Future extensibility:** Modules can be extracted into independent services when justified by business or operational requirements.

## 3. Architecture Decisions

| Area | Decision |
|---|---|
| Application type | Multi-tenant SaaS |
| Architecture style | Modular monolith |
| Tenant model | Database per organization |
| Platform database | Single Control Plane database |
| Tenant database | Dedicated database per organization |
| Database modularity | Logical schemas and separate DbContexts |
| Database provisioning | Automatic during organization registration |
| User membership | One user belongs to one organization |
| User roles | Exactly one assigned role per user at a time |
| Role management | Organization-managed custom roles |
| Default roles | WorkSphere-provided role templates |
| Authorization | Role-based access control |
| Feature availability | Subscription and organization feature entitlements |
| Support management | Centrally managed by WorkSphere |
| Cross-module communication | Explicit application contracts |
| Database access | Restricted to owning modules |
| Authentication | Central identity and membership database |
| Secret management | Azure Key Vault or equivalent secure provider |

## 4. High-Level Architecture

WorkSphere consists of two major data areas:

1. Control Plane.
2. Tenant Data Plane.

### 4.1 Control Plane

The Control Plane is the central platform responsible for managing organizations and their access to WorkSphere.

Responsibilities include:

- Organization registration and lifecycle management.
- User identity and authentication.
- Organization membership.
- Role and permission management.
- Subscription plan management.
- Feature catalog and feature entitlements.
- Tenant database registry.
- Tenant provisioning operations.
- Support plans, support-agent profiles, support tickets, and ticket communication.
- Support-agent authentication and Support-specific administration authorization, kept separate from organization-user roles. Platform Administrator identity and authorization, kept separate from Support and organization identities.
- Platform auditing and administration.

The Control Plane uses one shared SQL Server database.

Although the database is physically shared, its business data is logically separated into independently owned modules.

### 4.2 Tenant Data Plane

Each organization receives its own dedicated tenant database.

Responsibilities include:

- Projects.
- Project memberships.
- Tasks.
- Task comments.
- Organization-specific operational data.
- Future organization-level business modules.

The application resolves the correct tenant database on the server after validating the authenticated user's organization.

### 4.3 High-Level Architecture Diagram

```mermaid
flowchart TB
    UI[Angular Application]
    API[ASP.NET Core Web API]

    UI --> API

    subgraph CP[Control Plane]
        ID[Identity Module]
        AUTH[Authorization Module]
        SUB[Subscription Module]
        ENT[Entitlement Module]
        TM[Tenant Management Module]
        SUP[Support Module]
        SUPID[SupportIdentity Module]
        PA[Platform Administration Module]
        AUD[Audit Module]

        CDB[(Control Plane Database)]

        ID --> CDB
        AUTH --> CDB
        SUB --> CDB
        ENT --> CDB
        TM --> CDB
        SUP --> CDB
        SUPID --> CDB
        PA --> CDB
        AUD --> CDB
    end

    API --> ID
    API --> AUTH
    API --> SUB
    API --> ENT
    API --> TM
    API --> SUP
    API --> SUPID
    API --> PA
    API --> AUD

    TM --> T1[(Organization A Database)]
    TM --> T2[(Organization B Database)]
    TM --> TN[(Organization N Database)]

    subgraph TDB[Tenant Database Structure]
        PROJECTS[Projects Module]
        TASKS[Tasks Module]
    end

    T1 --> TDB
```

## 5. Application Architecture

WorkSphere uses a modular monolith architecture.

Support-agent identities are distinct from organization-user identities. For Support Module scope, support administrators are SupportAgents with explicit Support administration permissions. This Support-scoped authorization model must not be reused as an implicit authorization grant in other platform modules.

A modular monolith is a single deployable backend application containing multiple independently organized business modules.

Each module has clear responsibilities and owns its internal implementation.

### 5.1 Why Modular Monolith?

WorkSphere initially uses a modular monolith instead of microservices.

Benefits include:

- Easier development and debugging.
- Lower infrastructure complexity.
- Simpler deployment.
- Easier local development.
- Ability to maintain clear module boundaries.
- Possibility of extracting modules into separate services later.

Microservices will only be introduced when independent deployment, scaling, or operational requirements justify the additional complexity.

### 5.2 Control Plane Modules

| Module | Responsibilities | Database Schema |
|---|---|---|
| Identity | Organizations, users, identity and membership | `identity` |
| Authorization | Role templates, organization roles and permissions | `authorization` |
| Subscription | Plans and organization subscriptions | `subscription` |
| Entitlement | Feature catalog, plan features and overrides | `entitlement` |
| Tenant Management | Tenant database registration and provisioning | `tenant` |
| Support | Support plans, support-agent profiles, tickets and updates | `support` |
| Audit | Append-only platform and organization audit records | `audit` |

Each module owns:

- Domain entities.
- Business rules.
- Application services.
- Data access.
- EF Core DbContext.
- Entity configurations.
- Database migrations.
- Module-specific tests.

### 5.3 Tenant Modules

Each tenant database contains independently owned operational modules.

| Module | Responsibilities | Database Schema |
|---|---|---|
| Projects | Projects and project memberships | `projects` |
| Tasks | Tasks and task comments | `tasks` |

Each tenant module has its own DbContext and owns its database tables.

### 5.4 Module Communication Rules

The following rules are mandatory:

1. A module must not directly modify another module's tables.
2. A module must not depend on another module's internal EF Core entities.
3. A module must not access another module's DbContext directly.
4. Modules must communicate through application contracts.
5. Shared building blocks must contain technical abstractions, not unrestricted business-data access.
6. Cross-module workflows must explicitly handle transaction boundaries.
7. Durable asynchronous workflows should use an outbox or equivalent reliable messaging mechanism where necessary.
8. Architecture tests must enforce module dependency restrictions.

Separate DbContexts alone do not guarantee loose coupling. Project references, code visibility, database permissions, and automated architecture tests must enforce these rules.

### 5.5 Module Interaction Example

When a user creates a project:

1. API authenticates the user.
2. Identity validates the user's organization membership.
3. Entitlement checks whether Project Management is enabled.
4. Authorization checks whether the user has permission to create projects.
5. Projects module executes the project creation operation.
6. Audit module records the required audit event.

The Projects module must not directly query Identity, Authorization, or Entitlement tables.

It uses their defined application contracts.

## 6. Technology Architecture

| Layer | Proposed Technology |
|---|---|
| Frontend | Angular |
| Backend | ASP.NET Core Web API |
| Application architecture | Modular monolith with Clean Architecture principles |
| ORM | Entity Framework Core |
| Database | SQL Server / Azure SQL Database |
| Authentication | ASP.NET Core Identity or approved identity provider |
| Authorization | Application-level RBAC |
| Secret management | Azure Key Vault |
| Hosting | Azure App Service or appropriate Azure compute |
| Background processing | Hosted worker or Azure background-processing service |
| Monitoring | Azure Application Insights |
| CI/CD | Azure DevOps |
| Testing | xUnit and appropriate integration/architecture testing tools |

Final Azure services and deployment topology will be decided during implementation architecture.

## 7. Organization Registration and Tenant Provisioning

Organization registration is an orchestrated background workflow.

### 7.1 Registration Workflow

1. Organization administrator submits the registration form.
2. WorkSphere validates registration details.
3. Identity module creates an organization with `Provisioning` status.
4. Subscription module assigns the default subscription.
5. Entitlement module establishes initial feature access.
6. Authorization module creates organization roles from platform templates.
7. Authorization module copies the template permissions to the organization roles.
8. Tenant Management module provisions a dedicated tenant database.
9. Tenant Management module runs the required tenant database migrations.
10. Tenant Management module stores database metadata and secure secret references.
11. Identity module creates the initial organization administrator.
12. Authorization module assigns the administrator role.
13. WorkSphere verifies that all mandatory provisioning operations have succeeded.
14. Identity module changes the organization status to `Active`.
15. WorkSphere sends registration confirmation.

The organization must not become active until all mandatory provisioning steps have succeeded.

### 7.2 Provisioning Reliability

Tenant database creation and Control Plane updates cannot be treated as one ordinary SQL transaction because they may involve separate databases and external Azure services.

Provisioning must use:

- Background processing.
- Explicit operation states.
- Retryable operations.
- Idempotent steps.
- Failure logging.
- Correlation identifiers.
- Safe recovery procedures.
- Administrative intervention for unrecoverable failures.

Suggested states:

`Pending`, `Provisioning`, `Active`, `Failed`, `Suspended`, `Deprovisioning`, `Deprovisioned`.

### 7.3 Provisioning Failure

If provisioning fails:

- The organization must not become active.
- The failure must be recorded.
- Completed operations must not be repeated unsafely.
- The workflow must support retry.
- Partial resources must be handled through a controlled recovery process.

## 8. Authentication and Tenant Resolution

The application must never trust a tenant identifier or database connection string supplied by the browser.

### 8.1 Login Flow

1. User submits login credentials.
2. API validates identity against the Control Plane.
3. API verifies that the user is active.
4. API verifies that the organization is active.
5. API loads the user's assigned organization role.
6. API issues a signed authentication token containing stable identity claims such as `UserId` and `OrganizationId`.

### 8.2 Protected Request Flow

1. API validates the authentication token.
2. API obtains the trusted `OrganizationId` claim.
3. API resolves the organization's tenant database metadata.
4. API retrieves the required database credentials through the secret reference.
5. API creates the appropriate tenant module DbContext.
6. API checks the user's permissions.
7. API checks the organization's feature entitlements when required.
8. API executes the operation against the selected tenant database.

### 8.3 Security Rules

- Tenant identifiers supplied by the browser must not override authenticated organization identity.
- Database credentials must never be exposed to Angular.
- Database credentials must never be included in JWT claims.
- Tenant connections must be resolved server-side.
- Connection information should be cached only with appropriate expiration and invalidation.
- Use least-privilege database identities.
- Do not allow arbitrary tenant database selection through API parameters.

## 9. Subscription and Feature Entitlement Architecture

WorkSphere maintains three separate concepts:

1. Subscription.
2. Feature entitlement.
3. User permission.

### 9.1 Subscription

Defines the package purchased by an organization.

Examples:

- Basic.
- Professional.
- Enterprise.

The Subscription module manages subscription lifecycle and history.

### 9.2 Feature Entitlement

Determines whether an organization can access a particular WorkSphere feature.

Entitlement evaluation considers:

- Subscription status.
- Subscription validity period.
- Features included in the subscription plan.
- Organization-specific feature overrides.
- Trial and add-on entitlements.
- Platform-level restrictions where applicable.

The Entitlement module owns the final feature-access decision.

### 9.3 User Permission

Determines whether an individual user can perform an action within an enabled feature.

The Authorization module manages user roles and permissions.

### 9.4 Access Evaluation

For a feature-protected operation, both conditions must pass:

- The organization's feature entitlement allows access.
- The user's assigned role grants the required permission.

For example, an employee can create a project only if Project Management is enabled for the organization and the employee's role includes `projects.create`.

A subscription downgrade must not delete tenant data. It may restrict access to features while preserving the underlying records.

## 10. Role-Based Authorization

WorkSphere provides default role templates.

Examples:

- Admin.
- ProjectManager.
- Developer.

Organizations can create custom roles using permissions from the central WorkSphere permission catalog.

### 10.1 Authorization Rules

- One user belongs to one organization.
- One user has exactly one assigned organization role at a time.
- Each organization manages its own custom roles.
- WorkSphere centrally manages the permission catalog.
- Default role templates are copied during organization provisioning.
- Role inheritance is not supported in Version 1.
- The backend enforces authorization on every protected operation.
- Users cannot assign themselves elevated permissions.
- Role changes must be audited.

### 10.2 Role and Feature Evaluation

Feature access and user authorization are independent checks.

A user must not gain access simply because the organization has purchased a feature.

Similarly, a user permission must not override a disabled organization feature.

## 11. Support Management

Support management is a Control Plane responsibility.

WorkSphere centrally manages:

- Support plans.
- Organization support entitlements.
- Support agents.
- Support tickets.
- Ticket assignments.
- Ticket conversations and updates.
- Response and resolution targets.
- SLA monitoring and escalation.
- Support activity history.

Support entitlements are independent of application feature permissions.

Support agents are WorkSphere support personnel and must not be treated as ordinary organization users. Support administration is a Support-scoped permission granted to SupportAgent identities; it does not authorize subscription, entitlement, tenant, or other unrelated platform administration.

A general Platform Administrator identity and authorization model is not defined by the Version 1 architecture. Protected platform-administration endpoints (including subscription-plan administration and manual entitlement overrides) must not be implemented until a separate platform-administrator identity and authorization design is approved. Organization-user roles and SupportAgent permissions must not be repurposed to fill this gap.

Support operations must validate the organization and user references associated with support tickets.

## 12. Audit Management

Audit management is a Control Plane responsibility.

The Audit module records significant activities, including:

- Organization registration and lifecycle changes.
- User creation and deactivation.
- Role creation and permission changes.
- Role assignments.
- Subscription changes.
- Feature entitlement overrides.
- Tenant provisioning operations.
- Support-ticket changes.
- Administrative actions.

Audit records must not contain passwords, access tokens, or database secrets.

Normal application operations must not allow modification or deletion of historical audit records.

## 13. Database Architecture and Migration

WorkSphere uses a single Control Plane physical database with multiple logical module schemas.

Each module owns its own DbContext and migrations.

### 13.1 Control Plane DbContexts

| Module | DbContext |
|---|---|
| Identity | `IdentityDbContext` |
| Authorization | `AuthorizationDbContext` |
| Subscription | `SubscriptionDbContext` |
| Entitlement | `EntitlementDbContext` |
| Tenant Management | `TenantManagementDbContext` |
| Support | `SupportDbContext` |
| Audit | `AuditDbContext` |

### 13.2 Tenant DbContexts

| Module | DbContext |
|---|---|
| Projects | `ProjectDbContext` |
| Tasks | `TaskDbContext` |

### 13.3 Migration Ownership

- Each module owns its migrations.
- A module must not modify another module's schema through its migrations.
- Control Plane module migrations must be applied through a controlled deployment process.
- Tenant migrations must be applied during provisioning and subsequent tenant upgrades.
- Migration failures must be logged and recoverable.
- Destructive production migrations require explicit review and controlled execution.

Cross-module transactions must be coordinated explicitly. Separate DbContexts do not automatically provide a shared transaction. For durable cross-module events, Version 1 uses module-owned transactional outboxes and idempotent consumers as defined in Database Design. The source module commits its business change and outbox message atomically; delivery to Audit is retried and deduplicated.

## 14. Security Architecture

The following security principles are mandatory:

1. Enforce tenant isolation on the server.
2. Resolve tenant databases using trusted Control Plane records.
3. Never accept arbitrary database connection strings from clients.
4. Store database credentials in a secure secret store.
5. Use least-privilege database identities.
6. Validate permissions on every protected API operation.
7. Check feature entitlements independently from user permissions.
8. Protect role-management operations against privilege escalation.
9. Audit security-sensitive actions.
10. Use parameterized database operations.
11. Protect sensitive credentials and tokens.
12. Apply database backups, monitoring, and recovery procedures.
13. Prevent unauthorized cross-module data access.
14. Validate organization ownership for every cross-module reference.
15. Apply appropriate rate limiting and input validation to public endpoints.

## 15. Scalability and Future Considerations

The database-per-tenant approach supports:

- Tenant-specific backup and restore.
- Organization-level data isolation.
- Independent tenant database resource management.
- Tenant-specific operational monitoring.

It also introduces operational complexity:

- Database provisioning at scale.
- Coordinated schema migrations.
- Connection pooling and connection management.
- Tenant database monitoring.
- Backup and restore automation.
- Cross-tenant reporting.
- Provisioning retry and recovery.

These concerns must be addressed before production deployment.

### 15.1 Future Module Extraction

A module may be extracted into an independent service when there is a justified need for:

- Independent deployment.
- Independent scaling.
- Separate operational ownership.
- Different availability or performance requirements.

Module extraction must preserve the existing business contracts and data ownership rules.

## 16. Out of Scope for Version 1

The following capabilities are not part of the initial release:

- A user belonging to multiple organizations.
- Multiple simultaneous roles per user.
- Role inheritance.
- Customer-defined permission definitions.
- Cross-tenant business data queries.
- Fully automated subscription payment processing.
- Advanced billing proration.
- Separate physical database for every business module.
- Independent microservice deployment for all modules.

## 17. Architecture Acceptance Criteria

The architecture is acceptable when:

- [ ] Every active organization has exactly one registered active tenant database.
- [ ] Users cannot access another organization's tenant database.
- [ ] Every user belongs to exactly one organization.
- [ ] Every active user has exactly one assigned organization role.
- [ ] Organization-specific roles cannot be assigned across organizations.
- [ ] Organizations can manage their own custom roles.
- [ ] The platform centrally manages the permission catalog.
- [ ] Organization feature entitlements are checked by the backend.
- [ ] User permissions are checked by the backend.
- [ ] Subscription, entitlement, and authorization remain separate.
- [ ] Failed provisioning does not activate an incomplete organization.
- [ ] Tenant database credentials are not exposed to the browser.
- [ ] Every module owns its database schema and DbContext.
- [ ] Modules communicate through explicit application contracts.
- [ ] Architecture tests prevent unauthorized module dependencies.
- [ ] Support management works independently of tenant business databases.
- [ ] Audit records capture security-sensitive operations.
- [ ] Database migrations can be applied and recovered safely.

## 18. Related Documents

| Document | Purpose |
|---|---|
| `docs/architecture/database-design.md` | Database structure, table ownership and relationships |
| `docs/architecture/multi-tenancy-architecture.md` | Tenant isolation, resolution and provisioning details |
| `docs/requirements/software-requirements.md` | Overall functional and non-functional requirements |
| `docs/requirements/subscription-requirements.md` | Subscription and feature entitlement requirements |
| `docs/requirements/support-requirements.md` | Support and SLA requirements |

---

## 19. Final Architecture Statement

WorkSphere uses a database-per-tenant architecture with a centralized Control Plane and a modular monolith backend.

Each business module owns its data, database context, migrations, and business rules.

Modules communicate through explicit application contracts rather than depending on one another's internal data access.

This architecture provides a maintainable foundation for strict tenant isolation, controlled change impact, and future scalability.
