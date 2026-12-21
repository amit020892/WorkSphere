# WorkSphere — Database Design Updates

**Document Version:** 1.1  
**Status:** Draft  
**Database Engine:** Microsoft SQL Server

These changes extend the existing database design. They do not change the database-per-tenant architecture.

---

## 1. Add Section 3.4.1 — RoleTemplatePermissions

Insert this section immediately after `3.4 RoleTemplates` and before `3.5 OrganizationRoles`.

### 3.4.1 RoleTemplatePermissions

Stores the default permissions assigned to each WorkSphere role template.

| Column | SQL Server type | Constraints |
|---|---|---|
| RoleTemplateId | UNIQUEIDENTIFIER | PK, FK |
| PermissionId | UNIQUEIDENTIFIER | PK, FK |
| CreatedAt | DATETIME2 | NOT NULL |

**Primary key:**

`(RoleTemplateId, PermissionId)`

**Relationships:**

- One role template can contain multiple permissions.
- One permission can belong to multiple role templates.
- Both references point to centrally managed Control Plane records.

This table defines the default permission set for each WorkSphere role template.

During organization provisioning, the application shall:

1. Read the selected role template.
2. Read its associated permissions from RoleTemplatePermissions.
3. Create an organization-specific role.
4. Copy the template's permissions into OrganizationRolePermissions.
5. Preserve the organization-specific role independently of future template changes.

The platform must not assign all permissions to every default role.

---

## 2. Update Section 3.2 — Users

Add the following constraint to the Users table:

| Column combination | Constraint |
|---|---|
| OrganizationId, UserId | UNIQUE |

The existing `UserId` primary key remains unchanged.

This additional unique key allows other Control Plane tables to reference a user while also enforcing organization consistency.

The existing composite foreign key:

`(OrganizationId, RoleId) REFERENCES OrganizationRoles(OrganizationId, RoleId)`

must remain in place.

---

## 3. Update Section 3.15 — SupportTickets

The existing design has separate organization and creator references. This does not guarantee that the creator belongs to the ticket's organization.

Replace the existing creator foreign key with a composite foreign key.

| Column combination | Constraint |
|---|---|
| OrganizationId, CreatedByUserId | Composite FK to Users(OrganizationId, UserId) |

The ordinary `OrganizationId` foreign key to Organizations remains.

The resulting rules are:

- Every support ticket belongs to one organization.
- Every customer-created support ticket has a creator.
- The creator must belong to the same organization.
- A user from another organization cannot be recorded as the ticket creator.

For the initial release, customer-created tickets must satisfy this rule. If platform support agents later need to create tickets on behalf of customers, that workflow should be modeled explicitly rather than weakening this constraint.

---

## 4. Update Section 3.11 — OrganizationSubscriptions

Add the following column:

| Column | SQL Server type | Constraints |
|---|---|---|
| IsCurrent | BIT | NOT NULL, DEFAULT 0 |

`IsCurrent` identifies the subscription record currently effective for an organization.

Add a filtered unique index:

```sql
CREATE UNIQUE INDEX UX_OrganizationSubscriptions_Organization_Current
ON dbo.OrganizationSubscriptions (OrganizationId)
WHERE IsCurrent = 1;
```

This guarantees that an organization cannot have more than one current subscription record.

Historical subscription records remain in the table with `IsCurrent = 0`.

The application must update the previous and new subscription records in a single database transaction when a subscription changes.

The subscription lifecycle service is responsible for ensuring that an organization has the appropriate current subscription before activation.

---

## 5. Update Section 5.1 — Control Plane ER Diagram

Add the following relationships to the existing Control Plane Mermaid ER diagram:

```mermaid
erDiagram
    RoleTemplates ||--o{ RoleTemplatePermissions : defines
    Permissions ||--o{ RoleTemplatePermissions : included_in

    Organizations ||--o{ Users : employs
    Organizations ||--o{ SupportTickets : raises
    Users ||--o{ SupportTickets : creates

    Organizations ||--o{ OrganizationRoles : defines
    RoleTemplates o|--o{ OrganizationRoles : copied_from

    OrganizationRoles ||--o{ OrganizationRolePermissions : grants
    Permissions ||--o{ OrganizationRolePermissions : included_in
```

Keep the other existing relationships in the diagram.

Note: The support-ticket creator relationship is enforced using a composite foreign key, not merely a UserId relationship.

---

## 6. Update Section 6 — Relationship Summary

Add these relationships:

| Relationship | Cardinality | Bridge / implementation |
|---|---|---|
| RoleTemplate → Permission | Many-to-many | RoleTemplatePermissions |
| OrganizationRole → Permission | Many-to-many | OrganizationRolePermissions |
| Organization → Current Subscription | One-to-zero-or-one | Filtered unique index on IsCurrent |
| Organization → Subscription History | One-to-many | OrganizationSubscriptions |

---

## 7. Update Section 7 — Important Database Constraints

Add these subsections.

### 7.6 Role template permission uniqueness

The primary key of RoleTemplatePermissions is:

`(RoleTemplateId, PermissionId)`

This prevents duplicate permission assignments to the same template.

### 7.7 Support ticket creator organization consistency

Users must have a unique candidate key:

`UNIQUE (OrganizationId, UserId)`

SupportTickets must have a composite foreign key:

`(OrganizationId, CreatedByUserId) REFERENCES Users(OrganizationId, UserId)`

This prevents a ticket from referencing a creator from another organization.

### 7.8 Current subscription uniqueness

OrganizationSubscriptions must have a filtered unique index:

`UNIQUE (OrganizationId) WHERE IsCurrent = 1`

This guarantees no more than one current subscription per organization.

### 7.9 Role template permission integrity

Every RoleTemplatePermissions record must reference an existing role template and an existing platform permission.

Every OrganizationRolePermissions record must reference an existing organization role and an existing platform permission.

---

## 8. Update Section 8 — Recommended Indexes

Add the following index definitions:

| Table | Index | Purpose |
|---|---|---|
| Users | UNIQUE (OrganizationId, UserId) | Composite references and organization consistency |
| RoleTemplatePermissions | PK (RoleTemplateId, PermissionId) | Template permission lookup |
| OrganizationSubscriptions | UNIQUE filtered (OrganizationId) WHERE IsCurrent = 1 | Enforce one current subscription |
| SupportTickets | (OrganizationId, CreatedByUserId) | Organization and creator lookup |

Retain the existing indexes.

---

## 9. Update Section 10 — Database Provisioning

Replace step 3 of the existing provisioning process with:

**3. Create default organization roles and copy their permissions.**

The provisioning workflow shall:

1. Read active WorkSphere role templates.
2. Read each template's permissions from RoleTemplatePermissions.
3. Create the corresponding OrganizationRoles records.
4. Copy the mapped permissions into OrganizationRolePermissions.
5. Record the source RoleTemplateId on each copied organization role.
6. Complete all role and permission creation within a controlled provisioning operation.

If a required template or permission mapping is missing, provisioning must fail safely and record the error.

---

## 10. Update Section 12 — Database Design Acceptance Criteria

Add these acceptance criteria:

- Default role templates have explicit permission mappings.
- Organization provisioning copies template permissions correctly.
- Organization-specific role permissions can be changed independently.
- Support ticket creators must belong to the ticket's organization.
- An organization cannot have more than one current subscription.
- Historical subscription records are retained.
- Database constraints enforce these organization-consistency rules.

---

## 11. Implementation Notes

These updates must be implemented through version-controlled SQL Server migrations.

Do not modify production database structures manually.

Recommended migration order:

1. Add the Users composite unique key.
2. Add RoleTemplatePermissions.
3. Add the composite SupportTickets foreign key.
4. Add OrganizationSubscriptions.IsCurrent.
5. Add the filtered unique index.
6. Seed the default role-template permission mappings.
7. Add or update database integration tests.

Before adding constraints, validate existing records for duplicates and invalid organization references.

**Document Status:** Draft — pending implementation review and ER diagram validation.