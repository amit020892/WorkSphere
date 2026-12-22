# WorkSphere — Multi-Tenancy Architecture

**Document Version:** 1.2  
**Status:** Approved Version 1 Baseline  
**Last Updated:** 22 December 2026

---

## 1. Purpose

This document defines the multi-tenancy architecture of WorkSphere.

WorkSphere is a multi-tenant SaaS application in which multiple organizations use a shared application platform while maintaining strict organization-level data isolation.

The architecture uses:

- One shared Control Plane database.
- One dedicated tenant database per organization.
- A shared Angular frontend.
- A shared ASP.NET Core Web API.
- Server-side tenant identification and database resolution.
- Automatic tenant database provisioning.
- Secure tenant database credential management.

The objectives are:

1. Ensure strict organization-level data isolation.
2. Prevent unauthorized cross-tenant access.
3. Automate tenant database provisioning.
4. Centralize identity and authorization management.
5. Minimize coupling between application modules.
6. Support tenant-specific backup, restore, and database maintenance.
7. Support future tenant migration and infrastructure scaling.

## 2. Multi-Tenancy Architecture Decision

### 2.1 Selected Model: Database Per Tenant

WorkSphere uses a database-per-tenant architecture.

Each organization receives a separate physical database for its operational data.

The application infrastructure and backend services are shared, but tenant operational data is isolated.

### 2.2 Architecture Comparison

| Model | Description | WorkSphere decision |
|---|---|---|
| Shared database, shared tables | All organizations use the same tables with OrganizationId | Not selected |
| Shared database, separate schemas | Each organization has a separate schema | Not selected |
| Separate database per organization | Every organization has its own database | Selected |

### 2.3 Why Database Per Tenant?

The selected approach provides:

- Stronger data isolation.
- Reduced risk of accidental cross-organization queries.
- Independent tenant database backup and restoration.
- Better control over tenant-specific database maintenance.
- Easier future migration of individual organizations.
- Flexibility to allocate different database resources as the platform grows.

This approach also introduces additional operational responsibilities, including database provisioning, connection management, migrations, monitoring, backup, and recovery.

These responsibilities must be handled through centralized tenant management processes.

## 3. High-Level Architecture

WorkSphere separates platform-level data from organization-level operational data.

### 3.1 Control Plane

The Control Plane is shared by all organizations.

It manages:

- Organization registration.
- User identity and authentication.
- Organization membership.
- Roles and permissions.
- Subscription plans.
- Feature entitlements.
- Tenant database metadata.
- Tenant provisioning operations.
- Support plans, support-agent profiles, tickets, and ticket updates.
- Platform audit records, including SupportAgent, OrganizationUser, and System actors.

The Control Plane contains the authoritative mapping between an organization and its tenant database.

### 3.2 Tenant Data Plane

Each organization has its own operational database.

A tenant database contains:

- Projects.
- Project members.
- Tasks.
- Task comments.
- Future organization-specific operational modules.

Tenant databases must not contain another organization's operational data.

### 3.3 Architecture Diagram

```mermaid id="m5r8k2"
flowchart TB
    USER[Organization User]
    ANGULAR[Angular Application]
    API[ASP.NET Core Web API]

    USER --> ANGULAR
    ANGULAR --> API

    subgraph CONTROL[Shared Control Plane]
        ID[Identity Module]
        AUTH[Authorization Module]
        SUB[Subscription Module]
        ENT[Entitlement Module]
        TM[Tenant Management Module]
        SUP[Support Module]
        AUD[Audit Module]
        CPDB[(Control Plane Database)]

        ID --> CPDB
        AUTH --> CPDB
        SUB --> CPDB
        ENT --> CPDB
        TM --> CPDB
        SUP --> CPDB
        AUD --> CPDB
    end

    API --> ID
    API --> AUTH
    API --> SUB
    API --> ENT
    API --> TM
    API --> SUP
    API --> AUD

    TM --> A[(Organization A Database)]
    TM --> B[(Organization B Database)]
    TM --> C[(Organization C Database)]
```

## 4. Tenant and User Relationship

WorkSphere follows these business rules:

1. One organization can have multiple users.
2. One user belongs to exactly one organization.
3. A user cannot access another organization's tenant database.
4. Each active organization has one active tenant database registration in Version 1.
5. Every tenant database belongs to exactly one organization.

### 4.1 Organization Identification

Every authenticated user is associated with an organization.

The organization identifier is stored in the trusted authentication context.

The browser must not be allowed to override the organization identifier associated with the authenticated user.

### 4.2 Organization Identity

The following identifiers must be used consistently:

- `OrganizationId`: Identifies the organization.
- `UserId`: Identifies the user.
- `TenantDatabaseId`: Identifies the registered tenant database.

These identifiers are stable logical identifiers.

The physical database name and server location may change without changing the organization's identity.

## 5. Tenant Identification and Resolution

Tenant resolution determines which tenant database must be used to execute a request.

Tenant resolution must happen on the backend.

### 5.1 Tenant Resolution Flow

1. User signs in through WorkSphere.
2. Identity module authenticates the user.
3. API verifies that the user is active.
4. API verifies that the organization is active.
5. API issues an authenticated token containing trusted identity claims.
6. User sends an API request.
7. API validates the token.
8. API obtains `UserId` and `OrganizationId` from the authenticated identity.
9. API retrieves the tenant database registration from Tenant Management.
10. API obtains the database secret reference.
11. API retrieves the database credentials securely.
12. API creates the appropriate tenant module DbContext.
13. API executes the operation against the selected tenant database.

### 5.2 Tenant Resolution Diagram

```mermaid id="t8x2v4"
sequenceDiagram
    participant U as User
    participant API as WorkSphere API
    participant ID as Identity Module
    participant TM as Tenant Management
    participant KV as Key Vault
    participant DB as Tenant Database

    U->>API: Authenticated API Request
    API->>ID: Validate User and Organization
    ID-->>API: Trusted OrganizationId
    API->>TM: Resolve Tenant Database
    TM-->>API: Database Metadata and Secret Reference
    API->>KV: Retrieve Database Credentials
    KV-->>API: Secure Connection Credentials
    API->>DB: Execute Tenant Operation
    DB-->>API: Query Result
    API-->>U: API Response
```

### 5.3 Tenant Resolution Rules

The following rules are mandatory:

- Tenant identification must come from trusted authentication context.
- Tenant database metadata must be obtained from the Control Plane.
- The browser must never select an arbitrary tenant database.
- The browser must never submit a trusted database connection string.
- Tenant database selection must be performed on the server.
- Every tenant database connection must be associated with a validated organization.
- Tenant resolution must fail securely when the organization or tenant database is inactive.

## 6. Tenant Database Registry

Tenant Management owns the tenant database registry.

The `TenantDatabases` table stores the metadata required to locate and manage each tenant database.

Important information includes:

- TenantDatabaseId.
- OrganizationId.
- DatabaseName.
- ServerIdentifier.
- SecretReference.
- Provider.
- Status.
- CreatedAtUtc.
- UpdatedAtUtc.

### 6.1 Database Registry Rules

1. An organization must have one active tenant database registration in Version 1.
2. Database names must be unique within their database server.
3. Tenant database metadata must be managed only by Tenant Management.
4. Plaintext passwords must never be stored in the Control Plane database.
5. Connection credentials must be retrieved through a secure secret provider.
6. Database registration changes must be audited.
7. Inactive or decommissioned databases must not be resolved for normal application requests.

### 6.2 Secret Management

WorkSphere will use Azure Key Vault or an equivalent secure secret-management provider.

The Control Plane stores a reference to the secret, not the actual database password.

The application retrieves credentials using an approved identity mechanism, preferably Azure Managed Identity.

Secrets must not be:

- Stored in source control.
- Included in application logs.
- Included in JWT claims.
- Returned in API responses.
- Exposed to the Angular application.
- Stored in plaintext in database records.

## 7. Automatic Tenant Database Provisioning

Tenant database provisioning occurs automatically during organization registration.

### 7.1 Provisioning Workflow

1. Organization registration request is received.
2. Identity module creates an organization with `Provisioning` status.
3. Subscription module assigns the default subscription.
4. Entitlement module establishes initial feature access.
5. Authorization module creates organization-specific roles from default templates.
6. Authorization module copies the appropriate permissions.
7. Tenant Management creates a new tenant database.
8. Tenant Management configures the database connection and credentials.
9. Required tenant database migrations are applied.
10. Tenant database metadata and secret references are registered.
11. Identity module creates the initial organization administrator.
12. Authorization module assigns the administrator role.
13. The provisioning workflow verifies mandatory operations.
14. The organization is activated.

### 7.2 Provisioning State Management

Provisioning must be tracked using `ProvisioningOperations`.

Suggested states:

| State | Description |
|---|---|
| Pending | Provisioning has been requested |
| InProgress | Provisioning is currently executing |
| Completed | All mandatory steps succeeded |
| Failed | Provisioning failed |
| RetryPending | Operation is eligible for retry |
| Cancelled | Operation was cancelled through an approved process |

The organization itself has a separate lifecycle status.

Suggested organization statuses:

- Provisioning
- Active
- Suspended
- Failed
- Deactivated

Provisioning operation status and organization status must not be treated as interchangeable.

### 7.3 Provisioning Reliability

Provisioning must be:

- Background-driven.
- Retryable.
- Idempotent.
- Observable.
- Logged.
- Recoverable.

Each operation should have a unique operation identifier and correlation identifier.

Repeated execution of a provisioning step must not create duplicate databases, duplicate roles, or duplicate administrator accounts.

### 7.4 Provisioning Failure Handling

If provisioning fails:

1. Record the failure and its stage.
2. Keep the organization inactive.
3. Preserve the provisioning operation history.
4. Identify completed and incomplete steps.
5. Retry only safe, incomplete operations.
6. Clean up partial resources only through a controlled recovery process.
7. Activate the organization only after successful completion.

Do not automatically delete partially provisioned databases without checking whether they contain data that must be retained.

## 8. Tenant Database Structure

Every tenant database uses the same logical database structure initially.

However, the data stored in each database belongs only to its respective organization.

### 8.1 Tenant Modules

| Module | Schema | DbContext |
|---|---|---|
| Projects | `projects` | `ProjectDbContext` |
| Tasks | `tasks` | `TaskDbContext` |

Each module owns its tables, database context, entity configurations, and migrations.

### 8.2 Tenant Database Example

```text
WorkSphere_ControlPlane
    |
    |-- Organization A
    |       |
    |       |-- WorkSphere_Tenant_A
    |              |-- projects
    |              |-- tasks
    |
    |-- Organization B
    |       |
    |       |-- WorkSphere_Tenant_B
    |              |-- projects
    |              |-- tasks
    |
    |-- Organization C
            |
            |-- WorkSphere_Tenant_C
                   |-- projects
                   |-- tasks
```

The actual physical database names must be generated and registered by Tenant Management.

## 9. Tenant Data Isolation

Tenant data isolation is a mandatory security requirement.

The application must ensure that one organization cannot read, modify, or delete another organization's operational data.

### 9.1 Database-Level Isolation

Each organization receives a separate database.

For example:

- Organization A uses Tenant Database A.
- Organization B uses Tenant Database B.
- Organization C uses Tenant Database C.

The application must never use Organization A's database connection to execute Organization B's operations.

### 9.2 Application-Level Isolation

Database separation does not remove the need for application-level security.

The backend must:

- Validate authenticated organization identity.
- Resolve the correct tenant database.
- Avoid accepting arbitrary tenant identifiers from clients.
- Validate user and resource ownership.
- Apply authorization before protected operations.
- Ensure tenant-specific cache keys.
- Ensure tenant-specific background processing.
- Ensure that tenant data is not accidentally returned through shared application services.

### 9.3 Cross-Tenant Access Prevention

The following scenarios must be rejected:

- User A requests a resource belonging to Organization B.
- User A modifies a resource belonging to Organization B.
- User A submits Organization B's identifier to select another tenant database.
- An API operation uses a tenant database not associated with the authenticated organization.
- A background job executes with a tenant identifier that does not match its validated operation context.

All such attempts must fail securely and be logged where appropriate.

## 10. Cross-Database Relationships

The Control Plane and tenant databases are separate physical databases.

Therefore, ordinary foreign keys cannot enforce relationships between these databases.

Examples:

- Tenant `Projects.CreatedByUserId` references a Control Plane user.
- Tenant `ProjectMembers.UserId` references a Control Plane user.
- Tenant `Tasks.AssignedToUserId` references a tenant project member.

These are logical references, not cross-database foreign keys. Version 1 also prohibits foreign keys between independently owned modules inside the shared Control Plane database; those references are validated through application contracts.

### 10.1 Validation Strategy

The owning application module must validate references through explicit contracts.

For example:

- Identity validates whether a user belongs to the organization.
- Projects validates project membership.
- Tasks validates project and member relationships through the Projects contract where required.

### 10.2 Data Integrity Rules

- User identifiers must belong to the current organization.
- A task assignment must not reference a user from another organization.
- Project membership must be validated before assignment.
- Tenant database records must not be associated with an arbitrary organization identifier.
- Invalid references must be rejected before the operation is committed.

## 11. Tenant Database Connection Management

Tenant database connections must be managed centrally through the backend infrastructure.

### 11.1 Connection Resolution

The application should separate:

1. Tenant identification.
2. Tenant database metadata resolution.
3. Secret retrieval.
4. Connection configuration.
5. DbContext creation.

This separation prevents business modules from handling database credentials or constructing arbitrary tenant connections.

### 11.2 Connection Pooling

SQL Server connection pooling should be used appropriately.

Considerations:

- Connections should be reused through the normal ADO.NET pooling mechanism.
- Connection strings must be constructed consistently.
- Connection pools must be monitored as tenant count increases.
- Connection pool settings must be evaluated under expected concurrency.
- Connection strings must not contain tenant-supplied values without validation.
- Credentials and connection strings must never be logged.

A database-per-tenant architecture may create many connection pools when tenants use different connection strings. This must be monitored and tested at scale.

### 11.3 DbContext Lifetime

EF Core DbContexts must be short-lived and scoped to the request or operation.

The application must:

- Create the correct tenant module DbContext.
- Avoid sharing DbContext instances across requests.
- Avoid storing tenant-specific DbContexts in singleton services.
- Avoid changing a shared DbContext's connection while it is in use.
- Dispose DbContexts correctly.
- Ensure background jobs create their own validated tenant execution scope.

## 12. Tenant-Aware Background Processing

Background operations must maintain tenant isolation just like HTTP requests.

Examples:

- Tenant database migrations.
- Tenant notifications.
- Scheduled task processing.
- Reports.
- Data cleanup.
- Tenant-specific maintenance.

### 12.1 Background Job Requirements

Every tenant-specific background job must contain or resolve:

- Tenant identifier.
- Operation identifier.
- Correlation identifier where appropriate.
- Required operation information.

Before accessing a tenant database, the worker must validate the tenant database registration and its status.

A background job must not blindly trust a tenant identifier received from an external message or arbitrary client input.

Failed jobs must support safe retry without duplicating business operations.

## 13. Tenant Database Migration Strategy

All tenant databases must follow a controlled migration strategy.

### 13.1 Migration Ownership

The Projects module owns its migrations.

The Tasks module owns its migrations.

Each module manages its own schema and migration history.

### 13.2 New Tenant Provisioning

When a new tenant database is created:

1. Create the database.
2. Configure database access.
3. Apply the required module migrations.
4. Verify migration completion.
5. Register the database as Active.
6. Permit tenant application access only after successful provisioning.

### 13.3 Existing Tenant Upgrades

When application versions introduce database changes:

1. Identify tenant databases requiring an upgrade.
2. Verify current migration state.
3. Execute pending migrations.
4. Record migration results.
5. Verify database compatibility.
6. Mark the database upgrade as successful.

### 13.4 Migration Safety

- Migrations must be version-controlled.
- Destructive migrations require review.
- Backward-compatible changes should be preferred.
- Migration failures must be logged.
- Failed migrations must not silently mark a tenant as upgraded.
- Tenant databases must not be upgraded through uncontrolled application startup behavior.

### 13.5 Migration Deployment Strategy

For large numbers of tenants, migrations should run through a controlled background deployment process.

The system must track:

- Tenant database identifier.
- Current migration version.
- Target migration version.
- Migration status.
- Execution time.
- Failure information.

## 14. Tenant Database Backup and Recovery

Each tenant database must have a defined backup and recovery strategy.

### 14.1 Backup Requirements

The backup strategy must support:

- Scheduled backups.
- Appropriate retention policies.
- Monitoring of backup success and failure.
- Protection against unauthorized backup access.
- Encryption at rest and in transit where supported.
- Recovery testing.

### 14.2 Tenant-Specific Restore

The database-per-tenant architecture allows an individual organization's database to be restored independently.

A restore operation must:

1. Validate the organization.
2. Verify the requested backup.
3. Determine the target database.
4. Prevent conflicting tenant operations.
5. Restore through an approved process.
6. Verify the restored database.
7. Re-establish or validate database registration.
8. Confirm that the database still belongs to the correct organization.
9. Record the operation in audit history.

Restoring a tenant database must never overwrite another organization's database.

### 14.3 Recovery Testing

Backup completion alone does not prove recoverability.

Recovery procedures must be tested periodically.

Recovery objectives such as RPO and RTO will be defined according to the selected Azure database service, business requirements, and subscription/support commitments.

## 15. Tenant Lifecycle Management

An organization has a lifecycle independent of the database's physical lifecycle.

### 15.1 Organization Activation

An organization becomes Active only after mandatory provisioning steps succeed.

### 15.2 Organization Suspension

When an organization is suspended:

- Normal organization access must be blocked.
- Existing tenant data must be preserved.
- Database metadata must remain available for controlled administration.
- Background operations must follow explicit suspension policies.
- Only authorized administrative operations may proceed.

### 15.3 Organization Deactivation

Deactivation prevents normal access to the organization.

It does not automatically mean that the tenant database must be deleted.

Retention and deletion must follow an approved data lifecycle policy.

### 15.4 Organization Decommissioning

Permanent tenant database deletion requires:

- Authorization.
- Confirmation of retention requirements.
- Backup and recovery considerations.
- Controlled deletion.
- Audit history.
- Verification that the database is not associated with another organization.

Tenant database deletion must never happen merely because a subscription has expired or been downgraded.

## 16. Tenant Migration Between Database Servers

WorkSphere should be designed to support future migration of a tenant database between database servers.

Potential reasons include:

- Capacity management.
- Performance optimization.
- Infrastructure changes.
- Geographic placement.
- Dedicated resource requirements.

### 16.1 Migration Principles

- `OrganizationId` must remain unchanged.
- `TenantDatabaseId` should remain a stable logical registration identifier where possible.
- Server and database metadata may be updated.
- Secret references may be rotated.
- Migration must preserve data integrity.
- The tenant must not be routed to an incomplete destination database.

A future tenant migration workflow should support validation, controlled cutover, recovery, and audit logging.

This capability is an architectural provision, not a requirement to implement live tenant migration in Version 1.

## 17. Tenant Security Requirements

The following rules are mandatory:

1. Every tenant has its own operational database.
2. Tenant database selection is server-side.
3. Organization identity comes from authenticated context.
4. Browser-supplied tenant identifiers cannot override authenticated identity.
5. Tenant database credentials are stored in a secure secret manager.
6. Tenant database credentials are never included in JWT claims.
7. Database access follows least-privilege principles.
8. Tenant database access must be validated before each operation.
9. Cross-tenant resource access must be rejected.
10. Background jobs must validate tenant identity.
11. Tenant-specific cache keys must include tenant identity.
12. Logs must not expose database secrets or sensitive personal information.
13. Tenant migrations must follow controlled procedures.
14. Tenant database backup and restore operations must be authorized and audited.
15. Organization suspension must block normal access without automatically deleting data.

## 18. Monitoring and Operational Management

The platform must monitor tenant-related operations.

Important monitoring areas include:

### 18.1 Provisioning

- Provisioning success and failure.
- Provisioning duration.
- Retry count.
- Failed provisioning stages.

### 18.2 Database

- Database availability.
- Connection failures.
- Connection pool utilization.
- Query performance.
- Database size.
- Storage consumption.
- Migration status.

### 18.3 Security

- Invalid tenant resolution.
- Cross-tenant access attempts.
- Unauthorized database operations.
- Unexpected tenant status changes.
- Secret retrieval failures.

### 18.4 Operational Logging

Logs should contain useful correlation information, including:

- OrganizationId.
- TenantDatabaseId.
- OperationId.
- CorrelationId.
- ModuleCode.
- Operation status.

Sensitive credentials must never be included.

## 19. Version 1 Scope and Future Enhancements

### 19.1 Included in Version 1

- Database per organization.
- Shared Control Plane.
- Central tenant database registry.
- Automatic database provisioning.
- Server-side tenant resolution.
- Secure database secret management.
- Tenant database migrations.
- Tenant-level access isolation.
- Tenant provisioning retries and recovery.
- Tenant lifecycle status management.

### 19.2 Future Enhancements

- Automated tenant migration between servers.
- Advanced tenant resource allocation.
- Geographic tenant placement.
- Advanced tenant usage metering.
- Automated tenant backup and restore orchestration.
- Tenant-specific performance and capacity policies.
- Large-scale migration scheduling.
- Advanced tenant disaster recovery.

## 20. Acceptance Criteria

The multi-tenancy architecture is considered correctly implemented when:

- [ ] Every organization receives a dedicated tenant database.
- [ ] The Control Plane stores tenant database metadata.
- [ ] Database credentials are stored in a secure secret provider.
- [ ] Tenant databases are created automatically during organization registration.
- [ ] Provisioning operations are retryable and idempotent.
- [ ] Organizations remain inactive until mandatory provisioning succeeds.
- [ ] Tenant resolution is performed on the backend.
- [ ] Tenant identity is derived from authenticated context.
- [ ] Browser input cannot override the authenticated organization.
- [ ] Tenant database connections are created for the correct organization.
- [ ] Tenant databases do not contain another organization's operational data.
- [ ] Cross-tenant access attempts are rejected.
- [ ] Background jobs validate tenant identity.
- [ ] Each tenant module owns its DbContext and migrations.
- [ ] Cross-database references are validated through application contracts.
- [ ] Tenant database upgrades follow a controlled migration process.
- [ ] Tenant suspension preserves data.
- [ ] Subscription downgrade does not delete tenant data.
- [ ] Tenant backups and restores follow approved operational procedures.
- [ ] Tenant-related operations are logged and monitored.

## 21. Related Documents

| Document | Purpose |
|---|---|
| `docs/architecture/system-architecture.md` | Overall WorkSphere architecture |
| `docs/architecture/database-design.md` | Database structure, schemas, tables, and relationships |
| `docs/requirements/software-requirements.md` | Functional and non-functional requirements |
| `docs/requirements/subscription-requirements.md` | Subscription and feature entitlement requirements |
| `docs/requirements/support-requirements.md` | Support operations and SLA requirements |

---

## 22. Final Architecture Statement

WorkSphere uses a shared Control Plane and a dedicated operational database for every organization.

The Control Plane is responsible for organization identity, authentication, authorization, subscriptions, feature entitlements, tenant database registration, provisioning, support, and audit management.

Tenant databases contain only the operational data of their respective organizations.

All tenant identification, database resolution, and credential retrieval are performed on the backend.

This architecture establishes strict organization-level data isolation while supporting centralized platform management, independent tenant database operations, and future scalability.
