# WorkSphere – Database Design

**Project:** WorkSphere  
**Document Version:** 1.0  
**Status:** Draft  
**Database:** Microsoft SQL Server  
**ORM:** Entity Framework Core

---

## 1. Introduction

### 1.1 Purpose

This document describes the relational database design for WorkSphere, a multi-tenant project and task management SaaS application.

The database will store and manage organizations, users, memberships, invitations, projects, project members, tasks, and task comments.

### 1.2 Database Design Goals

The database design follows these principles:

- Maintain data integrity through primary keys and foreign keys.
- Support multiple organizations using shared database infrastructure.
- Ensure logical data isolation between organizations.
- Support users belonging to multiple organizations.
- Support role-based access within organizations.
- Maintain relationships between projects, members, tasks, and comments.
- Support scalability and maintainability.
- Integrate with Entity Framework Core.

### 1.3 Database Technology

| Property | Technology |
|---|---|
| Database Engine | Microsoft SQL Server |
| Data Access | Entity Framework Core |
| Primary Key Strategy | GUID |
| Schema Strategy | Shared Database, Shared Schema |
| Tenant Isolation | OrganizationId-based isolation |
| Naming Convention | PascalCase for tables and columns |

---

## 2. Database Tables

The initial database design consists of eight primary tables.

| No. | Table Name | Description |
|---|---|---|
| 1 | Organizations | Stores organization information |
| 2 | Users | Stores user account information |
| 3 | OrganizationUsers | Maps users to organizations and defines their roles |
| 4 | Invitations | Stores organization invitations |
| 5 | Projects | Stores projects created by organizations |
| 6 | ProjectMembers | Maps users to projects |
| 7 | Tasks | Stores tasks associated with projects |
| 8 | TaskComments | Stores comments associated with tasks |

---

## 3. Table Columns and Data Types

### 3.1 Organizations

Stores information about registered organizations.

| Column Name | Data Type | Constraints |
|---|---|---|
| OrganizationId | UNIQUEIDENTIFIER | Primary Key |
| Name | NVARCHAR(150) | NOT NULL |
| Slug | NVARCHAR(100) | NOT NULL, UNIQUE |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |
| IsActive | BIT | NOT NULL |

**Business Rules:**

- Each organization must have a unique identifier.
- Organization name is mandatory.
- Organization slug must be unique.
- An organization can have multiple users and projects.

### 3.2 Users

Stores user account information.

| Column Name | Data Type | Constraints |
|---|---|---|
| UserId | UNIQUEIDENTIFIER | Primary Key |
| FirstName | NVARCHAR(100) | NOT NULL |
| LastName | NVARCHAR(100) | NOT NULL |
| Email | NVARCHAR(256) | NOT NULL, UNIQUE |
| PasswordHash | NVARCHAR(500) | NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| IsActive | BIT | NOT NULL |

**Business Rules:**

- Each user must have a unique identifier.
- Email addresses must be unique according to the application's comparison policy.
- Passwords must never be stored in plain text.
- A user may belong to multiple organizations.

### 3.3 OrganizationUsers

Maps users to organizations and defines their organization-specific roles.

| Column Name | Data Type | Constraints |
|---|---|---|
| OrganizationUserId | UNIQUEIDENTIFIER | Primary Key |
| OrganizationId | UNIQUEIDENTIFIER | Foreign Key |
| UserId | UNIQUEIDENTIFIER | Foreign Key |
| Role | NVARCHAR(30) | NOT NULL |
| JoinedAt | DATETIME2 | NOT NULL |
| IsActive | BIT | NOT NULL |

**Business Rules:**

- Each membership belongs to one organization and one user.
- A user may have different roles in different organizations.
- The combination of OrganizationId and UserId must be unique.
- Supported initial roles are Admin, ProjectManager, and Developer.

**Unique Constraint:**

`UNIQUE (OrganizationId, UserId)`

### 3.4 Invitations

Stores invitations sent by organization administrators.

| Column Name | Data Type | Constraints |
|---|---|---|
| InvitationId | UNIQUEIDENTIFIER | Primary Key |
| OrganizationId | UNIQUEIDENTIFIER | Foreign Key |
| Email | NVARCHAR(256) | NOT NULL |
| Role | NVARCHAR(30) | NOT NULL |
| TokenHash | NVARCHAR(500) | NOT NULL |
| InvitedByUserId | UNIQUEIDENTIFIER | NOT NULL |
| ExpiresAt | DATETIME2 | NOT NULL |
| AcceptedAt | DATETIME2 | NULL |
| CreatedAt | DATETIME2 | NOT NULL |

**Business Rules:**

- Each invitation belongs to an organization.
- An invitation must be associated with an invited email address.
- Invitation tokens must be stored as hashes.
- Invitations must have an expiration date.
- Only authorized administrators can create invitations.
- The inviter must be a valid member of the organization.

### 3.5 Projects

Stores projects created by organizations.

| Column Name | Data Type | Constraints |
|---|---|---|
| ProjectId | UNIQUEIDENTIFIER | Primary Key |
| OrganizationId | UNIQUEIDENTIFIER | Foreign Key |
| Name | NVARCHAR(150) | NOT NULL |
| Description | NVARCHAR(1000) | NULL |
| StartDate | DATE | NOT NULL |
| EndDate | DATE | NULL |
| Status | NVARCHAR(30) | NOT NULL |
| CreatedByUserId | UNIQUEIDENTIFIER | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

**Business Rules:**

- Every project belongs to exactly one organization.
- Project names are mandatory.
- Project end date cannot be earlier than its start date.
- Only authorized organization members can create or update projects.
- Project data must remain isolated from other organizations.

### 3.6 ProjectMembers

Maps organization users to projects.

| Column Name | Data Type | Constraints |
|---|---|---|
| ProjectMemberId | UNIQUEIDENTIFIER | Primary Key |
| OrganizationId | UNIQUEIDENTIFIER | NOT NULL |
| ProjectId | UNIQUEIDENTIFIER | Foreign Key |
| UserId | UNIQUEIDENTIFIER | Foreign Key |
| AddedAt | DATETIME2 | NOT NULL |

**Business Rules:**

- A project can have multiple members.
- A user can participate in multiple projects.
- A user must belong to the organization that owns the project.
- Duplicate project membership is not allowed.

**Unique Constraint:**

`UNIQUE (ProjectId, UserId)`

### 3.7 Tasks

Stores tasks associated with projects.

| Column Name | Data Type | Constraints |
|---|---|---|
| TaskId | UNIQUEIDENTIFIER | Primary Key |
| OrganizationId | UNIQUEIDENTIFIER | NOT NULL |
| ProjectId | UNIQUEIDENTIFIER | Foreign Key |
| AssignedToUserId | UNIQUEIDENTIFIER | NULL, Foreign Key |
| CreatedByUserId | UNIQUEIDENTIFIER | NOT NULL |
| Title | NVARCHAR(200) | NOT NULL |
| Description | NVARCHAR(2000) | NULL |
| Status | NVARCHAR(30) | NOT NULL |
| Priority | NVARCHAR(20) | NOT NULL |
| DueDate | DATE | NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

**Supported Task Statuses:**

- ToDo
- InProgress
- InReview
- Completed
- Blocked

**Supported Priorities:**

- Low
- Medium
- High
- Critical

**Business Rules:**

- Every task belongs to one project.
- A task may be assigned to one organization member.
- A task can remain unassigned.
- Only authorized users can update task information.
- Task ownership must match the parent project's organization.
- Assigned users must belong to the same organization.

### 3.8 TaskComments

Stores comments added to tasks.

| Column Name | Data Type | Constraints |
|---|---|---|
| CommentId | UNIQUEIDENTIFIER | Primary Key |
| OrganizationId | UNIQUEIDENTIFIER | NOT NULL |
| TaskId | UNIQUEIDENTIFIER | Foreign Key |
| UserId | UNIQUEIDENTIFIER | Foreign Key |
| CommentText | NVARCHAR(2000) | NOT NULL |
| CreatedAt | DATETIME2 | NOT NULL |
| UpdatedAt | DATETIME2 | NULL |

**Business Rules:**

- Each comment belongs to one task.
- Each comment has one author.
- Only authorized users can access task comments.
- Comments must belong to the same organization as their task.

---

## 4. Primary Keys and Foreign Keys

### 4.1 Primary Keys

Every table has a primary key using the UNIQUEIDENTIFIER data type.

| Table | Primary Key |
|---|---|
| Organizations | OrganizationId |
| Users | UserId |
| OrganizationUsers | OrganizationUserId |
| Invitations | InvitationId |
| Projects | ProjectId |
| ProjectMembers | ProjectMemberId |
| Tasks | TaskId |
| TaskComments | CommentId |

### 4.2 Foreign Keys

| Table | Foreign Key | References |
|---|---|---|
| OrganizationUsers | OrganizationId | Organizations.OrganizationId |
| OrganizationUsers | UserId | Users.UserId |
| Invitations | OrganizationId | Organizations.OrganizationId |
| Invitations | InvitedByUserId | Users.UserId |
| Projects | OrganizationId | Organizations.OrganizationId |
| Projects | CreatedByUserId | Users.UserId |
| ProjectMembers | ProjectId | Projects.ProjectId |
| ProjectMembers | UserId | Users.UserId |
| Tasks | ProjectId | Projects.ProjectId |
| Tasks | AssignedToUserId | Users.UserId |
| Tasks | CreatedByUserId | Users.UserId |
| TaskComments | TaskId | Tasks.TaskId |
| TaskComments | UserId | Users.UserId |

The implementation should also define tenant-aware composite foreign keys, as explained in Section 6.

---

## 5. Entity Relationships

### 5.1 Relationship Summary

| Parent Entity | Child Entity | Relationship |
|---|---|---|
| Organizations | OrganizationUsers | One-to-Many |
| Users | OrganizationUsers | One-to-Many |
| Organizations | Invitations | One-to-Many |
| Organizations | Projects | One-to-Many |
| Projects | ProjectMembers | One-to-Many |
| Users | ProjectMembers | One-to-Many |
| Projects | Tasks | One-to-Many |
| Users | Tasks | One-to-Many |
| Tasks | TaskComments | One-to-Many |
| Users | TaskComments | One-to-Many |

### 5.2 Entity Relationship Diagram

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ ORGANIZATION_USERS : has
    USERS ||--o{ ORGANIZATION_USERS : belongs_to

    ORGANIZATIONS ||--o{ INVITATIONS : creates
    USERS ||--o{ INVITATIONS : sends

    ORGANIZATIONS ||--o{ PROJECTS : owns
    USERS ||--o{ PROJECTS : creates

    PROJECTS ||--o{ PROJECT_MEMBERS : includes
    USERS ||--o{ PROJECT_MEMBERS : joins

    PROJECTS ||--o{ TASKS : contains
    USERS ||--o{ TASKS : assigned_to

    TASKS ||--o{ TASK_COMMENTS : has
    USERS ||--o{ TASK_COMMENTS : writes
```

---

## 6. Data Integrity and Tenant Isolation

### 6.1 Multi-Tenant Database Strategy

WorkSphere will initially use a shared database and shared schema architecture.

Multiple organizations will share the same database infrastructure. Organization-specific data will be logically separated using OrganizationId.

Example:

| OrganizationId | Organization Name |
|---|---|
| A | ABC Technologies |
| B | XYZ Solutions |

ABC Technologies must never access projects, tasks, employees, or comments belonging to XYZ Solutions.

### 6.2 Tenant Identification

The active organization context must be established using validated authentication and organization membership.

The backend must not blindly trust OrganizationId values supplied by the frontend.

Before accessing organization-specific data, the backend must:

1. Authenticate the user.
2. Identify the active organization.
3. Validate the user's organization membership.
4. Verify the user's permissions.
5. Execute the operation within the authorized organization context.

### 6.3 Tenant-Aware Foreign Keys

Composite foreign keys will be used to enforce tenant consistency.

The following alternate unique keys must be defined:

| Table | Unique Key |
|---|---|
| OrganizationUsers | OrganizationId, UserId |
| Projects | ProjectId, OrganizationId |
| Tasks | TaskId, OrganizationId |

Required tenant-aware relationships:

| Child Table | Child Columns | Parent Table | Parent Columns |
|---|---|---|---|
| ProjectMembers | ProjectId, OrganizationId | Projects | ProjectId, OrganizationId |
| ProjectMembers | OrganizationId, UserId | OrganizationUsers | OrganizationId, UserId |
| Tasks | ProjectId, OrganizationId | Projects | ProjectId, OrganizationId |
| Tasks | OrganizationId, AssignedToUserId | OrganizationUsers | OrganizationId, UserId |
| Tasks | OrganizationId, CreatedByUserId | OrganizationUsers | OrganizationId, UserId |
| TaskComments | TaskId, OrganizationId | Tasks | TaskId, OrganizationId |
| TaskComments | OrganizationId, UserId | OrganizationUsers | OrganizationId, UserId |

For nullable task assignments, the composite foreign key must be configured to allow both assignment columns to be NULL together.

### 6.4 Data Integrity Constraints

The database shall enforce:

- Primary key uniqueness.
- Foreign key validity.
- Unique organization slugs.
- Unique user emails.
- Unique organization memberships.
- Unique project memberships.
- Valid task statuses.
- Valid task priorities.
- Valid project date ranges.
- Tenant consistency across related records.

### 6.5 Indexing Strategy

The following indexes will support common application queries.

| Table | Index Columns | Purpose |
|---|---|---|
| Users | Email | User authentication lookup |
| Organizations | Slug | Organization lookup |
| OrganizationUsers | OrganizationId, UserId | Membership lookup |
| Projects | OrganizationId | Organization project filtering |
| ProjectMembers | ProjectId, UserId | Project membership lookup |
| Tasks | ProjectId, Status | Task filtering |
| Tasks | OrganizationId, AssignedToUserId | Assigned task lookup |
| TaskComments | TaskId, CreatedAt | Comment retrieval |

Unique constraints should be implemented as unique indexes where appropriate.

### 6.6 Deletion and Data Retention

- Organization data should not be permanently deleted without an explicit retention policy.
- Important business records should use controlled deletion or archival.
- Foreign key deletion behavior should be explicitly configured.
- Cascading deletes should be avoided for important tenant-owned business data unless carefully reviewed.

### 6.7 Security Responsibilities

Database constraints provide an additional layer of protection but do not replace application authorization.

The ASP.NET Core backend must enforce tenant isolation for all create, read, update, and delete operations.

Entity Framework Core global query filters may be used as an additional safeguard, together with explicit authorization and tenant-aware database relationships.

---

## 7. Database Design Assumptions

- A user can belong to multiple organizations.
- Each organization has its own membership roles.
- Each project belongs to exactly one organization.
- Each project can have multiple members.
- Tasks belong to projects.
- Tasks may be assigned to organization members.
- Users can comment on tasks they are authorized to access.
- Each organization has at least one administrator.
- The initial system will use a shared database and shared schema.

---

## 8. Future Enhancements

The database design may be extended to support:

- Notifications.
- File attachments.
- Audit logs.
- Project activity history.
- Subscription and billing management.
- Advanced reporting.
- Task dependencies.
- Custom organization roles.
- Organization-specific settings.

---

## 9. Acceptance Criteria

The database design will be considered complete when:

1. All eight tables are documented.
2. Every table has a defined primary key.
3. Foreign key relationships are documented.
4. Unique constraints and indexes are identified.
5. Entity relationships are documented.
6. Tenant-aware composite relationships are defined.
7. Data integrity rules are documented.
8. The design supports users belonging to multiple organizations.
9. The design supports organization-level data isolation.
10. The design is ready for implementation using Entity Framework Core.

---

**Document End**