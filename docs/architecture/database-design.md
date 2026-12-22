# WorkSphere — Database Design

**Document Version:** 3.3  
**Status:** Approved Version 1 Baseline  
**Last Updated:** 22 December 2026

---

## 1. Purpose

This document defines the database architecture, logical modules, table ownership, relationships, constraints, and data-integrity rules for WorkSphere.

The primary database-design objectives are:

1. Strict organization-level data isolation.
2. Loose coupling between business modules.
3. Clear ownership of tables and database operations.
4. Minimal impact when an individual module changes.
5. Consistent data integrity and security.
6. Support for future scalability without unnecessary infrastructure complexity.
7. Maintainable Entity Framework Core implementation.

This document is the baseline for database implementation. Any change to these decisions should be documented through an architecture decision record (ADR).

## 2. Database Architecture

WorkSphere uses a database-per-tenant architecture combined with a modular monolith application architecture.

There are two database categories:

### 2.1 Control Plane Database

The Control Plane database stores platform-wide information required to operate WorkSphere.

It manages:

- Organizations
- User identities
- Authentication-related information
- Organization-specific roles and permissions
- Subscription plans
- Feature entitlements
- Tenant database metadata
- Tenant provisioning operations
- WorkSphere support operations
- Audit records

There is one shared Control Plane database for the WorkSphere platform.

### 2.2 Tenant Database

Every organization receives its own dedicated database.

A tenant database stores organization-specific operational information, including:

- Projects
- Project members
- Tasks
- Task comments
- Future organization-level operational modules

Tenant data must never be shared between organizations.

### 2.3 High-Level Architecture

```mermaid
flowchart TB
    API[WorkSphere API]

    API --> CP[Control Plane Database]

    CP --> ID[Identity]
    CP --> AUTH[Authorization]
    CP --> SUB[Subscription]
    CP --> ENT[Entitlement]
    CP --> TM[Tenant Management]
    CP --> SUP[Support]
    CP --> AUD[Audit]

    TM --> T1[Tenant Database A]
    TM --> T2[Tenant Database B]
    TM --> T3[Tenant Database C]

    T1 --> P1[Projects Schema]
    T1 --> TK1[Tasks Schema]

    T2 --> P2[Projects Schema]
    T2 --> TK2[Tasks Schema]

    T3 --> P3[Projects Schema]
    T3 --> TK3[Tasks Schema]
```

## 3. Database Modularity Strategy

### 3.1 Selected Approach

WorkSphere will use **logical modularity**, not a separate physical database for every business module.

This means:

- One Control Plane physical database.
- Multiple independently owned logical modules.
- Separate EF Core `DbContext` for each module.
- Separate database schemas for module-owned tables.
- Explicit contracts for communication between modules.
- No unrestricted cross-module table access.

Tenant databases will follow the same principle.

### 3.2 Why This Approach?

Separate physical databases for every module would introduce additional operational complexity, distributed transactions, and deployment overhead.

For the initial version, logical separation provides a practical balance between maintainability and scalability.

If a module eventually needs independent scaling or deployment, it can be extracted into a separate service and database.

### 3.3 Database Ownership Rules

The following rules are mandatory:

1. Every table must have exactly one owning module.
2. A module can create, read, update, and delete its own tables.
3. A module must not directly modify another module's tables.
4. A module must not depend on another module's internal EF Core entities.
5. Cross-module communication must use explicit application contracts.
6. Each module owns its EF Core `DbContext`, entity configurations, and migrations.
7. Database schemas must reflect module ownership.
8. Shared infrastructure must not become a shared business-data access layer.
9. Version 1 must not introduce foreign keys across independently owned modules. Cross-module references must be validated through application contracts. Any future exception requires an ADR and approval before implementation.

Separate `DbContext` instances alone do not guarantee loose coupling. Project references, code visibility, database permissions, and architecture tests must also enforce these boundaries.

### 3.4 Module Communication

Modules communicate through application-level interfaces.

For example, the Projects module should not query subscription tables to determine whether an organization can use project management.

Instead, it should use an entitlement contract such as:

```csharp
public interface IFeatureEntitlementService
{
    Task<bool> IsFeatureEnabledAsync(
        Guid organizationId,
        string featureCode,
        CancellationToken cancellationToken);
}
```

Similarly, authorization decisions should be requested through an authorization contract rather than by directly querying role tables.

### 3.5 Reliable Event Delivery — Transactional Outbox

A module that must publish a durable cross-module event shall own an `OutboxMessages` table in its own schema and migration history. This is module-owned infrastructure data, not a shared business-data table.

The initial table contract is:

| Column | Type | Constraints |
|---|---|---|
| OutboxMessageId | uniqueidentifier | PK; stable event identifier |
| EventType | nvarchar(200) | NOT NULL |
| Payload | nvarchar(max) | NOT NULL; versioned event payload |
| OccurredAtUtc | datetime2 | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| ProcessedAtUtc | datetime2 | NULL |
| AttemptCount | int | NOT NULL |
| LastError | nvarchar(2000) | NULL |

The producing module shall insert the outbox row in the same local transaction as the business change. A dispatcher shall retry unprocessed messages with bounded backoff, record delivery attempts, and mark a message processed only after the receiving contract confirms successful handling. Consumers must deduplicate using `OutboxMessageId`. Outbox retention and operational monitoring shall be defined before production deployment.

The Audit Module shall persist the source event identifier in `AuditLogs.SourceEventId` and enforce uniqueness for non-NULL values. This makes audit consumption idempotent when a message is delivered more than once. Audit records remain owned exclusively by the Audit Module.

The outbox does not create a distributed transaction across modules or databases. It provides reliable, retryable delivery with at-least-once semantics.

Cross-module workflows must be coordinated explicitly. Separate DbContexts do not automatically share a transaction, even when they use the same physical database. Version 1 shall use a **module-owned transactional outbox** for cross-module events that must be delivered reliably (including required audit events). The event-producing module writes its business change and its outbox message in the same local database transaction. A background dispatcher delivers the message through the receiving module's application contract and retries failed deliveries. Delivery is at-least-once; consumers must therefore be idempotent. No module may write directly to another module's tables.

## 4. Control Plane Database

The Control Plane database contains the following logical modules.

| Module | Schema | Responsibility |
|---|---|---|
| Identity | `identity` | Users and authentication identities |
| Authorization | `authorization` | Roles, permissions, and assignments |
| Subscription | `subscription` | Plans and organization subscriptions |
| Entitlement | `entitlement` | Features and organization feature access |
| Tenant Management | `tenant` | Tenant database registration and provisioning |
| Support | `support` | Support plans, agents, tickets, and updates |
| Audit | `audit` | Platform audit records |

Each module owns its tables and its corresponding EF Core `DbContext`.

---

## 5. Identity Module

**Schema:** `identity`  
**DbContext:** `IdentityDbContext`

### 5.1 Organizations

Stores organization registration and lifecycle information.

| Column | Type | Constraints |
|---|---|---|
| OrganizationId | uniqueidentifier | PK |
| Name | nvarchar(200) | NOT NULL |
| Slug | nvarchar(100) | NOT NULL, UNIQUE |
| Email | nvarchar(256) | NOT NULL |
| Status | nvarchar(30) | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |

Suggested organization statuses:

- Provisioning
- Active
- Suspended
- Failed
- Deactivated

### 5.2 Users

Stores organization user accounts and identity information.

| Column | Type | Constraints |
|---|---|---|
| UserId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| Email | nvarchar(256) | NOT NULL |
| NormalizedEmail | nvarchar(256) | NOT NULL |
| PasswordHash | nvarchar(max) | NULL |
| FirstName | nvarchar(100) | NOT NULL |
| LastName | nvarchar(100) | NOT NULL |
| IsActive | bit | NOT NULL |
| EmailConfirmed | bit | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |

Constraints:

- One user belongs to exactly one organization.
- A user cannot belong to multiple organizations.
- Unique constraint on `(OrganizationId, NormalizedEmail)`.
- `OrganizationId` references the organization through the Identity module's organization ownership boundary.
- Users must have one organization role assignment, managed by the Authorization module.
- A user must not be activated until organization provisioning succeeds.

**Important:** Organization ownership and user identity are managed by the Identity module. The Authorization module manages role assignments independently.

Authentication-related fields may be expanded later to support external identity providers, refresh tokens, multi-factor authentication, and login history.

---

## 6. Authorization Module

**Schema:** `authorization`  
**DbContext:** `AuthorizationDbContext`

### 6.1 RoleTemplates

Stores WorkSphere-provided default role templates.

| Column | Type | Constraints |
|---|---|---|
| RoleTemplateId | uniqueidentifier | PK |
| Name | nvarchar(100) | NOT NULL |
| Code | nvarchar(50) | NOT NULL, UNIQUE |
| Description | nvarchar(500) | NULL |
| IsActive | bit | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |

Example templates:

- Admin
- ProjectManager
- Developer

Templates are platform-managed. They are copied into organization-specific roles during organization provisioning.

### 6.2 Permissions

Stores the centralized WorkSphere permission catalog.

| Column | Type | Constraints |
|---|---|---|
| PermissionId | uniqueidentifier | PK |
| Name | nvarchar(150) | NOT NULL |
| Code | nvarchar(100) | NOT NULL, UNIQUE |
| Description | nvarchar(500) | NULL |
| ModuleCode | nvarchar(50) | NOT NULL |
| IsActive | bit | NOT NULL |

Example permission codes:

- `projects.view`
- `projects.create`
- `projects.update`
- `projects.delete`
- `tasks.assign`
- `tasks.update`
- `users.invite`
- `roles.manage`

Permissions are platform-defined. Organizations can assign allowed permissions to their custom roles but cannot create arbitrary platform permission codes.

### 6.3 RoleTemplatePermissions

Maps default role templates to permissions.

| Column | Type | Constraints |
|---|---|---|
| RoleTemplateId | uniqueidentifier | PK, FK |
| PermissionId | uniqueidentifier | PK, FK |

Composite primary key:

`(RoleTemplateId, PermissionId)`

Both foreign keys reference tables owned by the Authorization module.

### 6.4 OrganizationRoles

Stores organization-specific roles.

| Column | Type | Constraints |
|---|---|---|
| RoleId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| Name | nvarchar(100) | NOT NULL |
| Description | nvarchar(500) | NULL |
| IsSystemRole | bit | NOT NULL |
| IsActive | bit | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |

Constraints:

- Unique `(OrganizationId, Name)`.
- Default roles are copied from RoleTemplates.
- Organizations can create custom roles.
- System roles are protected from unauthorized modification or deletion.
- Each role belongs to one organization.

### 6.5 OrganizationRolePermissions

Maps organization roles to permissions.

| Column | Type | Constraints |
|---|---|---|
| RoleId | uniqueidentifier | PK, FK |
| PermissionId | uniqueidentifier | PK, FK |

Composite primary key:

`(RoleId, PermissionId)`

### 6.6 UserRoleAssignments

Stores the role assigned to each user.

| Column | Type | Constraints |
|---|---|---|
| UserId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| RoleId | uniqueidentifier | NOT NULL |
| AssignedAtUtc | datetime2 | NOT NULL |
| AssignedByUserId | uniqueidentifier | NOT NULL |

Constraints:

- One current role per user.
- `UserId` is unique.
- Composite relationship `(OrganizationId, RoleId)` references an organization-specific role.
- The assigned user and role must belong to the same organization.
- The user must be an active member of the organization.

The Authorization Module shall validate through the Identity application contract that the user exists, is active, and belongs to the specified organization. It shall also validate that the role exists, is active, and belongs to that same organization. These checks are mandatory on every assignment or reassignment. Version 1 shall not add a cross-module foreign key or depend on Identity's internal EF Core entities.

Role assignment and role-management operations must enforce authorization on the server.

**Version 1 decision:** A role is an independent permission set. Role inheritance and role hierarchies are out of scope.

---

## 7. Subscription Module

**Schema:** `subscription`  
**DbContext:** `SubscriptionDbContext`

### 7.1 SubscriptionPlans

Stores WorkSphere subscription packages.

| Column | Type | Constraints |
|---|---|---|
| SubscriptionPlanId | uniqueidentifier | PK |
| Name | nvarchar(100) | NOT NULL |
| Code | nvarchar(50) | NOT NULL, UNIQUE |
| Description | nvarchar(500) | NULL |
| Price | decimal(18,2) | NOT NULL |
| BillingCycle | nvarchar(30) | NOT NULL |
| IsActive | bit | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |

Example plans:

- Basic
- Professional
- Enterprise

### 7.2 OrganizationSubscriptions

Stores subscription assignments for organizations.

| Column | Type | Constraints |
|---|---|---|
| OrganizationSubscriptionId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| SubscriptionPlanId | uniqueidentifier | NOT NULL |
| StartDateUtc | datetime2 | NOT NULL |
| EndDateUtc | datetime2 | NULL |
| Status | nvarchar(30) | NOT NULL |
| IsCurrent | bit | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |

Constraints:

- A subscription assignment belongs to one organization.
- Subscription plans are managed by the Subscription module.
- An organization can have historical subscription records.
- A filtered unique index on `OrganizationId` where `IsCurrent = 1` ensures at most one current assignment.
- Application logic must ensure that current subscription dates and status are valid.

Suggested statuses:

- Pending
- Trial
- Active
- PastDue
- Cancelled
- Expired
- Suspended

The subscription module does not directly grant permissions to users. It provides the subscription information used by the Entitlement module.

---

## 8. Entitlement Module

**Schema:** `entitlement`  
**DbContext:** `EntitlementDbContext`

### 8.1 FeatureCatalog

Stores features available in WorkSphere.

| Column | Type | Constraints |
|---|---|---|
| FeatureId | uniqueidentifier | PK |
| Name | nvarchar(150) | NOT NULL |
| Code | nvarchar(100) | NOT NULL, UNIQUE |
| Description | nvarchar(500) | NULL |
| IsActive | bit | NOT NULL |

Example features:

- Project Management
- Task Management
- Advanced Reporting
- Team Management
- Custom Roles

### 8.2 PlanFeatures

Maps subscription plans to available features.

| Column | Type | Constraints |
|---|---|---|
| SubscriptionPlanId | uniqueidentifier | PK |
| FeatureId | uniqueidentifier | PK |

Composite primary key:

`(SubscriptionPlanId, FeatureId)`

These are logical references to the Subscription module's plan identifiers. They are validated through the subscription application contract rather than unrestricted cross-module table access.

### 8.3 OrganizationFeatureOverrides

Stores organization-specific feature entitlement overrides.

| Column | Type | Constraints |
|---|---|---|
| OrganizationFeatureOverrideId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| FeatureId | uniqueidentifier | NOT NULL |
| IsEnabled | bit | NOT NULL |
| Reason | nvarchar(500) | NULL |
| ValidFromUtc | datetime2 | NOT NULL |
| ValidUntilUtc | datetime2 | NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| CreatedBy | uniqueidentifier | NOT NULL |

Constraints:

- Effective override periods for the same organization and feature must not overlap.
- `ValidUntilUtc`, when supplied, must be later than `ValidFromUtc`.
- Concurrent override changes must be serialized or protected by an equivalent concurrency-control strategy.
- Overrides can enable or disable features independently of the plan mapping.
- Changes must be auditable.
- Expired overrides must not be treated as active.
- Historical override records must be retained according to the platform data-retention policy.

### 8.4 Feature Entitlement Evaluation

The effective feature entitlement is calculated using:

1. Organization subscription status.
2. Subscription plan features.
3. Organization-specific feature overrides.
4. Platform-level restrictions, where applicable.

The final entitlement decision is made by the Entitlement module.

**Important distinction:**

- Subscription determines what package an organization has purchased.
- Entitlement determines which features the organization can access.
- Authorization determines what an individual user can do within those features.

A subscription downgrade must not delete existing tenant data. It may restrict access to features while preserving the underlying records.

---

## 9. Tenant Management Module

**Schema:** `tenant`  
**DbContext:** `TenantManagementDbContext`

### 9.1 TenantDatabases

Stores tenant database registration and connection-secret metadata.

| Column | Type | Constraints |
|---|---|---|
| TenantDatabaseId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| DatabaseName | nvarchar(200) | NOT NULL |
| ServerIdentifier | nvarchar(200) | NOT NULL |
| SecretReference | nvarchar(500) | NOT NULL |
| Provider | nvarchar(50) | NOT NULL |
| Status | nvarchar(30) | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |

Constraints:

- One active tenant database registration per organization in Version 1. Enforce this with a filtered unique index on `OrganizationId` for rows whose status is `Active`.
- Historical, failed, suspended, and decommissioned registrations may be retained; a replacement registration must not overwrite historical metadata.
- Database metadata belongs to the Tenant Management module.
- `SecretReference` identifies the secret in a secure secret store.
- Plaintext database passwords and connection strings must never be stored in this table.

Suggested statuses:

- Provisioning
- Active
- Failed
- Suspended
- Decommissioned

### 9.2 ProvisioningOperations

Stores tenant provisioning workflow information.

| Column | Type | Constraints |
|---|---|---|
| ProvisioningOperationId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| OperationType | nvarchar(50) | NOT NULL |
| IdempotencyKey | nvarchar(100) | NOT NULL, UNIQUE |
| Status | nvarchar(30) | NOT NULL |
| AttemptCount | int | NOT NULL |
| StartedAtUtc | datetime2 | NULL |
| CompletedAtUtc | datetime2 | NULL |
| LastError | nvarchar(max) | NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |

Provisioning operations shall use a stable idempotency key. Repeated requests for the same logical operation must return or resume the existing operation rather than create duplicate tenant databases or duplicate initial records. Concurrent workers must claim operations safely so the same operation is not executed concurrently.

Provisioning must be:

- Background-driven.
- Retryable.
- Idempotent.
- Logged.
- Recoverable after partial failure.

The organization must remain in Provisioning status until all mandatory provisioning steps have succeeded.

### 9.3 Organization Registration Workflow

The registration workflow must perform the following steps:

1. Create an organization with Provisioning status.
2. Assign the default subscription.
3. Calculate and store initial feature entitlements as required by the entitlement implementation.
4. Create organization-specific roles from default templates.
5. Copy template permissions to the new organization roles.
6. Provision a new tenant database.
7. Run tenant database migrations.
8. Store tenant database metadata and secret reference.
9. Create the initial organization administrator.
10. Assign the administrator role.
11. Activate the organization only after successful completion.

If any mandatory step fails, the workflow must record the failure and support safe retry or recovery.

The initial administrator must not be able to access the organization before provisioning is complete.

### 9.4 Tenant Database Resolution

The API must resolve the tenant database server-side.

The process must:

1. Authenticate the user.
2. Obtain the user's organization identity from trusted authentication context.
3. Resolve the organization’s tenant database metadata.
4. Retrieve the required secret using Azure Key Vault or an equivalent secure provider.
5. Construct the database connection server-side.
6. Create or retrieve the appropriate tenant module DbContext.

The browser must never provide a trusted tenant connection string or choose an arbitrary tenant database.

Database credentials must not be included in JWT claims.

Use managed identity wherever supported.

---

## 10. Support Module

**Schema:** `support`  
**DbContext:** `SupportDbContext`

WorkSphere centrally manages organization-level support services.

Support entitlements are distinct from application feature entitlements and user permissions.

### 10.1 SupportPlans

Stores WorkSphere support packages. Response and resolution targets must be positive when configured. Once a support plan has been referenced by an organization assignment, its target values and meaning are immutable. A changed target requires a new support plan; the old plan and its history remain available for historical SLA calculations.

| Column | Type | Constraints |
|---|---|---|
| SupportPlanId | uniqueidentifier | PK |
| Name | nvarchar(100) | NOT NULL |
| Code | nvarchar(50) | NOT NULL, UNIQUE |
| Description | nvarchar(500) | NULL |
| ResponseTimeHours | int | NOT NULL |
| ResolutionTargetHours | int | NULL |
| IsActive | bit | NOT NULL |

### 10.2 OrganizationSupportPlans

Stores the support plan assigned to an organization.

| Column | Type | Constraints |
|---|---|---|
| OrganizationSupportPlanId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| SupportPlanId | uniqueidentifier | NOT NULL |
| StartDateUtc | datetime2 | NOT NULL |
| EndDateUtc | datetime2 | NULL |
| IsActive | bit | NOT NULL |

Effective assignment periods for the same organization must not overlap. The end date, when supplied, must be later than the start date. Concurrent assignment changes must be serialized or protected by an equivalent concurrency-control strategy. An assignment must reference an existing SupportPlan. Once a plan is used by an assignment, its response and resolution targets must not be modified; create a new plan for changed targets. These Support rules are enforced by Support-owned transactional operations.

### 10.3 SupportAgents

Stores WorkSphere support-agent information.

| Column | Type | Constraints |
|---|---|---|
| SupportAgentId | uniqueidentifier | PK |
| DisplayName | nvarchar(200) | NOT NULL |
| Email | nvarchar(256) | NOT NULL, UNIQUE |
| IsActive | bit | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |

`SupportAgents` stores the Support Module's support-personnel profile; it does not store passwords, access tokens, or other authentication credentials. Support-agent authentication and permission assignment are intentionally not defined by this table and must be approved in the Support Agent Identity and Authorization Design before implementation. Organization-user roles must never grant support-agent access.

For Support Module administration, a platform support administrator is a SupportAgent identity granted explicit platform-level Support administration permissions. This definition is limited to Support operations and does not define a general-purpose platform administrator identity for unrelated modules. Authentication-provider subject mapping and any required schema change must be decided before implementation.

### 10.4 SupportTickets

Stores organization support tickets.

| Column | Type | Constraints |
|---|---|---|
| SupportTicketId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NOT NULL |
| CreatedByUserId | uniqueidentifier | NOT NULL |
| AssignedSupportAgentId | uniqueidentifier | NULL |
| Subject | nvarchar(250) | NOT NULL |
| Description | nvarchar(max) | NOT NULL |
| Priority | nvarchar(30) | NOT NULL |
| Status | nvarchar(30) | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |
| ClosedAtUtc | datetime2 | NULL |

The support module must validate the creator's organization membership through the Identity module contract.

It must also validate that any assigned support agent exists and is active.

### 10.5 SupportTicketUpdates

Stores ticket history and communication.

| Column | Type | Constraints |
|---|---|---|
| SupportTicketUpdateId | uniqueidentifier | PK |
| SupportTicketId | uniqueidentifier | NOT NULL |
| UpdatedByType | nvarchar(30) | NOT NULL; `OrganizationUser`, `SupportAgent`, or `System` |
| UpdatedById | uniqueidentifier | NULL for `System`; required otherwise |
| Message | nvarchar(max) | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |

Ticket updates belong to the Support module and must reference a ticket owned by that module. Enforce author consistency with CHECK constraint `CK_SupportTicketUpdates_UpdatedByType_UpdatedById`: `OrganizationUser` and `SupportAgent` require a non-NULL `UpdatedById`; `System` may use NULL. The Support Module validates non-system author existence, active status, and authorization through the appropriate application contracts. All Version 1 updates are customer-visible; internal-only notes require a future visibility-model change.

---

## 11. Audit Module

**Schema:** `audit`  
**DbContext:** `AuditDbContext`

### 11.1 AuditLogs

Stores significant platform-wide and organization-level activities.

| Column | Type | Constraints |
|---|---|---|
| AuditLogId | uniqueidentifier | PK |
| OrganizationId | uniqueidentifier | NULL |
| ActorType | nvarchar(30) | NOT NULL |
| ActorId | uniqueidentifier | NULL |
| ModuleCode | nvarchar(50) | NOT NULL |
| Action | nvarchar(100) | NOT NULL |
| EntityType | nvarchar(100) | NOT NULL |
| EntityId | nvarchar(100) | NULL |
| Details | nvarchar(max) | NULL |
| OccurredAtUtc | datetime2 | NOT NULL |
| CorrelationId | nvarchar(100) | NULL |
| SourceEventId | uniqueidentifier | NULL; unique when supplied by an outbox event |

**Actor identity rules**

`ActorType` identifies the category of actor responsible for an action.

**Actor Identity Constraints**

The database shall enforce the following actor identity rules through a CHECK constraint:

1. `ActorType` must be one of:
   - `OrganizationUser`
   - `SupportAgent`
   - `System`

2. When `ActorType` is `OrganizationUser`, `ActorId` must not be NULL.

3. When `ActorType` is `SupportAgent`, `ActorId` must not be NULL.

4. When `ActorType` is `System`, `ActorId` may be NULL.

The constraint shall be named:

`CK_AuditLogs_ActorType_ActorId`

The Audit Module shall additionally validate the existence and validity of non-system actor references through the appropriate application contracts. The database shall not introduce cross-module foreign keys for these references.

For Support operations, platform support administrators are represented by SupportAgent identities with the required Support administration permissions. They therefore use the `SupportAgent` actor type. A separate platform-administrator actor type is not introduced in Version 1.

Version 1 shall support:

- `OrganizationUser` — an authenticated WorkSphere organization user.
- `SupportAgent` — an authenticated WorkSphere support agent.
- `System` — an automated platform process.

`ActorId` stores the identifier of the actor within the identity model represented by `ActorType`.

For `System` actions, `ActorId` may be NULL.

The Audit Module shall treat `ActorId` as a logical reference. It shall not introduce foreign keys to Identity or Support tables owned by other modules.

The Audit Module shall validate actor information through appropriate application contracts when validation is required.

**Audit requirements**

Audit records must capture relevant activities such as:

- User creation and deactivation.
- Role creation and permission changes.
- Role assignments.
- Subscription changes.
- Feature entitlement overrides.
- Tenant provisioning.
- Support-ticket changes.
- Support-agent administrative actions.
- Automated platform operations.

Audit data shall be append-only for normal application operations.

Sensitive information such as passwords, access tokens, secret values, and full connection strings must never be recorded.

---

## 12. Tenant Database Design

Each organization has its own tenant database.

The tenant database uses logical module schemas.

| Module | Schema | DbContext |
|---|---|---|
| Projects | `projects` | `ProjectDbContext` |
| Tasks | `tasks` | `TaskDbContext` |

### 12.1 Projects Module

**Schema:** `projects`  
**DbContext:** `ProjectDbContext`

#### Projects

Stores organization projects.

| Column | Type | Constraints |
|---|---|---|
| ProjectId | uniqueidentifier | PK |
| Name | nvarchar(200) | NOT NULL |
| Description | nvarchar(max) | NULL |
| Status | nvarchar(30) | NOT NULL |
| StartDate | date | NULL |
| EndDate | date | NULL |
| CreatedByUserId | uniqueidentifier | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |

#### ProjectMembers

Stores users assigned to projects.

| Column | Type | Constraints |
|---|---|---|
| ProjectMemberId | uniqueidentifier | PK |
| ProjectId | uniqueidentifier | NOT NULL |
| UserId | uniqueidentifier | NOT NULL |
| AssignedAtUtc | datetime2 | NOT NULL |
| AssignedByUserId | uniqueidentifier | NOT NULL |
| IsActive | bit | NOT NULL |

Constraints:

- Unique `(ProjectId, UserId)`.
- A project member must belong to the same organization as the tenant database.
- User existence and organization membership must be validated through the Identity module contract.
- The tenant database must not attempt a foreign key to the Control Plane Users table.

### 12.2 Tasks Module

**Schema:** `tasks`  
**DbContext:** `TaskDbContext`

#### Tasks

Stores project tasks.

| Column | Type | Constraints |
|---|---|---|
| TaskId | uniqueidentifier | PK |
| ProjectId | uniqueidentifier | NOT NULL |
| Title | nvarchar(250) | NOT NULL |
| Description | nvarchar(max) | NULL |
| AssignedToUserId | uniqueidentifier | NULL |
| Status | nvarchar(30) | NOT NULL |
| Priority | nvarchar(30) | NOT NULL |
| DueDate | datetime2 | NULL |
| CreatedByUserId | uniqueidentifier | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |

#### TaskComments

Stores comments on tasks.

| Column | Type | Constraints |
|---|---|---|
| TaskCommentId | uniqueidentifier | PK |
| TaskId | uniqueidentifier | NOT NULL |
| UserId | uniqueidentifier | NOT NULL |
| Comment | nvarchar(max) | NOT NULL |
| CreatedAtUtc | datetime2 | NOT NULL |
| UpdatedAtUtc | datetime2 | NULL |

Constraints:

- `TaskId` references Tasks within the Tasks module.
- `AssignedToUserId` and comment `UserId` are logical references to organization users.
- Assignment and comment creation must validate organization membership.
- User references must not use Control Plane database foreign keys.

The Task module must validate project membership through an explicit Projects module contract when required by business rules.

---

## 13. Foreign Key and Relationship Strategy

Database foreign keys should enforce relationships within a module's ownership boundary.

### 13.1 Within-Module Relationships

Use normal database foreign keys for relationships between tables owned by the same module.

Examples:

- RoleTemplatePermissions → RoleTemplates
- RoleTemplatePermissions → Permissions
- OrganizationRolePermissions → OrganizationRoles
- OrganizationRolePermissions → Permissions
- Tasks → TaskComments
- SupportTickets → SupportTicketUpdates

### 13.2 Cross-Module Relationships

For independently owned modules, use stable identifiers and application-level validation rather than unrestricted cross-module database relationships.

Examples:

- Users reference Organizations.
- UserRoleAssignments reference Identity users.
- UserRoleAssignments reference OrganizationRoles.
- OrganizationSubscriptions reference Organizations.
- PlanFeatures reference SubscriptionPlans.
- OrganizationFeatureOverrides reference Organizations.
- ProjectMembers reference Users.
- Tasks reference project and user identifiers.

Version 1 does not permit cross-module foreign-key constraints. This includes references between Identity and Authorization tables and references from Support or Audit to Identity or Support tables. The owning module validates these logical references through explicit application contracts. A future exception requires an ADR and an explicit review of migration coupling, ownership, and operational consequences.

### 13.3 Why Avoid Unrestricted Cross-Module Foreign Keys?

If every module creates foreign keys directly against another module's tables, schema changes become tightly coupled.

For example, renaming or restructuring a Users table could force changes in multiple unrelated modules.

Stable identifiers and explicit contracts reduce this coupling.

This does not mean that referential integrity can be ignored. The owning module must validate references and handle missing or invalid references safely.

---

## 14. Indexing Strategy

Indexes must be created based on query patterns and measured performance.

Recommended initial indexes:

### Control Plane

| Table | Index |
|---|---|
| Organizations | UNIQUE `(Slug)` |
| Users | UNIQUE `(OrganizationId, NormalizedEmail)` |
| OrganizationRoles | UNIQUE `(OrganizationId, Name)` |
| Permissions | UNIQUE `(Code)` |
| RoleTemplates | UNIQUE `(Code)` |
| OrganizationSubscriptions | `(OrganizationId, IsCurrent)` with filtered unique index |
| FeatureCatalog | UNIQUE `(Code)` |
| OrganizationFeatureOverrides | `(OrganizationId, FeatureId)` |
| TenantDatabases | UNIQUE filtered `(OrganizationId)` where `Status = 'Active'` |
| ProvisioningOperations | `(OrganizationId, CreatedAtUtc)` |
| SupportTickets | `(OrganizationId, Status, CreatedAtUtc)` |
| SupportTicketUpdates | `(SupportTicketId, CreatedAtUtc)` |
| AuditLogs | `(OrganizationId, OccurredAtUtc)` |
| AuditLogs | `(ActorType, ActorId, OccurredAtUtc)` |
| AuditLogs | UNIQUE filtered `(SourceEventId)` where `SourceEventId IS NOT NULL` |
| OrganizationSupportPlans | `(OrganizationId, StartDateUtc, EndDateUtc)` |
| OutboxMessages | `(ProcessedAtUtc, CreatedAtUtc)` in each module that owns an outbox |

### Tenant Database

| Table | Index |
|---|---|
| Projects | `(Status, CreatedAtUtc)` |
| ProjectMembers | UNIQUE `(ProjectId, UserId)` |
| ProjectMembers | `(UserId, IsActive)` |
| Tasks | `(ProjectId, Status)` |
| Tasks | `(AssignedToUserId, Status)` |
| Tasks | `(DueDate, Status)` |
| TaskComments | `(TaskId, CreatedAtUtc)` |

Index definitions must be reviewed against actual query patterns before production deployment.

---

## 15. Data Integrity and Security Rules

The following rules are mandatory:

1. Every tenant database belongs to exactly one organization.
2. A user belongs to exactly one organization.
3. A user has exactly one assigned organization role at a time.
4. Every organization role belongs to exactly one organization.
5. Organizations can create custom roles using permitted platform permissions.
6. Users cannot assign themselves elevated permissions.
7. All authorization decisions are enforced by the backend.
8. Subscription status and feature entitlements are evaluated separately from user permissions.
9. Tenant database connections are resolved only on the server.
10. Database credentials are stored in a secure secret manager.
11. Tenant data must never be queried through another organization's database connection.
12. Cross-module references must be validated through the owning module's application contract.
13. Version 1 must not introduce cross-module foreign-key constraints.
14. All timestamps must be stored in UTC.
15. Audit records must not contain credentials or secrets.
16. Soft deletion or retained historical records should be used where historical or audit requirements make permanent deletion inappropriate.

---

## 16. Entity Framework Core Implementation Strategy

Each module owns its own `DbContext`.

### Control Plane

```text
ControlPlane/
├── Identity/
│   └── Infrastructure/
│       └── IdentityDbContext.cs
├── Authorization/
│   └── Infrastructure/
│       └── AuthorizationDbContext.cs
├── Subscription/
│   └── Infrastructure/
│       └── SubscriptionDbContext.cs
├── Entitlement/
│   └── Infrastructure/
│       └── EntitlementDbContext.cs
├── TenantManagement/
│   └── Infrastructure/
│       └── TenantManagementDbContext.cs
├── Support/
│   └── Infrastructure/
│       └── SupportDbContext.cs
└── Audit/
    └── Infrastructure/
        └── AuditDbContext.cs
```

### Tenant Database

```text
Tenant/
├── Projects/
│   └── Infrastructure/
│       └── ProjectDbContext.cs
└── Tasks/
    └── Infrastructure/
        └── TaskDbContext.cs
```

### EF Core Rules

- Each DbContext maps only its owning module's entities.
- Each module owns its entity configurations.
- Each module owns its migration history.
- Schema names must match the module schema.
- Avoid a single shared DbContext for all business modules.
- Avoid unrestricted shared repositories.
- Avoid exposing EF Core entities across module boundaries.
- Cross-module calls must use application contracts.
- Use architecture tests to detect forbidden dependencies.

Separate DbContexts do not automatically provide independent transactions. When a business operation spans modules, transaction coordination must be designed explicitly.

### Migration Strategy

Control Plane migrations must be applied independently per module.

Tenant database migrations must be applied through a controlled provisioning and upgrade process.

A tenant database upgrade must:

1. Identify the tenant database.
2. Verify its current migration state.
3. Apply pending migrations.
4. Record the result.
5. Support safe retry and recovery.

Never allow arbitrary application startup code to apply destructive production migrations without a controlled deployment strategy.

---

## 17. Change Isolation and Future Scalability

The following practices will help minimize the impact of future changes.

| Change | Expected ownership |
|---|---|
| Add a new permission | Authorization |
| Change default role permissions | Authorization |
| Add a subscription plan | Subscription |
| Add a new feature | Entitlement |
| Change tenant provisioning | Tenant Management |
| Add support-ticket functionality | Support |
| Add project fields | Projects |
| Add task workflow fields | Tasks |

A module should not require changes to unrelated module tables for changes that are internal to its own responsibilities.

However, changes to shared business contracts or cross-module business rules may require coordinated changes. The goal is to make these dependencies explicit and controlled, not to promise that modules will never need to evolve together.

If a module eventually needs independent deployment or scaling, it can be extracted into a separate service and physical database.

---

## 18. Version 1 Scope and Future Considerations

The following are intentionally not included in the initial database implementation:

- Role inheritance and hierarchical roles.
- Users belonging to multiple organizations.
- Multiple simultaneous roles per user.
- Separate physical database for every business module.
- Cross-tenant reporting through direct tenant database joins.
- Full event-sourced subscription and entitlement history.
- Support-agent authentication-provider selection, session lifecycle, and detailed permission model (these require a separate approved identity and authorization design before Support endpoints are implemented).
- General platform-administrator identity and authorization (must be designed separately; SupportAgent permissions must not be reused for unrelated platform administration).
- Complex feature-usage metering and billing.
- Automatic data deletion on subscription downgrade.

These capabilities can be introduced later without weakening the initial module ownership principles.

---

## 19. Acceptance Criteria

The database design is considered implemented correctly when:

- [ ] A single Control Plane database is created.
- [ ] Each organization receives its own tenant database.
- [ ] Tenant databases are provisioned automatically during organization registration.
- [ ] Failed provisioning can be retried safely.
- [ ] Database credentials are not stored in plaintext.
- [ ] Each module has its own DbContext.
- [ ] Each module owns its tables, schema, and migrations.
- [ ] Cross-module access uses explicit contracts.
- [ ] A user belongs to exactly one organization.
- [ ] A user has exactly one assigned role at a time.
- [ ] Organizations can manage their own custom roles.
- [ ] Default roles and permissions are copied during provisioning.
- [ ] Subscription, feature entitlement, and user authorization remain separate.
- [ ] Tenant data is isolated at the database level.
- [ ] Backend authorization is enforced for protected operations.
- [ ] Database migrations can be applied and recovered safely.
- [ ] Architecture tests prevent unauthorized module dependencies.

---

## 20. Final Architecture Decisions

The following decisions form the WorkSphere Version 1 database baseline.

| Area | Final decision |
|---|---|
| Database architecture | Database per tenant |
| Platform database | Single Control Plane database |
| Module architecture | Modular monolith |
| Module separation | Logical schemas and separate DbContexts |
| User organization relationship | One user belongs to one organization |
| User role relationship | One role per user |
| Role management | Organization-managed custom roles |
| Default roles | WorkSphere-provided role templates |
| Permission catalog | Centrally managed |
| Subscription | Organization-level |
| Feature entitlement | Separate from subscription and user permission |
| Tenant provisioning | Automatic during organization registration |
| Tenant credentials | Secure secret store |
| Cross-module communication | Explicit application contracts |
| Reliable cross-module event delivery | Module-owned transactional outbox with idempotent consumers |
| Cross-module foreign keys | Not permitted in Version 1 |
| Cross-module database access | Restricted |
| Tenant operational data | Stored in organization-specific databases |
| Migration ownership | Per module |
| Future extraction | Separate service/database when justified |

**Final principle:** Every module owns its data and business rules. Other modules interact with it through clearly defined contracts, not by depending on its internal tables or implementation details.

This is the foundation for keeping WorkSphere maintainable as the application grows.
