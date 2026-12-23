# WorkSphere — Support Agent Identity and Authorization Design

**Version:** 1.0  
**Status:** Consolidated design baseline; formal architecture and security approval pending  
**Scope:** Version 1 Support Agent identity, authentication, authorization, sessions, MFA, recovery and related security controls.

## 1. Purpose and boundaries

This document consolidates the accepted Support Agent identity and authorization decisions. It is a design baseline, not proof of implementation or security certification.

Support Agents are distinct from organization users. Support Administrators administer the Support domain only; they are not general WorkSphere Platform Administrators. General Platform Administrator identity and authorization require a separate design. Protected subscription-plan and manual entitlement administration endpoints remain out of scope until that design is approved.

## 2. Architecture decisions

| Concern | Accepted decision |
|---|---|
| Authentication provider | WorkSphere-managed Support Accounts (Option B) |
| Framework | ASP.NET Core Identity in a separate SupportIdentity module |
| Authorization | RBAC with granular permissions |
| Database | Same Control Plane physical DB; separate Support and SupportIdentity schemas and DbContexts |
| Identity mapping | Support-owned unique one-to-one SupportAgentId/IdentityUserId mapping |
| Provisioning | Orchestrated, retryable, idempotent workflow with compensation/recovery |
| Roles | Fixed SupportAgent, SupportSupervisor, SupportAdministrator; no custom roles in v1 |
| Assignment | One role per agent; no per-agent overrides |
| API authorization | ASP.NET Core policy-based authorization with a custom permission handler |
| API topology | One modular-monolith API deployment with separate authentication schemes |
| Frontend topology | Same-origin reverse proxy under /api |
| Permission freshness | Active status/session/current permission checked server-side on protected requests |
| Permission cache | Abstraction with reliable invalidation; begin DB-backed and add distributed cache only when justified |

Support owns agent profiles, mapping, roles, permissions, role-permission links and role assignments. SupportIdentity owns credentials, login security, ASP.NET Identity records, MFA data, sessions and token lifecycle. Neither module directly accesses the other's tables. Use stable identifiers and application contracts; Version 1 prohibits cross-module foreign keys.

## 3. Authentication and account lifecycle

### 3.1 Login

- Email-only login using a unique normalized email.
- Email must be verified before activation.
- Generic login and recovery responses must not disclose account existence.
- Support uses its own JWT issuer, audience, signing credentials and authentication scheme, separate from organization authentication.
- Access tokens identify the SupportIdentity principal and session; token role/permission claims are not authoritative.
- Resolve SupportAgentId from the trusted server-side mapping.
- Check active agent status, session validity and current permissions server-side for every protected operation.

### 3.2 Invitations

- Only Support Administrators may invite agents, assign roles and deactivate accounts.
- Invitation lifetime is 24 hours; token is single-use.
- Create a disabled/pending SupportIdentity account when the invitation is issued.
- Token is cryptographically random; store only its hash.
- Resend invalidates prior tokens. Agents may request resend using a generic, rate-limited workflow; administrators may also resend.
- Invitee may decline; administrator may revoke. Both invalidate the token and preserve history.
- A declined invitation may be explicitly reissued without duplicate profile or identity records.
- Activation requires email verification, password setup and mandatory MFA enrollment.
- Pending accounts cannot authenticate.
- Retain expired unused disabled Identity accounts for 30 days, then clean unused authentication data. Preserve Support profile and invitation history. Reuse pending account if reinvited during retention; never apply this cleanup to activated accounts.

### 3.3 Deactivation

Soft-deactivate the SupportAgent profile and disable the Identity account. Revoke all sessions immediately, invalidate active role assignment while preserving history, block new authentication and protected operations, and retain ticket history/audit. Reactivation is explicit, requires a fresh role assignment and security verification, and may require MFA re-enrollment.

### 3.4 Password and email changes

- Self-service email change and administrator-initiated email change are both allowed. Verify the new address; keep the old address active until verification. Agent-initiated change requires recent password+MFA. An administrator cannot silently replace an email.
- Password change requires current password+MFA and revokes all sessions, including the current session.
- Support Administrator may initiate a single-use reset link; the agent chooses the password. Administrators never set or learn passwords.
- Password reset link expires after 15 minutes, is single-use, and revokes all refresh sessions.
- Selected password policy: minimum 12 characters; allow spaces/passphrases; uppercase, lowercase, digit and special character; reject common/compromised passwords; prevent reuse of last five; no forced periodic rotation; change after compromise or administrative recovery.
- Before implementation, review the composition rule against current NIST guidance and platform capabilities. Any policy change must be recorded explicitly.

## 4. MFA

MFA is mandatory for every Support Agent, including Support Administrators. Use TOTP authenticator applications; no email OTP fallback and no trusted-device bypass.

TOTP configuration: RFC 6238, HMAC-SHA1, six digits, 30-second interval, accept current interval ±1 for clock drift, prevent reuse, server UTC authoritative. Encrypt TOTP secrets at rest and never log/expose them.

Enrollment is self-service over authenticated HTTPS. Show QR/secret once, never by email. Pending secret expires after 10 minutes. Require one valid TOTP confirmation, then generate ten cryptographically secure single-use recovery codes, show once and require acknowledgement. Store recovery-code hashes only. Abandoned enrollment invalidates the pending secret; restart with a new secret. No normal Support API access before enrollment completes.

Five consecutive invalid MFA attempts cause a 15-minute MFA lockout; successful MFA resets the counter. Apply account/IP rate limits; no permanent lockout solely for MFA failures. Recovery-code use consumes the code, revokes all sessions, requires fresh password+MFA login, new TOTP enrollment and ten new recovery codes before normal API access. Regeneration invalidates all previous codes.

### 4.1 Assisted MFA recovery

- Ordinary agent: one active Support Administrator approval.
- Support Administrator: two different active Support Administrators.
- Approvers perform fresh password+MFA; requester cannot approve own request.
- Independently verify identity using a pre-registered HR/manager/authorized contact. Manual verification is an exception and records verifier, time and method.
- Request expires after 24 hours; pending approvals are invalidated while audit history remains.
- If two eligible approvers are unavailable, use the separate emergency operational recovery process; do not weaken the approval rule.
- Approved recovery issues a 15-minute, single-use restricted token for MFA re-enrollment only.
- Store only token hash; bind to agent/request and initiating browser using a separate random browser-binding secret stored as a hash and delivered in a Secure, HttpOnly, SameSite cookie.
- Five failed token/binding validations invalidate the token and require a new request/approval.
- Completion revokes token and binding, generates new recovery codes and requires a fresh normal password+MFA login.
- Notify agent and designated Support Administrators; notifications contain no secrets.

## 5. Sessions and browser security

- JWT access token: 10 minutes.
- Absolute session lifetime: 8 hours.
- Idle timeout: 30 minutes, enforced server-side using meaningful activity.
- Refresh does not extend absolute lifetime and does not count as meaningful activity.
- Opaque random rotating refresh tokens; store hashes only.
- Session records include session/family IDs, identity user, issue/expiry/consumption/revocation, device/IP metadata, last meaningful activity and absolute expiry.
- Multiple concurrent sessions are allowed. Agents can view/revoke their sessions; Support Administrators can revoke all sessions for an agent.
- Logout, deactivation, password reset/change and recovery revoke relevant sessions.
- Refresh reuse outside a narrowly scoped legitimate retry revokes the affected token family, requires fresh password+MFA, and is audited/notified. Unrelated sessions remain active.
- Client uses single-flight refresh. Server rotation is atomic. Any idempotent retry must be narrowly time-bound and bound to the same session/request context; different-context reuse is compromise.

Browser storage and cookies:
- Access token in memory only; never localStorage/sessionStorage.
- Refresh cookie named __Secure-SupportRefresh; Secure, HttpOnly, SameSite=Lax, host-only, no Domain, Path /api/auth/support. Cookie Path is not an authorization boundary.
- Organization and Support refresh cookies are distinct and independently validated.
- Synchronizer CSRF token is random, session-associated, stored server-side as a hash, delivered through protected HTTPS, held in Angular memory and sent in a custom header.
- Rotate CSRF token after successful refresh and reject prior token. Validate Origin against explicit allowlist for cookie-authenticated refresh/logout. No wildcard credentialed CORS.

## 6. Authorization

Initial permission catalog:
- ticket.view.assigned
- ticket.view.all
- ticket.create
- ticket.reply
- ticket.assign
- ticket.change_priority
- ticket.change_status
- ticket.close
- agent.view
- agent.manage
- role.view
- role.configure
- support_plan.view
- support_plan.manage
- support_assignment.view
- support_assignment.manage

Before endpoint implementation, approve a role-to-permission matrix and resource-scope rules, especially assigned-vs-all ticket access, assignment boundaries and customer-originated actions.

Guardrails:
- agent.manage and role.configure are SupportAdministrator-only.
- SupportAdministrator role cannot be deleted or renamed; protected minimum permissions cannot be removed.
- Only an existing Support Administrator may assign/revoke SupportAdministrator.
- Cannot remove the last active Support Administrator or self-remove the last admin access.
- Backend is authoritative; Angular button visibility is not security.
- No privilege inferred from email, organization role or client-supplied claims.
- SupportAdministrator cannot administer subscriptions, entitlements, tenant databases or general platform configuration.

## 7. Routes, schemes and frontend hardening

Dedicated route groups:
- Organization auth: /api/auth/organization/*
- Support auth: /api/auth/support/*
- Support operations: /api/support/*
- Organization operations: /api/organization/*

Explicitly require the correct authentication scheme per route group; no ambiguous fallback. Separate issuer, audience, signing credentials, cookie, session validation and CSRF state. A Support token must not authenticate organization routes or vice versa.

Deploy same-origin reverse proxy, e.g. https://worksphere.com and https://worksphere.com/api.

Use Angular security defaults, strict nonce-based CSP, a fresh nonce per HTML response, no unsafe-inline/eval and no unreviewed third-party scripts. Start CSP report-only, tune, then enforce. Centralize sanitized CSP reports; retain detailed telemetry 90 days. CSP reporting is unauthenticated browser telemetry, not a Support endpoint. Validate content type/shape, request size and rate; sanitize URL data; never execute report contents; store separately from business AuditLogs; do not assume Origin is always present.

HTTP header baseline: HTTPS redirect, carefully rolled-out HSTS, nosniff, strict-origin-when-cross-origin referrer policy, X-Frame-Options DENY, CSP frame-ancestors 'none', least-permissive Permissions-Policy. Enable HSTS includeSubDomains/preload only after subdomains are validated. Development may use report-only CSP; Testing runs automated checks; Staging mirrors Production; Production enforces CSP, HSTS, cookies and headers. Ordinary configuration must not weaken Production.

## 8. Email, audit and outbox

Use centralized notification/email service with durable outbox and provider abstraction. SupportIdentity creates tokens; notification service delivers them. Protect token-bearing payloads; never log raw tokens; remove protected token payload after delivery/expiry as workflow permits.

Record significant security events through Audit module via application contracts and module-owned transactional outbox. SupportIdentity owns its outbox; state change and event are atomic where they share a transaction; consumers are idempotent. Audit login success/failure, logout, session revocation, invitation lifecycle, password/email changes, MFA events/recovery, role/permission changes, agent activation/deactivation, bootstrap and automation. Unknown-identity login failure uses System actor and must not disclose raw identifier. Never log passwords, hashes, tokens, TOTP secrets, recovery codes, signing keys or credentials.

## 9. Key management

Use dedicated SupportIdentity Azure Key Vault. Envelope-encrypt TOTP secrets before SQL storage; Key Vault protects key-encryption key and data-encryption keys protect TOTP data. Use Managed Identity, no keys in source/config. SupportIdentity gets least-privilege cryptographic-use rights; key administration is separate. Support Administrators and developers have no direct production key access.

Use versioned keys and scheduled annual rotation; retain old versions until migration is verified; re-encrypt under controlled process; rotate immediately on suspected compromise. Key Vault outage fails closed for operations requiring cryptographic use; bounded retries, timeout/circuit breaker and alert; no MFA bypass. Enable soft delete, purge protection, restricted deletion, supported backup/recovery, recovery tests and monitoring.

## 10. Bootstrap and emergency operations

First Support Administrator: controlled one-time command through protected Azure DevOps pipeline; verify email; create SupportAgent and pending Identity account; assign protected SupportAdministrator; require password setup/email verification/MFA; idempotent; prevent repeat; no embedded secrets; durable audit.

Emergency recovery is a separate command and is limited to recovery of an existing Support Administrator. It cannot create administrators, change roles/permissions, reset other agents' passwords or modify subscription/tenant state. Require two-person approval, individual corporate identities with MFA, no shared accounts, requester cannot approve, authorized infrastructure/security operators, protected pipeline, managed/workload identity and no secrets in logs. Record incident/reason/scope/approval durably before state change; fail closed if required evidence cannot be recorded. Revoke sessions and old MFA, independently verify identity, require fresh MFA. Initial bootstrap and emergency recovery are distinct operations.

## 11. Security operations baseline

- Vulnerability remediation targets: Critical 24h, High 7d, Medium 30d, Low 90d (internal targets).
- Dedicated incident response function: Security Lead, Engineering Lead, Infrastructure Lead, Support Lead, Management Representative; one accountable incident owner.
- Risk-based customer notification; Security prepares, Legal/Compliance reviews, Management approves major communications, Support distributes; legal deadlines take precedence.
- Evidence repository is centralized, append-only, restricted, timestamped, integrity-checked and access-logged. Retention: authentication/security events 1 year; incident investigations 3 years after closure; critical evidence 5 years; CSP 90 days; approvals/notifications 3 years; legal hold until release.
- Use immutable Azure storage/time-based retention/legal hold, separate admin access, versioning, independent backups, hashes, monitoring and restore tests.
- Central SIEM (Microsoft Sentinel with Azure Monitor/Log Analytics considered); SIEM is not the owner of business identity/audit data.
- Alert targets: Critical 15m, High 1h, Medium 1 business day, Low 5 business days.
- Detect repeated login/MFA failures, unusual device/location/time, replay, credential/role changes and unusual ticket/data access. Do not auto-block solely on IP/location.
- Security automation uses dedicated least-privilege identity, approved action registry, scoped actions, audit, rate limits, tests and kill switch; never direct DB writes.
- Tier 1 automatic: alerts, rate limiting, temporary session revocation. Tier 2 high-confidence: suspend one compromised agent. Tier 3 human approval: mass suspension, permission changes, production signing-key rotation, disabling authentication.
- Version-control and peer-review automation rules; simulate, stage, Security Lead production approval, gradual rollout, monitoring and rollback.
- Emergency automation change: Security Lead + second approver, protected pipeline, reason/scope/impact, essential tests, validation, full review within 24h.
- Kill switch: Security Lead with fresh MFA; second approver restores. Stops new automated actions, not authentication/manual response. Preserve queues/evidence.
- Reactivation requires root-cause review, simulation, independent approval and staged rollout.
- Dedicated simulation uses synthetic identities/data; no destructive production tests.
- Independent penetration test before first production, annually and after major auth/security changes. Full platform scope, written rules of engagement and explicit infrastructure authorization.
- Critical/High findings independently retested; Medium/Low risk-based verification. Accepted risks require management approval, owner, expiry and review date.
- CI/CD includes auth, authorization, MFA/session, CSRF/CSP/header/XSS, dependency, secret and SAST checks. Critical failures block merge/deploy; exceptions documented and security-approved.

## 12. Approval and implementation gates

Before Support endpoints are implemented, complete role-permission matrix, ticket resource scopes, detailed data models/constraints, threat models, key recovery runbooks, outbox event contracts, automated security tests and independent security review.

This document does not define general Platform Administrator identity, does not authorize protected subscription/entitlement admin endpoints, and does not claim controls are implemented, tested, deployed or legally compliant.
