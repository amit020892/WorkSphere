# WorkSphere

### Enterprise Project & Team Management SaaS Platform

WorkSphere is a multi-tenant SaaS platform designed to help organizations manage projects, tasks, teams, user access, subscriptions, and support operations through a centralized application.

The project is being developed with an emphasis on **clean architecture, modular design, security, database isolation, scalability, and maintainability**.

> **Project Status:** Under Development  
> Architecture and core requirements documentation have been established. Application implementation is being planned and developed incrementally.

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

The following features define the intended product scope. They should not be interpreted as already implemented.

| Module | Planned capabilities |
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

The technology stack may be refined as implementation progresses, with architectural changes documented through explicit decisions.

---

## Architecture Overview

WorkSphere follows a **Modular Monolith** architectural approach.

The application is designed as a cohesive system with independently owned business modules rather than prematurely splitting functionality into microservices.

### High-Level Architecture

```text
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
       +-------------------+-------------------+
       |                   |                   |
       v                   v                   v
    Identity            Projects            Support
       |                   |                   |
       v                   v                   v
   User Access       Project & Task       Tickets & SLA
                      Management          Management

       +-------------------+-------------------+
       |                   |                   |
       v                   v                   v
  Subscription         Entitlement            Audit
  Management           Management            Module
       |                   |                   |
       +-------------------+-------------------+
                           |
                           v
                    Data Access Layer
                           |
              +------------+------------+
              |                         |
              v                         v
        Control Plane              Tenant Databases
          Database               (One per Organization)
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
- User identities and memberships.
- Tenant database metadata.
- Role and permission catalogues.
- Subscription information.
- Feature entitlements.
- Centralized support operations.
- Audit records.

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

The provisioning workflow includes database creation, migrations, metadata registration, initial administrator creation, and organization activation after successful completion.

---

## Security and Authorization

Security is treated as a foundational architectural requirement.

Key principles include:

- Server-side authentication and authorization.
- Strict organization-level data isolation.
- One organization membership per user.
- One assigned organization role per user.
- Organization-managed custom roles.
- Centralized permission definitions.
- Backend enforcement of protected operations.
- Secure tenant database credential management.
- Audit logging of important operations.

Subscription entitlements and user permissions are separate concepts:

- Subscription entitlements determine which features an organization can access.
- User permissions determine which actions an individual user can perform within those features.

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

The objective is to minimize the impact of changes to one module on unrelated modules.

---

## Project Documentation

The `docs/` directory contains the project's architecture and requirements documentation.

### Architecture

| Document | Description |
|---|---|
| [System Architecture](docs/architecture/system-architecture.md) | High-level application architecture |
| [Multi-Tenancy Architecture](docs/architecture/multi-tenancy-architecture.md) | Tenant isolation and database provisioning |
| [Database Design](docs/architecture/database-design.md) | Database structure and module ownership |

### Requirements

| Document | Description |
|---|---|
| [Subscription Requirements](docs/requirements/subscription-requirements.md) | Subscription and feature entitlement requirements |
| [Support Requirements](docs/requirements/support-requirements.md) | Support plans, ticket management and SLA requirements |

These documents establish the current design baselines. Their individual version and approval status are maintained within each document.

---

## Development Roadmap

Development will proceed incrementally.

| Phase | Focus | Status |
|---|---|---|
| 1 | Project vision and architecture | Completed |
| 2 | Core database design | Completed |
| 3 | Subscription requirements | Completed |
| 4 | Support requirements | Completed |
| 5 | Support module implementation planning | In Progress |
| 6 | Identity and authentication implementation | Planned |
| 7 | Tenant provisioning | Planned |
| 8 | Organization and user management | Planned |
| 9 | Role and permission management | Planned |
| 10 | Project and task management | Planned |
| 11 | Subscription and entitlement implementation | Planned |
| 12 | Support module implementation | Planned |
| 13 | Testing, security and deployment | Planned |

Roadmap statuses will be updated as work is completed and verified.

---

## Getting Started

WorkSphere is currently under development.

The application setup and execution instructions will be added after the frontend and backend project foundations are established.

The architecture and requirements documentation can be explored directly through the links above.

---

## Project Status

Current development priorities:

- Establishing implementation boundaries.
- Designing support-agent authentication and authorization.
- Preparing the Support Module implementation structure.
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