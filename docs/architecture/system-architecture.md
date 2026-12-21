# WorkSphere — System Architecture

**Document status:** Draft v1.0  
**Architecture style:** Multi-tenant SaaS, database-per-tenant  
**Primary technologies:** Angular, ASP.NET Core Web API, Entity Framework Core, SQL Server, Microsoft Azure

## 1. Purpose

This document describes the high-level architecture of WorkSphere, a multi-tenant project and task management SaaS platform.

WorkSphere allows multiple organizations to use the same application while keeping their business data isolated in separate databases.

The platform centrally manages organization registration, authentication, subscriptions, feature entitlements, roles, permissions, tenant database provisioning, and customer support.

## 2. Architecture decisions

| Area | Decision |
|---|---|
| Tenant model | Database per organization |
| Database provisioning | Automatic during organization registration |
| User membership | One user belongs to one organization |
| User roles | One role per user at a time |
| Role management | Each organization manages its own custom roles |
| Default roles | WorkSphere provides default role templates |
| Authorization | Role-based access control (RBAC) |
| Feature availability | Controlled by subscription and organization entitlements |
| Support management | Centrally managed by WorkSphere |
| Authentication | Central identity and membership database |

## 3. High-level architecture

WorkSphere consists of two major areas.

### 3.1 Control Plane

The Control Plane is the central platform responsible for managing organizations and their access to WorkSphere.

Responsibilities:

- Organization registration and lifecycle management.
- User identity and authentication.
- Organization membership.
- Role and permission management.
- Subscription plan management.
- Feature catalog and feature entitlements.
- Tenant database registry and provisioning status.
- Support plans and support ticket management.
- Platform administration and monitoring.

The Control Plane uses a central SQL Server database.

### 3.2 Tenant Data Plane

Each organization receives its own tenant database.

Responsibilities:

- Projects.
- Tasks.
- Project memberships.
- Task comments.
- Organization-specific operational data.
- Other business modules introduced in future releases.

The application resolves the correct tenant database on the server after validating the authenticated user's organization.

## 4. Logical architecture

```mermaid
flowchart TB
    UI[Angular Application]
    API[ASP.NET Core Web API]

    subgraph CP[WorkSphere Control Plane]
        AUTH[Authentication and Membership]
        ORG[Organization Management]
        RBAC[Roles and Permissions]
        SUB[Subscription and Entitlements]
        REG[Tenant Database Registry]
        SUP[Support Management]
        CDB[(Control Plane Database)]
    end

    subgraph DP[Tenant Data Plane]
        T1[(Organization A Database)]
        T2[(Organization B Database)]
        TN[(Organization N Database)]
    end

    UI --> API
    API --> AUTH
    API --> ORG
    API --> RBAC
    API --> SUB
    API --> REG
    API --> SUP

    AUTH --> CDB
    ORG --> CDB
    RBAC --> CDB
    SUB --> CDB
    REG --> CDB
    SUP --> CDB

    API --> T1
    API --> T2
    API --> TN
```

## 5. Organization registration and tenant provisioning

Organization registration is an orchestrated background workflow.

### 5.1 Registration workflow

1. An organization administrator submits the registration form.
2. WorkSphere validates the registration details.
3. WorkSphere creates an organization record with `Provisioning` status.
4. WorkSphere assigns the default subscription plan.
5. WorkSphere calculates the organization's initial feature entitlements.
6. WorkSphere creates default organization roles from platform templates.
7. WorkSphere provisions a dedicated tenant database.
8. WorkSphere runs the tenant database migrations.
9. WorkSphere creates the initial organization administrator account.
10. WorkSphere assigns the administrator role.
11. WorkSphere marks the organization as `Active`.
12. WorkSphere sends registration confirmation.

The organization must not become active until all mandatory provisioning steps have succeeded.

### 5.2 Provisioning reliability

Database creation and Control Plane updates cannot be treated as one ordinary SQL transaction because they may involve different databases and external Azure services.

Use a background provisioning workflow with:

- Explicit provisioning states.
- Retryable operations.
- Idempotent steps.
- Failure logging.
- Safe cleanup or recovery procedures.
- Administrative intervention for unrecoverable failures.

Suggested states:

`Pending`, `Provisioning`, `Active`, `Failed`, `Suspended`, `Deprovisioning`, `Deprovisioned`.

## 6. Authentication and tenant resolution

The application must never trust a tenant identifier or database connection string supplied by the browser.

### Login and request flow

1. User submits credentials.
2. API validates the user's identity against the Control Plane.
3. API loads the user's organization and assigned role.
4. API issues a signed authentication token containing stable identity claims, such as UserId and OrganizationId.
5. For a protected request, the API validates the token.
6. API loads or securely caches the organization's tenant database configuration.
7. API obtains database credentials through a secret reference and an approved secret-management mechanism.
8. API creates the appropriate tenant-specific EF Core DbContext.
9. API checks the user's permissions and the organization's feature entitlements.
10. API executes the business operation against the selected tenant database.

Database credentials must never be exposed to Angular or placed in JWT claims.

## 7. Subscription and feature entitlement model

WorkSphere maintains a central feature catalog.

A subscription plan includes a set of features. An organization receives the features included in its active subscription, along with any valid additional entitlements.

The effective feature decision considers:

- The organization's subscription status.
- Subscription start and end dates.
- Features included in the plan.
- Organization-specific feature overrides.
- Trial or add-on entitlements, if supported.

A feature being enabled for an organization does not automatically grant every employee permission to use it.

## 8. Role-based authorization

WorkSphere provides default role templates. An organization can use these templates and create custom roles.

The platform maintains a central permission catalog. Organization roles are associated with permissions from this catalog.

Each user has exactly one assigned organization role at a time.

The backend checks the required permission for every protected operation.

For a feature-protected operation, both conditions must pass:

- The organization's entitlement allows the feature.
- The user's role grants the required permission.

For example, an employee can view Advanced Analytics only if the organization has that feature enabled and the employee's role includes `ViewAdvancedAnalytics`.

In the initial release, roles are independent permission sets. Role inheritance and hierarchical permission inheritance are not part of version 1.

## 9. Support management

Support management is a Control Plane responsibility.

WorkSphere can manage:

- Support plans.
- Organization support entitlements.
- Support tickets.
- Ticket assignments.
- Ticket conversations and updates.
- Response and resolution targets.
- SLA monitoring and escalation.
- Support activity history.

Support entitlements are independent of application feature permissions.

## 10. Security principles

1. Enforce tenant isolation on the server.
2. Resolve the tenant database using trusted Control Plane records.
3. Never accept arbitrary database connection strings from clients.
4. Store database credentials in a secure secret store.
5. Use least-privilege database identities.
6. Validate permissions on every protected API operation.
7. Check feature entitlements independently from user permissions.
8. Protect role-management operations against privilege escalation.
9. Audit security-sensitive actions.
10. Use parameterized database operations and secure input validation.
11. Protect sensitive credentials and tokens.
12. Apply database backups, monitoring, and recovery procedures.

## 11. Technology architecture

| Layer | Proposed technology |
|---|---|
| Frontend | Angular |
| Backend | ASP.NET Core Web API |
| Application architecture | Layered architecture / Clean Architecture principles |
| ORM | Entity Framework Core |
| Database | Azure SQL Database or SQL Server |
| Authentication | ASP.NET Core Identity or an approved identity provider |
| Secret management | Azure Key Vault |
| Hosting | Azure App Service or an appropriate Azure compute service |
| Background processing | Hosted worker or Azure background-processing service |
| Monitoring | Azure Application Insights |
| CI/CD | Azure DevOps |

The final Azure services and deployment topology will be decided in implementation architecture.

## 12. Scalability and future considerations

The database-per-tenant approach supports tenant-specific backup, restoration, isolation, and resource management.

It also introduces operational complexity:

- Database provisioning at scale.
- Coordinated schema migrations.
- Connection pooling and connection management.
- Tenant database monitoring.
- Backup and restore automation.
- Cross-tenant reporting.
- Provisioning retry and recovery.

These concerns must be addressed before production deployment.

## 13. Out of scope for version 1

- A user belonging to multiple organizations.
- Multiple simultaneous roles per user.
- Role inheritance.
- Cross-tenant business data queries.
- Fully automated subscription payment processing.
- Advanced billing proration.
- Customer-defined permission definitions.

## 14. Architecture acceptance criteria

The architecture is acceptable when:

- Every active organization has exactly one registered tenant database.
- Users cannot access another organization's tenant database.
- Every user belongs to exactly one organization.
- Every user has exactly one assigned role.
- Organization-specific roles cannot be assigned across organizations.
- Organization feature entitlements are checked by the backend.
- User permissions are checked by the backend.
- Failed provisioning does not activate an incomplete organization.
- Support management works independently of tenant business databases.
