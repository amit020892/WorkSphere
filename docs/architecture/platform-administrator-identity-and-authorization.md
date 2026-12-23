# WorkSphere — Platform Administrator Identity and Authorization Design

**Version:** 1.0  
**Status:** Recommended Version 1 design baseline; formal architecture and security approval pending  
**Scope:** Workforce identities authorized to administer WorkSphere platform-wide capabilities.

## 1. Purpose and security boundary

This design defines a separate privileged identity and authorization boundary for WorkSphere personnel who administer platform-wide functions. Platform Administrators are not organization users and are not Support Agents.

Three identity domains remain separate:
1. Organization users authenticate for their own organization's application.
2. Support Agents authenticate for Support operations and Support-scoped administration.
3. Platform Administrators authenticate using workforce identities for explicitly approved platform-wide operations.

No identity, role, token, cookie, or permission from one domain implicitly grants access to another. SupportAdministrator must never be treated as PlatformAdministrator. Platform administration does not automatically grant Support ticket access; separate Support authorization is required.

## 2. Recommended decisions

| Concern | Recommended Version 1 decision |
|---|---|
| Identity provider | Microsoft Entra ID workforce tenant |
| Credential ownership | Entra ID; WorkSphere stores no platform-admin passwords |
| MFA | Mandatory phishing-resistant MFA (FIDO2/passkeys or certificate-based methods); Conditional Access |
| Application principal | PlatformAdministrator profile mapped to Entra tenant ID + immutable object ID |
| Authorization | Platform-owned RBAC with granular permissions and resource scopes |
| Roles | Fixed PlatformAdministrator, PlatformSecurityAdministrator, PlatformAuditor; no custom roles in v1 |
| Provisioning | Restricted Entra security groups plus explicit WorkSphere profile/role assignment |
| Bootstrap | Protected Azure DevOps pipeline, two-person approval, managed/workload identity |
| Session | Separate platform-admin auth scheme, issuer/audience and cookie/token boundary |
| Privileged actions | Step-up authentication, reason capture, audit, and approval for high-impact operations |
| Audit | Audit module contract and durable outbox; add PlatformAdministrator actor type before implementation |
| Emergency access | Time-limited, two-person approved, monitored break-glass procedure; no shared standing account |

## 3. Identity provider and principal mapping

Use a dedicated Microsoft Entra ID workforce tenant, not customer/organization tenants. Entra ID owns password policy, MFA enrollment, conditional access, account disablement and workforce lifecycle.

Map an authenticated principal to a WorkSphere PlatformAdministrator profile using:
- Entra tenant ID (tid).
- Immutable Entra object ID (oid).
- WorkSphere PlatformAdministratorId.
- Active status and security/authorization version.

Email and display name are mutable attributes and must not be identity keys. Do not trust email, display name, group names supplied by the browser, or client-side claims as authorization. Validate issuer, audience, signature, tenant, token lifetime and required authentication context. Resolve the active WorkSphere profile server-side.

Only explicitly approved workforce identities may be provisioned. Entra group membership may support provisioning or eligibility, but WorkSphere's own active profile and permission assignment remain authoritative for application authorization.

## 4. Roles and permissions

Version 1 fixed roles:
- **PlatformAdministrator:** approved operational administration such as organization lifecycle and tenant-provisioning operations.
- **PlatformSecurityAdministrator:** security configuration, security incident coordination and privileged access governance. This role does not automatically grant business subscription management or Support ticket access.
- **PlatformAuditor:** read-only access to explicitly approved administrative and audit views; no mutation, credential access or secret retrieval.

A single assigned platform role per principal in Version 1. No custom roles and no per-user permission overrides. Platform-owned granular permission catalogue maps actions to roles. The exact permission-to-role matrix and resource scopes must be approved before endpoint implementation.

Initial permission domains to define:
- Organization lifecycle and status.
- Tenant provisioning, retry and operational recovery.
- Subscription plan configuration.
- Organization subscription intervention.
- Feature entitlement override.
- Platform configuration.
- Platform audit and security event review.
- Platform administrator profile and role management.

Do not grant broad access simply because a role is named Administrator. Separate read, create, update, suspend, restore, retry, override and approve capabilities. Entitlement overrides must record scope, reason, effective period and approving identity.

## 5. Privileged action controls

Require fresh phishing-resistant authentication for sensitive operations, with a short server-side step-up window bound to the authenticated session. The client cannot assert recent authentication.

High-impact actions require a second authorized approver, distinct from the requester. At minimum, approval is required for:
- Manual feature entitlement overrides outside a documented routine workflow.
- Organization-wide suspension or restoration with material customer impact.
- Production tenant database destructive/recovery operations.
- Platform Administrator role assignment or privilege elevation.
- Emergency access activation and signing-key/security-boundary changes.

The requester cannot approve their own action. Capture reason, target, before/after state, approver, timestamps, correlation ID and outcome. Apply least privilege and time-bound access where practical. Routine low-risk plan metadata edits may use a single authorized operator but remain audited.

## 6. Bootstrap, lifecycle and recovery

### Initial bootstrap
- Create the first Platform Administrator through a protected Azure DevOps pipeline.
- Require two-person approval and individually authenticated corporate accounts with MFA.
- Use managed/workload identity; no long-lived client secret or password in pipeline variables.
- Validate the Entra tenant and immutable principal ID.
- Create or activate the WorkSphere profile and assign the protected role.
- Record durable approval and execution evidence before granting access.
- Make the operation idempotent and prevent uncontrolled repeat execution.

### Joiner/mover/leaver
- Provision only after employment/authorization approval.
- Role change requires explicit approval and audit.
- Disable access promptly when workforce identity is disabled or authorization ends.
- Revoke active WorkSphere sessions and invalidate cached authorization.
- Preserve audit history; deactivate rather than delete the profile.
- Periodically reconcile Entra eligibility and WorkSphere profile/role state.

### Emergency access
Use a separately controlled break-glass process, not a permanent shared account. Require documented incident, two-person approval, time-limited activation, strong MFA, alerting, restricted permissions and post-use review. If Entra is unavailable, emergency access must follow a separately tested offline recovery runbook; do not introduce a hard-coded local password bypass.

## 7. Session and API isolation

- Use a dedicated Platform Administrator authentication scheme and audience.
- Validate Entra tokens through supported Microsoft identity libraries and tenant-specific configuration.
- Do not accept organization or Support tokens on platform-admin routes.
- Platform-admin routes must explicitly require the platform-admin scheme and current server-side profile/role checks.
- Keep platform-admin browser session state separate from organization and Support cookies.
- Prefer a separate privileged admin frontend origin or isolated admin application shell where practical; if same-origin routing is used, enforce strict route, cookie, CSRF and CSP boundaries.
- Apply short session lifetimes, server-side revocation and reauthentication for sensitive actions.
- Never put tenant database credentials, Key Vault secrets or signing keys in browser responses.

## 8. Audit and database implications

Audit all authentication, role, permission, bootstrap, approval, privileged operation, emergency access and failed authorization events. Audit records must identify the PlatformAdministrator actor and preserve correlation with Entra tenant/object IDs through a safe logical reference.

The current Version 1 AuditLogs actor constraint permits OrganizationUser, SupportAgent and System. Before implementation, update the Audit design and database design to add PlatformAdministrator as an allowed actor type with a required ActorId, and define the stable platform-admin principal ID mapping. This requires a reviewed database-design revision and migration; do not silently reuse SupportAgent or System.

Platform Administration owns its profile, role, permission and assignment data in its own schema/DbContext. No cross-module foreign keys. Platform Administration must use Subscription, Entitlement, Tenant Management and Audit application contracts, never directly modify their tables.

## 9. Security and operational requirements

- Entra Conditional Access and phishing-resistant MFA.
- Least-privilege Azure RBAC; production secret access separated from application administration.
- Privileged Identity Management (PIM) or equivalent just-in-time elevation where licensing and operations permit.
- Central SIEM alerts for new admin, role changes, unusual sign-in, impossible travel signals, failed privileged actions, emergency access and unusual exports.
- Periodic access recertification and immediate leaver deprovisioning.
- Protected CI/CD with peer review, required checks and production approvals.
- No secrets, bearer tokens, authentication assertions or personal data in logs.
- Break-glass and Entra outage procedures tested periodically.
- Security exceptions documented, time-limited and approved.

## 10. Required pre-implementation approvals

1. Approve the Entra workforce tenant and identity lifecycle integration.
2. Approve the detailed role-permission matrix and resource scopes.
3. Approve the privileged-action and two-person approval matrix.
4. Approve bootstrap, break-glass and Entra-outage runbooks.
5. Revise Audit actor types and Database Design for PlatformAdministrator.
6. Define the admin frontend isolation and route scheme.
7. Complete threat model, integration tests and independent security review.

This document is a recommended design baseline, not a claim that Entra integration, admin roles, approval workflows or controls have been implemented.