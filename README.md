# WorkSphere

### Enterprise Project and Team Management SaaS Platform

WorkSphere is a multi-tenant SaaS platform designed to help organizations manage projects, tasks, teams, user access, subscriptions, and support operations through a centralized application.

The project emphasizes **clean architecture, modular design, security, database isolation, scalability, and maintainability**.

 > **Project Status:** Interactive frontend demo in development  
> The Angular demo includes workspace overview, project/work-item hierarchy, task Kanban, team directory and organization structure, reports, and workspace settings. These flows currently use in-memory sample data; production API persistence, authentication and server-side authorization are not connected.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Project Objectives](#project-objectives)
- [Planned Features](#planned-features)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Multi-Tenancy Strategy](#multi-tenancy-strategy)
- [Security and Authorization](#security-and-authorization)
- [Database Design Principles](#database-design-principles)
- [Project Documentation](#project-documentation)
- [Development Roadmap](#development-roadmap)
- [Getting Started](#getting-started)
- [Project Status](#project-status)
- [Sunday Demo Runbook](docs/demo/sunday-demo-runbook.md)
- [Learning and Engineering Goals](#learning-and-engineering-goals)

---

## Project Overview

WorkSphere is an enterprise-oriented project and team management platform built around a multi-tenant SaaS architecture.

It is intended to provide organizations with a centralized environment to:

- Manage organizational users and access.
- Organize projects and tasks.
- Collaborate with team members.
- Control permissions through organization-managed roles.
- Manage subscription-based feature availability.
- Access centralized platform support.

The system is designed to support multiple organizations while maintaining strict separation of their operational data.

## Problem Statement

Organizations often rely on multiple disconnected applications to manage projects, tasks, team members, access permissions, and operational support.

As organizations grow, managing these activities across separate systems can introduce:

- Fragmented information.
- Inconsistent access control.
- Difficulties managing organizational resources.
- Limited visibility into project progress.
- Increased administrative overhead.
- Challenges maintaining data isolation and security.

WorkSphere aims to address these challenges through a centralized, modular, and secure SaaS platform.

## Project Objectives

### Business Objectives

- Simplify project and task management.
- Improve team collaboration.
- Centralize organizational administration.
- Provide subscription-based feature management.
- Establish centralized support operations.

### Technical Objectives

- Implement a database-per-tenant architecture.
- Apply modular monolith design principles.
- Maintain clear module ownership and boundaries.
- Implement secure authentication and authorization.
- Build maintainable and testable backend services.
- Support cloud deployment and operational monitoring.
- Minimize the impact of changes across independent modules.

---

## Planned Features

The following features define the intended product scope. The interactive frontend demo currently covers selected project, task, team, reporting and settings workflows using sample data; the complete SaaS capabilities below are not yet implemented.

| Module | Planned Capabilities |
|---|---|
| Organization Management | Organization registration and administration |
| User Management | User creation, activation and deactivation |
| Authentication | Secure user authentication |
| Role Management | Organization-specific roles and permissions |
| Project Management | Project creation and management |
| Task Management | Task assignment, tracking and status management |
| Subscription Management | Subscription plans and organization subscriptions |
| Feature Entitlements | Subscription-based feature availability |
| Support Management | Support plans, tickets and support-agent operations |
| Audit Management | Tracking important platform and organizational activities |

Additional capabilities may be introduced as the product evolves.

---

## Technology Stack

The selected technology stack is:

| Layer | Technology |
|---|---|
| Frontend | Angular |
| Programming Language | TypeScript |
| Backend | C# / ASP.NET Core Web API |
| ORM | Entity Framework Core |
| Database | Microsoft SQL Server |
| Cloud Platform | Microsoft Azure |
| Source Control | Git / GitHub |
| CI/CD | Azure DevOps |

The technology stack may be refined as implementation progresses. Architectural changes will be documented through explicit decisions.

---

## Architecture Overview

WorkSphere follows a **Modular Monolith** architectural approach.

The application is designed as a cohesive system with independently owned business modules rather than prematurely splitting functionality into microservices.

### High-Level Architecture

```text
                         Users
                           |
                           v
                   Angular Frontend
                           |
                           v
                  ASP.NET Core Web API
                           |
                           v
              Authentication & Authorization
                           |
                           v
                    Application Layer
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
       Identity         Projects          Support
          |                |                |
          v                v                v
     User Access      Project & Task    Tickets & SLA
                       Management       Management
          |                |                |
          +----------------+----------------+
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
    Subscription       Entitlement         Audit
     Management        Management         Module
          |                |                |
          +----------------+----------------+
                           |
                           v
                    Data Access Layer
                           |
              +------------+------------+
              |                         |
              v                         v
        Control Plane              Tenant Databases
          Database               (One per Organization)
              |                         |
              |                         +-- Projects
              |                         +-- Project Members
              |                         +-- Tasks
              |                         +-- Task Comments
              |
              +-- Identity
              +-- Subscription
              +-- Entitlement
              +-- Support
              +-- Audit
              +-- Other platform modules
```

**Architecture note:**

WorkSphere follows a modular monolith architecture. Each module owns its business logic and data access responsibilities. Modules communicate through defined application contracts rather than directly accessing another module's tables.

The Control Plane stores platform-wide information, while tenant databases store organization-specific operational data.

### Modular Design Principles

Each module is responsible for its own:

- Business logic.
- Data ownership.
- Database context.
- Entity configurations.
- Migrations.
- Application contracts.

Modules communicate through defined application contracts instead of directly accessing another module's database tables.

This approach aims to reduce coupling and make future changes easier to maintain.

---

## Multi-Tenancy Strategy

WorkSphere uses a **Database-per-Tenant** approach.

The architecture separates platform-wide information from organization-specific operational data.

### 1. Control Plane Database

The Control Plane maintains platform-wide information, including:

- Organizations.
- User identities and organization memberships.
- Tenant database metadata.
- Role and permission catalogues.
- Subscription information.
- Feature entitlements.
- Centralized support operations.
- Audit records.

The Control Plane is shared by the platform and contains data owned by different logical modules.

### 2. Tenant Database

Each organization receives its own operational database.

It stores organization-specific information such as:

- Projects.
- Project members.
- Tasks.
- Task comments.
- Future organization-specific operational data.

### Tenant Database Resolution

When an authenticated user accesses organization data:

1. The backend validates the authenticated identity.
2. The user's organization membership is resolved.
3. The Control Plane provides the associated tenant database metadata.
4. The backend securely resolves the database credentials.
5. The request is routed to the appropriate tenant database.

Tenant identifiers and database connection strings supplied by the browser are never trusted.

Tenant database credentials are not stored in JWTs or exposed to the frontend.

### Tenant Provisioning

Organization registration is designed to trigger automatic tenant database provisioning.

The provisioning workflow includes:

1. Creating the organization with a provisioning status.
2. Preparing the organization's initial platform configuration.
3. Creating the tenant database.
4. Applying the required database migrations.
5. Registering tenant database metadata and its secure credential reference.
6. Creating the initial organization administrator.
7. Activating the organization after mandatory provisioning steps succeed.

The workflow must support safe retries and recovery from provisioning failures.

---

## Security and Authorization

Security is treated as a foundational architectural requirement.

Key principles include:

- Server-side authentication and authorization.
- Strict organization-level data isolation.
- One organization membership per user.
- One assigned organization role per user at a time.
- Organization-managed custom roles.
- Centrally defined permissions.
- Backend enforcement of protected operations.
- Secure tenant database credential management.
- Audit logging of important operations.

### Subscription Entitlements and User Permissions

Subscription entitlements and user permissions are separate concepts:

- **Subscription entitlements** determine which features an organization can access.
- **User permissions** determine which actions an individual user can perform within those features.

An organization must have access to a feature through its subscription or entitlement before an individual user's permissions can authorize actions within that feature.

### Role Management

WorkSphere provides default role templates that organizations can use to create their own organization-specific roles.

Organizations manage their own roles and assign permissions from the platform's permission catalogue.

A user has one assigned organization role at a time in the initial version.

---

## Database Design Principles

The database architecture follows these principles:

1. Each module owns its tables.
2. Each module maintains its own DbContext.
3. Cross-module direct table access is avoided.
4. Cross-module references use stable identifiers and application contracts.
5. Cross-database foreign keys are avoided.
6. Database migrations are managed by their owning modules.
7. Database credentials are securely managed.
8. Organization data remains isolated.
9. Changes within one module should have minimal impact on unrelated modules.

The objective is to achieve loose coupling and maintainable module boundaries without introducing unnecessary distributed-system complexity.

---

## Project Documentation

The `docs/` directory contains the project's architecture and requirements documentation.

### Architecture

| Document | Description |
|---|---|
| [System Architecture](docs/architecture/system-architecture.md) | High-level application architecture — Version 1 baseline |
| [Multi-Tenancy Architecture](docs/architecture/multi-tenancy-architecture.md) | Tenant isolation and database provisioning — Version 1 baseline |
| [Database Design](docs/architecture/database-design.md) | Database structure and module ownership — Version 1 baseline |

### Requirements

| Document | Description |
|---|---|
| [Software Requirements Specification](docs/requirements/software-requirements.md) | Overall functional and non-functional requirements (Draft) |
| [Subscription Requirements](docs/requirements/subscription-requirements.md) | Subscription and feature entitlement requirements — platform-admin identity prerequisite noted |
| [Support Requirements](docs/requirements/support-requirements.md) | Support plans, ticket management and SLA requirements — Version 1 baseline |

### Security Design

| Document | Description |
|---|---|
| [Support Agent Identity and Authorization Design](docs/architecture/support-agent-identity-and-authorization.md) | Support Agent authentication, MFA, sessions, RBAC, recovery and security boundaries — design approval pending |
| [Platform Administrator Identity and Authorization Design](docs/architecture/platform-administrator-identity-and-authorization.md) | Privileged platform workforce identity, administration roles, MFA, approvals and emergency access — design approval pending |
| [Frontend Architecture and Delivery Plan](docs/implementation/frontend-architecture-and-delivery-plan.md) | Angular-first implementation sequence, shell, routes, UI foundations and mock-data delivery |
| [Security Operations and Assurance](docs/security/security-operations-and-assurance.md) | Incident response, evidence, SIEM, automation, vulnerability management and independent assessment decisions |
| [Vulnerability Disclosure and Researcher Policy](docs/security/vulnerability-disclosure-and-researcher-policy.md) | Research scope, anonymous reporting, triage, coordinated disclosure and report retention — publication approval pending |
| [Security Design Decision Register](docs/security/security-design-decision-register.md) | Consolidated record of accepted decisions from Steps 1–130 |

### Implementation

| Document | Description |
|---|---|
| [Support Module Implementation Plan](docs/implementation/support-module-implementation-plan.md) | Phased implementation sequence, dependencies, testing and acceptance criteria |

Architecture, database, and Support requirements baselines have been reviewed and finalized for Version 1 planning. The SRS remains a draft pending formal role-based approval. Support-agent authentication and general platform-administrator identity are explicit prerequisites for their respective protected administration endpoints.

---

## Development Roadmap

Development will proceed incrementally, following architectural dependencies and implementation readiness.

| Phase | Focus | Status |
|---|---|---|
| 1 | Project vision and architecture | Completed |
| 2 | Core database design | Completed |
| 3 | Subscription requirements | Completed |
| 4 | Support requirements | Completed |
| 5 | Implementation planning and support-agent identity design | In Progress |
| 6 | Platform identity and authentication foundation | Planned |
| 7 | Tenant database provisioning | Planned |
| 8 | Organization and user management | Planned |
| 9 | Role and permission management | Planned |
| 10 | Support-agent authentication and Support Module foundation | Planned |
| 11 | Support plans and organization support-plan assignments | Planned |
| 12 | Support tickets and ticket communication | Planned |
| 13 | Audit and SLA integration | Planned |
| 14 | Project and task management | Planned |
| 15 | Subscription and entitlement implementation | Planned |
| 16 | Integration testing, security hardening and deployment | Planned |

The roadmap may be refined as implementation reveals additional dependencies. Statuses will be updated only when work is completed and verified.

---

## Getting Started

WorkSphere is currently under development.

Frontend setup instructions will be added with the initial Angular scaffold. Backend setup will follow its implementation phase.

For now, you can explore the architecture and requirements documentation through the links in the [Project Documentation](#project-documentation) section.

---

## Project Status

Current development priorities:

- Establishing implementation boundaries.
- Completing platform identity and authorization design.
- Establishing the Angular frontend foundation and initial user interface.
- Translating approved requirements into testable implementation tasks.

No production deployment or completed application functionality is claimed at this stage.

---

## Learning and Engineering Goals

WorkSphere is also being developed as a practical software engineering learning project.

The engineering goals include:

- Understanding enterprise application architecture.
- Practicing modular monolith design.
- Developing maintainable ASP.NET Core applications.
- Designing relational databases.
- Implementing secure multi-tenant systems.
- Applying automated testing practices.
- Learning CI/CD and Azure deployment.
- Developing the ability to explain and defend architectural decisions in technical interviews.

---

## Repository

**GitHub:** [https://github.com/amit020892/WorkSphere](https://github.com/amit020892/WorkSphere)

---

*WorkSphere — Designed with modularity, security, and maintainability in mind.*
