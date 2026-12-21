# WorkSphere — Database Design

**Document status:** Draft v1.0  
**Database engine:** Microsoft SQL Server  
**Database strategy:** Central Control Plane Database + Database per Organization

## 1. Purpose

This document defines the initial relational database design for WorkSphere.

It describes:

- Control Plane database tables.
- Tenant database tables.
- Primary and foreign key relationships.
- Many-to-many relationships.
- Unique constraints and indexes.
- Data isolation rules.
- Database provisioning considerations.

## 2. Database architecture

### 2.1 Control Plane Database

One central database stores platform-wide information:

- Organizations and users.
- Authentication and membership.
- Organization roles and permissions.
- Subscription plans and features.
- Organization subscriptions and entitlements.
- Tenant database registry.
- Support plans and support tickets.

### 2.2 Tenant Database

Each organization receives a dedicated database containing its operational data.

For example:

- `WorkSphere_Tenant_ABC`
- `WorkSphere_Tenant_XYZ`

The same tenant database schema is deployed to each organization.

## 3. Control Plane Database

### 3.1 Organizations

Stores registered organizations.

| Column | SQL Server type | Constraints |
|---|---|---|
| OrganizationId | UNIQUEIDENTIFIER | PK |
| OrganizationName | NVARCHAR(150) | NOT NULL |
| OrganizationCode | NVARCHAR(50) | NOT NULL, UNIQUE |
| Email | NVARCHAR(256) | NOT NULL |
| Status | NVARCHAR(30) | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

Suggested statuses:

`Pending`, `Provisioning`, `Active`, `Failed`, `Suspended`, `Deprovisioning`, `Deprovisioned`.

### 3.2 Users

Stores central user identity and organization membership.

| Column | SQL Server type | Constraints |
|---|---|---|
| UserId | UNIQUEIDENTIFIER | PK |
| OrganizationId | UNIQUEIDENTIFIER | FK |
| RoleId | UNIQUEIDENTIFIER | FK (composite) |
| Email | NVARCHAR(256) | NOT NULL |
| NormalizedEmail | NVARCHAR(256) | NOT NULL, UNIQUE |
| PasswordHash | NVARCHAR(MAX) | NULL |
| FirstName | NVARCHAR(100) | NOT NULL |
| LastName | NVARCHAR(100) | NOT NULL |
| IsActive | BIT | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

Important design rules:

- Each user belongs to one organization.
- Each user has one assigned role.
- `OrganizationId` and `RoleId` must refer to a role belonging to that same organization.
- A user cannot be assigned a role belonging to another organization.
- Email is globally unique in this initial design.

If an external identity provider is selected, authentication credentials may be stored there rather than in this table. The user record will retain the external identity reference.

### 3.3 TenantDatabases

Stores the mapping between organizations and their tenant databases.

| Column | SQL Server type | Constraints |
|---|---|---|
| TenantDatabaseId | UNIQUEIDENTIFIER | PK |
| OrganizationId | UNIQUEIDENTIFIER | FK, UNIQUE |
| ServerName | NVARCHAR(256) | NOT NULL |
| DatabaseName | NVARCHAR(128) | NOT NULL |
| SecretReference | NVARCHAR(500) | NOT NULL |
| Status | NVARCHAR(30) | NOT NULL |
| SchemaVersion | NVARCHAR(30) | NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

`SecretReference` identifies the secret in a secure secret store. Do not store plaintext database passwords here.

The unique constraint on OrganizationId ensures one active tenant database registration per organization in this initial model.

### 3.4 RoleTemplates

Stores default role templates provided by WorkSphere.

| Column | SQL Server type | Constraints |
|---|---|---|
| RoleTemplateId | UNIQUEIDENTIFIER | PK |
| Name | NVARCHAR(100) | NOT NULL |
| Description | NVARCHAR(500) | NULL |
| IsActive | BIT | NOT NULL |
| Version | INT | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |

Examples:

- Admin
- ProjectManager
- Developer

These are platform templates, not organization-specific role assignments.

### 3.5 OrganizationRoles

Stores the actual roles available within each organization.

| Column | SQL Server type | Constraints |
|---|---|---|
| RoleId | UNIQUEIDENTIFIER | PK |
| OrganizationId | UNIQUEIDENTIFIER | FK |
| RoleTemplateId | UNIQUEIDENTIFIER | NULL, FK |
| Name | NVARCHAR(100) | NOT NULL |
| Description | NVARCHAR(500) | NULL |
| IsSystemRole | BIT | NOT NULL |
| IsActive | BIT | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

Important rules:

- Each role belongs to one organization.
- Organization administrators can create custom roles.
- Default role templates can be copied into an organization's role collection.
- Custom role names should be unique within an organization.
- Reserved system roles should have protected permissions and deletion rules.

A role created from a template is an organization-specific role record. Changes to a template should not silently overwrite existing organization roles.

### 3.6 Permissions

Stores the platform-wide permission catalog.

| Column | SQL Server type | Constraints |
|---|---|---|
| PermissionId | UNIQUEIDENTIFIER | PK |
| PermissionCode | NVARCHAR(150) | NOT NULL, UNIQUE |
| Name | NVARCHAR(150) | NOT NULL |
| Description | NVARCHAR(500) | NULL |
| ModuleName | NVARCHAR(100) | NOT NULL |
| IsActive | BIT | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |

Examples:

- `Project.View`
- `Project.Create`
- `Project.Update`
- `Project.Delete`
- `Task.Create`
- `Task.Assign`
- `Task.UpdateStatus`
- `User.Invite`
- `User.ManageRoles`
- `Report.View`
- `Analytics.View`

The platform owns the permission definitions. Organizations select from the available catalog; they do not invent arbitrary permission codes.

### 3.7 OrganizationRolePermissions

Many-to-many bridge between organization roles and permissions.

| Column | SQL Server type | Constraints |
|---|---|---|
| RoleId | UNIQUEIDENTIFIER | PK, FK |
| PermissionId | UNIQUEIDENTIFIER | PK, FK |
| CreatedAt | DATETIME2 | NOT NULL |

Primary key:

`(RoleId, PermissionId)`

A permission can be assigned to many roles, and a role can contain many permissions.

### 3.8 SubscriptionPlans

Stores subscription plans offered by WorkSphere.

| Column | SQL Server type | Constraints |
|---|---|---|
| SubscriptionPlanId | UNIQUEIDENTIFIER | PK |
| Name | NVARCHAR(100) | NOT NULL |
| Description | NVARCHAR(500) | NULL |
| Price | DECIMAL(18,2) | NOT NULL |
| BillingCycle | NVARCHAR(30) | NOT NULL |
| IsActive | BIT | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |

Example plans:

- Basic
- Professional
- Enterprise

### 3.9 FeatureCatalog

Stores all features available in WorkSphere.

| Column | SQL Server type | Constraints |
|---|---|---|
| FeatureId | UNIQUEIDENTIFIER | PK |
| FeatureCode | NVARCHAR(100) | NOT NULL, UNIQUE |
| Name | NVARCHAR(150) | NOT NULL |
| Description | NVARCHAR(500) | NULL |
| ModuleName | NVARCHAR(100) | NOT NULL |
| IsActive | BIT | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |

Examples:

- ProjectManagement
- TaskManagement
- Reports
- AdvancedAnalytics
- CustomWorkflows
- AuditLogs

Features represent product capabilities, while permissions represent actions users can perform.

### 3.10 PlanFeatures

Many-to-many bridge between subscription plans and features.

| Column | SQL Server type | Constraints |
|---|---|---|
| SubscriptionPlanId | UNIQUEIDENTIFIER | PK, FK |
| FeatureId | UNIQUEIDENTIFIER | PK, FK |
| CreatedAt | DATETIME2 | NOT NULL |

Primary key:

`(SubscriptionPlanId, FeatureId)`

A plan can include multiple features, and a feature can be included in multiple plans.

### 3.11 OrganizationSubscriptions

Stores the subscription history of each organization.

| Column | SQL Server type | Constraints |
|---|---|---|
| OrganizationSubscriptionId | UNIQUEIDENTIFIER | PK |
| OrganizationId | UNIQUEIDENTIFIER | FK |
| SubscriptionPlanId | UNIQUEIDENTIFIER | FK |
| Status | NVARCHAR(30) | NOT NULL |
| StartDate | DATETIME2 | NOT NULL |
| EndDate | DATETIME2 | NULL |
| CreatedAt | DATETIME2 | NOT NULL |

Suggested statuses:

`Pending`, `Trial`, `Active`, `PastDue`, `Cancelled`, `Expired`.

Only one subscription should be effective for an organization at a given time, according to the subscription lifecycle rules.

Previous subscriptions must remain available for historical reporting.

### 3.12 OrganizationFeatureOverrides

Stores organization-specific feature overrides.

| Column | SQL Server type | Constraints |
|---|---|---|
| OrganizationFeatureOverrideId | UNIQUEIDENTIFIER | PK |
| OrganizationId | UNIQUEIDENTIFIER | FK |
| FeatureId | UNIQUEIDENTIFIER | FK |
| IsEnabled | BIT | NOT NULL |
| Reason | NVARCHAR(500) | NULL |
| ValidFrom | DATETIME2 | NOT NULL |
| ValidUntil | DATETIME2 | NULL |
| CreatedAt | DATETIME2 | NOT NULL |

Unique business key for the initial model:

`(OrganizationId, FeatureId)`

This supports:

- Additional purchased features.
- Trial features.
- Contract-specific features.
- Administrative feature restrictions.

An explicit disable override must be respected even when the subscription plan includes the feature.

A later version may introduce an entitlement ledger to support multiple overlapping grants, trials, and add-ons with independent expiration dates.

### 3.13 SupportPlans

Stores the support packages offered by WorkSphere.

| Column | SQL Server type | Constraints |
|---|---|---|
| SupportPlanId | UNIQUEIDENTIFIER | PK |
| Name | NVARCHAR(100) | NOT NULL |
| Description | NVARCHAR(500) | NULL |
| ResponseTargetMinutes | INT | NOT NULL |
| ResolutionTargetMinutes | INT | NULL |
| IsActive | BIT | NOT NULL |

### 3.14 OrganizationSupportPlans

Stores support-plan assignments and history.

| Column | SQL Server type | Constraints |
|---|---|---|
| OrganizationSupportPlanId | UNIQUEIDENTIFIER | PK |
| OrganizationId | UNIQUEIDENTIFIER | FK |
| SupportPlanId | UNIQUEIDENTIFIER | FK |
| Status | NVARCHAR(30) | NOT NULL |
| StartDate | DATETIME2 | NOT NULL |
| EndDate | DATETIME2 | NULL |
| CreatedAt | DATETIME2 | NOT NULL |

### 3.15 SupportTickets

Stores customer support requests centrally.

| Column | SQL Server type | Constraints |
|---|---|---|
| SupportTicketId | UNIQUEIDENTIFIER | PK |
| OrganizationId | UNIQUEIDENTIFIER | FK |
| CreatedByUserId | UNIQUEIDENTIFIER | FK |
| Subject | NVARCHAR(200) | NOT NULL |
| Description | NVARCHAR(MAX) | NOT NULL |
| Priority | NVARCHAR(30) | NOT NULL |
| Status | NVARCHAR(30) | NOT NULL |
| AssignedSupportAgentId | UNIQUEIDENTIFIER | NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |
| ResolvedAt | DATETIME2 | NULL |

### 3.16 SupportTicketUpdates

Stores support ticket conversations and status changes.

| Column | SQL Server type | Constraints |
|---|---|---|
| SupportTicketUpdateId | UNIQUEIDENTIFIER | PK |
| SupportTicketId | UNIQUEIDENTIFIER | FK |
| AuthorType | NVARCHAR(30) | NOT NULL |
| AuthorId | UNIQUEIDENTIFIER | NULL |
| Message | NVARCHAR(MAX) | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |

Internal support notes must be distinguishable from messages visible to customers.

## 4. Tenant Database

Each organization has its own copy of the tenant database schema.

### 4.1 Projects

| Column | SQL Server type | Constraints |
|---|---|---|
| ProjectId | UNIQUEIDENTIFIER | PK |
| Name | NVARCHAR(150) | NOT NULL |
| Description | NVARCHAR(1000) | NULL |
| CreatedByUserId | UNIQUEIDENTIFIER | NOT NULL |
| Status | NVARCHAR(30) | NOT NULL |
| StartDate | DATE | NULL |
| EndDate | DATE | NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

`CreatedByUserId` references a central user identity logically. There is no ordinary SQL foreign key across the Control Plane and tenant databases.

The API must validate the user's organization membership before creating or modifying projects.

### 4.2 ProjectMembers

Stores project-to-user assignments.

| Column | SQL Server type | Constraints |
|---|---|---|
| ProjectId | UNIQUEIDENTIFIER | PK, FK |
| UserId | UNIQUEIDENTIFIER | PK |
| AddedAt | DATETIME2 | NOT NULL |

A project can have multiple users, and a user can participate in multiple projects.

The composite primary key prevents duplicate membership records.

### 4.3 Tasks

| Column | SQL Server type | Constraints |
|---|---|---|
| TaskId | UNIQUEIDENTIFIER | PK |
| ProjectId | UNIQUEIDENTIFIER | FK |
| Title | NVARCHAR(200) | NOT NULL |
| Description | NVARCHAR(MAX) | NULL |
| AssignedToUserId | UNIQUEIDENTIFIER | NULL |
| CreatedByUserId | UNIQUEIDENTIFIER | NOT NULL |
| Status | NVARCHAR(30) | NOT NULL |
| Priority | NVARCHAR(30) | NOT NULL |
| DueDate | DATETIME2 | NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

Suggested task statuses:

`ToDo`, `InProgress`, `InReview`, `Completed`, `Blocked`.

Suggested priorities:

`Low`, `Medium`, `High`, `Critical`.

A task's assigned user must be a member of its project. This rule must be enforced by application validation and, where practical, tenant-database constraints.

### 4.4 TaskComments

| Column | SQL Server type | Constraints |
|---|---|---|
| TaskCommentId | UNIQUEIDENTIFIER | PK |
| TaskId | UNIQUEIDENTIFIER | FK |
| UserId | UNIQUEIDENTIFIER | NOT NULL |
| Comment | NVARCHAR(MAX) | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

## 5. Entity relationship diagrams

### 5.1 Control Plane ER diagram

```mermaid
erDiagram
    Organizations ||--o{ Users : employs
    Organizations ||--|| TenantDatabases : owns
    Organizations ||--o{ OrganizationRoles : defines
    Organizations ||--o{ OrganizationSubscriptions : subscribes
    Organizations ||--o{ OrganizationFeatureOverrides : overrides
    Organizations ||--o{ OrganizationSupportPlans : receives
    Organizations ||--o{ SupportTickets : raises

    OrganizationRoles ||--o{ Users : assigned_to
    RoleTemplates o|--o{ OrganizationRoles : copied_from
    OrganizationRoles ||--o{ OrganizationRolePermissions : grants
    Permissions ||--o{ OrganizationRolePermissions : included_in

    SubscriptionPlans ||--o{ PlanFeatures : includes
    FeatureCatalog ||--o{ PlanFeatures : available_in

    SubscriptionPlans ||--o{ OrganizationSubscriptions : selected_for
    FeatureCatalog ||--o{ OrganizationFeatureOverrides : overridden_for

    SupportPlans ||--o{ OrganizationSupportPlans : assigned_to
    Users ||--o{ SupportTickets : creates
    SupportTickets ||--o{ SupportTicketUpdates : contains
```

### 5.2 Tenant Database ER diagram

```mermaid
erDiagram
    Projects ||--o{ ProjectMembers : has
    Projects ||--o{ Tasks : contains
    Tasks ||--o{ TaskComments : contains

    Projects {
        uniqueidentifier ProjectId PK
        nvarchar Name
        uniqueidentifier CreatedByUserId
        nvarchar Status
    }

    ProjectMembers {
        uniqueidentifier ProjectId PK,FK
        uniqueidentifier UserId PK
    }

    Tasks {
        uniqueidentifier TaskId PK
        uniqueidentifier ProjectId FK
        uniqueidentifier AssignedToUserId
        nvarchar Status
        nvarchar Priority
    }

    TaskComments {
        uniqueidentifier TaskCommentId PK
        uniqueidentifier TaskId FK
        uniqueidentifier UserId
    }
```

## 6. Relationship summary

| Relationship | Cardinality | Bridge / implementation |
|---|---|---|
| Organization → Users | One-to-many | Users.OrganizationId |
| Organization → TenantDatabase | One-to-one | TenantDatabases.OrganizationId UNIQUE |
| Organization → OrganizationRoles | One-to-many | OrganizationRoles.OrganizationId |
| User → OrganizationRole | Many-to-one | Users.RoleId |
| OrganizationRole → Permission | Many-to-many | OrganizationRolePermissions |
| SubscriptionPlan → Feature | Many-to-many | PlanFeatures |
| Organization → Subscription | One-to-many over time | OrganizationSubscriptions |
| Organization → Feature override | One-to-many | OrganizationFeatureOverrides |
| Organization → SupportPlan | One-to-many over time | OrganizationSupportPlans |
| Organization → SupportTicket | One-to-many | SupportTickets |
| Project → User | Many-to-many | ProjectMembers |
| Project → Task | One-to-many | Tasks |
| Task → Comment | One-to-many | TaskComments |

## 7. Important database constraints

The following constraints must be implemented.

### 7.1 User and role organization consistency

The Users table must contain a composite foreign key:

`(OrganizationId, RoleId)` references `OrganizationRoles(OrganizationId, RoleId)`.

To support this, OrganizationRoles needs a unique constraint on `(OrganizationId, RoleId)` even though RoleId is already its primary key.

This prevents a user from receiving another organization's role.

### 7.2 Role permission uniqueness

The primary key of OrganizationRolePermissions is:

`(RoleId, PermissionId)`.

This prevents duplicate permission assignments.

### 7.3 Organization feature uniqueness

The initial OrganizationFeatureOverrides design uses:

`UNIQUE (OrganizationId, FeatureId)`.

This allows one current override per feature per organization. If full entitlement history is required, introduce a separate entitlement history or grant table rather than overwriting historical records.

### 7.4 Tenant database uniqueness

`TenantDatabases.OrganizationId` must be unique.

The application must not provision two active tenant database registrations for the same organization.

### 7.5 Project membership uniqueness

`ProjectMembers` uses a composite primary key:

`(ProjectId, UserId)`.

This prevents duplicate project memberships.

## 8. Recommended indexes

| Table | Index | Purpose |
|---|---|---|
| Users | UNIQUE (NormalizedEmail) | Login lookup and uniqueness |
| Users | (OrganizationId, RoleId) | Membership and role lookup |
| OrganizationRoles | UNIQUE (OrganizationId, Name) | Prevent duplicate role names |
| OrganizationRolePermissions | PK (RoleId, PermissionId) | Permission lookup |
| TenantDatabases | UNIQUE (OrganizationId) | Tenant resolution |
| PlanFeatures | PK (SubscriptionPlanId, FeatureId) | Plan feature lookup |
| OrganizationSubscriptions | (OrganizationId, Status, StartDate) | Subscription lookup |
| OrganizationFeatureOverrides | UNIQUE (OrganizationId, FeatureId) | Entitlement lookup |
| SupportTickets | (OrganizationId, Status, CreatedAt) | Support dashboards |
| ProjectMembers | PK (ProjectId, UserId) | Project membership lookup |
| Tasks | (ProjectId, Status) | Task filtering |
| Tasks | (AssignedToUserId, Status) | Assigned task lookup |
| TaskComments | (TaskId, CreatedAt) | Task discussion retrieval |

Additional indexes should be introduced based on query plans and actual workload.

## 9. Data integrity and security rules

1. Every user belongs to exactly one organization.
2. Every user has exactly one assigned organization role.
3. An organization cannot assign another organization's role.
4. A role can only reference permissions from the platform permission catalog.
5. Tenant business data is stored only in its organization's database.
6. Cross-tenant database selection is performed only by trusted backend logic.
7. User IDs in tenant databases must be validated against the authenticated user's organization.
8. A task assignment must refer to an eligible member of the project.
9. Feature entitlements must be checked before feature-protected operations.
10. Subscription changes must not automatically delete customer business data.
11. Support records must distinguish customer-visible communication from internal support notes.
12. Destructive operations must be audited and protected by appropriate authorization.

## 10. Database provisioning and migration strategy

### Provisioning

For a new organization:

1. Create the organization record in the Control Plane.
2. Create its initial subscription and feature entitlements.
3. Create its default organization roles and role permissions.
4. Create a tenant database using a trusted provisioning service.
5. Apply the current tenant database migration set.
6. Register its tenant database metadata and secret reference.
7. Create the first user and assign the Admin role.
8. Activate the organization after all required steps succeed.

The workflow must be retryable and idempotent.

### Schema migrations

Tenant databases share one schema version.

A tenant migration service should:

- Track the schema version of each tenant.
- Apply migrations in a controlled order.
- Log migration failures.
- Support retries.
- Prevent an incompatible application version from using an outdated tenant schema.
- Allow controlled rollout and recovery.

## 11. Design limitations and future improvements

The following areas require further design before production:

- External identity provider integration.
- Refresh token and session management.
- Invitation acceptance and expiration.
- Role deletion and permission change auditing.
- Subscription billing and payment integration.
- Add-on and trial entitlement history.
- Support SLA calendars, holidays, and escalation.
- Database backup and tenant restoration.
- Tenant database sharding and regional placement.
- Audit logging and retention policies.
- Project membership validation for task assignments.
- Concurrent role and subscription changes.

## 12. Database design acceptance criteria

The database design is acceptable when:

- Every organization has its own tenant database registration.
- A user cannot belong to multiple organizations.
- A user cannot have multiple roles simultaneously.
- Organization roles can be customized independently.
- Role permissions use the shared platform permission catalog.
- Subscription plans can include multiple features.
- Organizations can have additional feature overrides.
- Support plans can be assigned independently of subscriptions.
- Tenant business records remain isolated.
- Database constraints enforce the important relationship rules.
