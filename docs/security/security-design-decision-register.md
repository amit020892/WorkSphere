# WorkSphere — Security Design Decision Register

**Version:** 1.0  
**Status:** Consolidated record of decisions from Steps 1–130; formal approval and implementation verification are separate.

This index records the option selected and the resulting decision. The detailed architecture and policy documents take precedence for implementation detail.

## 1. Support Agent identity and authorization — Steps 1–40

| Step | Topic | Choice | Decision |
|---:|---|:---:|---|
| 1 | Authentication provider | B | WorkSphere-managed Support Accounts |
| 2 | Authentication framework | A | ASP.NET Core Identity in SupportIdentity module |
| 3 | Authorization model | A | RBAC with granular permissions |
| 4 | Initial administrator bootstrap | A | Controlled one-time trusted deployment command |
| 5 | Emergency recovery | A | Controlled one-time recovery command; no embedded secrets |
| 6 | Agent account management | A | Support Administrators invite, assign roles and deactivate |
| 7 | MFA | A | Mandatory TOTP for every Support Agent |
| 8 | Identity mapping | A | Support-owned unique one-to-one mapping |
| 9 | Provisioning | A | Orchestrated, retryable, idempotent with recovery |
| 10 | Token/session | A | 10-minute JWT; rotating refresh token; 8-hour max session |
| 11 | Browser storage | A | Access token memory; Secure HttpOnly SameSite refresh cookie |
| 12 | Deactivation | A | Immediate server-side enforcement and session revocation |
| 13 | Authorization ownership | A | Support owns RBAC; SupportIdentity owns authentication |
| 14 | Roles | A | Fixed Agent, Supervisor, Administrator roles |
| 15 | Permission assignment | A | Role-only; one role per agent; no overrides |
| 16 | API enforcement | A | ASP.NET Core policy authorization |
| 17 | Permission freshness | A | Current permission checked on protected operations |
| 18 | Permission catalog | A | Granular ticket, agent, role, plan and assignment permissions |
| 19 | Admin guardrails | A | Protected SupportAdministrator role and last-admin safeguards |
| 20 | Login protection | A | Identity lockout: 5 failures/15 min; IP limits; generic errors |
| 21 | Password recovery | A | 15-minute single-use email reset; revoke sessions |
| 22 | MFA recovery | A | Recovery codes and controlled assisted recovery |
| 23 | Security audit | A | Audit module via module-owned outbox |
| 24 | Account lifecycle | A | Soft deactivation; preserve history |
| 25 | Login identifier | A | Verified normalized email-only login |
| 26 | Data storage | A | Same Control Plane DB; separate SupportIdentity schema/DbContext |
| 27 | API integration | A | Separate JWT schemes in one modular-monolith API |
| 28 | Permission loading | A | Cache abstraction; DB-backed initially; reliable invalidation |
| 29 | Authentication email | A | Central notification service with durable outbox |
| 30 | Session expiry | A | 8-hour absolute; 30-minute idle |
| 31 | Concurrent sessions | A | Multiple individually managed sessions |
| 32 | Profile ownership | A | Support profile; SupportIdentity login/security data |
| 33 | Email change | C | Self-service or admin initiated; verify new address; old remains until verified |
| 34 | Password change | A | Current password+MFA; revoke all sessions |
| 35 | Admin password reset | A | Admin triggers link; agent chooses password |
| 36 | Password policy | A | 12-char min, composition, blocklist, last-five history, no periodic forced change |
| 37 | Invitation expiry | A | 24-hour single-use invitation; email/password/MFA activation |
| 38 | Invitation resend | C | Agent request or admin resend; generic/rate-limited |
| 39 | Invitation token | A | Random token; hash stored; single-use |
| 40 | Invitation revocation | B | Admin revoke or invitee decline; invalidate token; preserve history |

## 2. Support Agent identity and authorization — Steps 41–80

| Step | Topic | Choice | Decision |
|---:|---|:---:|---|
| 41 | Declined invitation reissue | A | Explicit fresh invite without duplicate records |
| 42 | Identity account timing | A | Disabled pending account at invitation |
| 43 | Pending account cleanup | A | Retain 30 days, then clean unused auth data; preserve Support history |
| 44 | Trusted MFA devices | A | MFA every new login; no bypass |
| 45 | MFA failures | A | 5 consecutive failures; 15-minute lockout |
| 46 | TOTP clock drift | A | Current 30-second interval ±1; prevent reuse |
| 47 | Recovery codes | A | 10 single-use codes; hashes only |
| 48 | Recovery-code use | A | Consume, revoke sessions, re-enroll TOTP and fresh login |
| 49 | Assisted recovery approval | C | One admin for agent; two different admins for Support Admin |
| 50 | Recovery expiry | A | 24 hours; invalidate pending approvals |
| 51 | Identity verification | A | Independent HR/manager/contact verification; documented manual exception |
| 52 | Recovery initiation | C | Self-service and controlled manual initiation; no bypass |
| 53 | Recovery completion | A | 15-minute restricted re-enrollment token |
| 54 | Recovery token storage | A | Hash only; bind to agent and request |
| 55 | Browser binding | A | Separate random browser secret; secure HttpOnly cookie; hash stored |
| 56 | Attempt limit | A | 5 failed validations invalidate token |
| 57 | Notifications | A | Notify agent/admins; no secrets; durable delivery |
| 58 | TOTP configuration | A | RFC 6238, HMAC-SHA1, 6 digits, 30 seconds, ±1 |
| 59 | Secret encryption | A | Key Vault envelope encryption |
| 60 | Key rotation | A | Versioned annual rotation; immediate if compromise |
| 61 | Key Vault outage | A | Fail closed; no MFA bypass |
| 62 | Key Vault recovery | A | Soft delete, purge protection, restricted deletion and tested recovery |
| 63 | Key Vault isolation | A | Dedicated SupportIdentity vault |
| 64 | Key Vault access | A | Azure RBAC least privilege; separate key administration |
| 65 | MFA enrollment | A | Self-service; pending secret 10 minutes |
| 66 | Enrollment confirmation | A | One valid TOTP then recovery codes |
| 67 | Abandoned enrollment | A | Expire at 10 minutes; invalidate secret |
| 68 | Step-up auth | A | Fresh password+MFA for sensitive operations; 5-minute freshness |
| 69 | Step-up enforcement | A | Server-side session-bound timestamp |
| 70 | Step-up reuse | A | Fixed 5-minute window; no extension |
| 71 | First Support Admin | A | One-time deployment bootstrap |
| 72 | Additional Support Admin | A | Existing admin approval, fresh auth, reason and audit |
| 73 | Last-admin loss | A | Separate recovery command |
| 74 | Emergency approval | A | Two-person operational approval |
| 75 | Operator verification | A | Individual corporate identity+MFA; no shared accounts |
| 76 | Emergency execution | A | Protected Azure DevOps pipeline and managed/workload identity |
| 77 | Emergency scope | A | Existing admin recovery only |
| 78 | Audit failure | A | Fail closed until durable evidence exists |
| 79 | Refresh reuse | A | Revoke affected token family; reauthenticate; audit/notify |
| 80 | Concurrent refresh | A | Atomic rotation; single-flight; narrowly bound retry |

## 3. Support Agent identity and authorization — Steps 81–120

| Step | Topic | Choice | Decision |
|---:|---|:---:|---|
| 81 | CSRF | A | Synchronizer token, Origin validation, secure cookies |
| 82 | CSRF pattern | A | Session-associated random token; hash server-side; memory/header |
| 83 | CSRF rotation | A | Rotate after successful refresh; reject old token |
| 84 | Deployment topology | C | Same-origin reverse proxy /api |
| 85 | Cookie separation | A | Distinct Organization and Support refresh cookies |
| 86 | Route isolation | A | Separate organization auth, Support auth, Support and organization routes |
| 87 | Support cookie path | A | __Secure-SupportRefresh; Path /api/auth/support |
| 88 | Cookie domain | A | Host-only; no Domain attribute |
| 89 | XSS | A | Strict CSP and Angular protections; no unsafe-inline/eval |
| 90 | CSP | A | Nonce-based strict policy |
| 91 | CSP monitoring | A | Report-only rollout then enforce; sanitize |
| 92 | CSP retention | A | 90 days detailed reports |
| 93 | CSP endpoint | A | Unauthenticated telemetry; validate, limit and isolate |
| 94 | HTTP headers | A | HSTS rollout, nosniff, strict referrer, frame denial, restrictive Permissions-Policy |
| 95 | Environment config | A | Baseline all environments; production-equivalent staging |
| 96 | CI/CD security | A | Auth/MFA/session/CSRF/CSP/XSS/dependency/secret/SAST tests |
| 97 | Vulnerability remediation | A | Critical 24h; High 7d; Medium 30d; Low 90d internal targets |
| 98 | Incident response | A | Detect, contain, investigate, recover, review |
| 99 | Response ownership | A | Dedicated Security, Engineering, Infrastructure, Support, Management function |
| 100 | Customer notice | A | Risk-based notification |
| 101 | Notice approval | A | Security prepares; Legal reviews; Management approves major; Support sends |
| 102 | Evidence | A | Central tamper-resistant append-only repository |
| 103 | Evidence retention | A | Security 1y; investigations 3y; critical 5y; CSP 90d; approvals 3y |
| 104 | Tamper protection | A | Immutable Azure storage, legal hold, versioning, backup, hashes |
| 105 | SIEM | A | Central SIEM; Sentinel/Azure Monitor considered |
| 106 | Alert escalation | A | Critical 15m; High 1h; Medium 1 business day; Low 5 business days |
| 107 | Suspicious behavior | A | Correlated signals; no auto-block solely by IP/location |
| 108 | Automated response | A | Narrow protective actions; human approval for high-impact |
| 109 | Automation identity | A | Dedicated least privilege, approved action registry |
| 110 | Automation deployment | A | Versioned, reviewed, simulated, staged and approved |
| 111 | Emergency automation | A | Security Lead+second approver; protected pipeline; review within 24h |
| 112 | Action tiers | A | Tier 1 automatic; Tier 2 high-confidence; Tier 3 human approval |
| 113 | Kill switch | A | Security Lead activates with MFA; second approver restores |
| 114 | Automation recovery | A | Root cause, simulation, independent approval, staged rollout |
| 115 | Automation testing | A | Dedicated synthetic simulation; no destructive production tests |
| 116 | Pen testing | A | Before production, annually, after major security change |
| 117 | Pen-test scope | A | Full platform with explicit rules of engagement |
| 118 | Finding closure | A | Critical/High independent retest; risk-based lower severity verification |
| 119 | Disclosure programme | A | Responsible disclosure; no monetary bounty initially |
| 120 | Reporting channel | A | Dedicated channel separate from Support/auth; anonymous reports allowed |

## 4. Vulnerability disclosure — Steps 121–130

| Step | Topic | Choice | Decision |
|---:|---|:---:|---|
| 121 | Confidential report storage | A | Restricted dedicated security disclosure repository |
| 122 | Triage ownership | A | Security Incident Response owns triage; Security Lead accountable |
| 123 | Disclosure authority | A | Security Lead coordinates affected teams and researcher |
| 124 | Disclosure timeline | A | 90-calendar-day default; documented extension/urgent exception |
| 125 | Researcher rewards | A | No monetary bounty in Version 1; optional recognition with consent |
| 126 | Testing scope | A | Explicit non-destructive testing on listed WorkSphere-owned assets |
| 127 | Out-of-scope reports | A | Acknowledge/classify/redirect; investigate WorkSphere impact separately |
| 128 | Anonymous reporting | A | Anonymous initial reports allowed; verified email for confidential follow-up |
| 129 | Abuse protection | A | Layered rate limits, conditional bot challenge, validation, scanning, monitoring |
| 130 | Report retention | A | Active as needed; closed 3 years; spam 90 days; incident evidence per incident policy |

## 5. Cross-document gates

- Formal architecture/security approval of Support Agent Identity and Authorization Design.
- Complete role-to-permission matrix and ticket resource scope rules.
- Complete session, invitation, MFA, recovery and mapping data models.
- Approve threat models, key recovery and operational runbooks.
- Legal/Compliance and Management approval before public disclosure policy publication.
- Verify the proposed security contact address and reporting coverage.
- Implement controls, automated tests and independent security assessments.
- Keep Platform Administrator identity/authorization separate.

## 6. Decision integrity

Previously selected non-A choices are preserved: Step 1 Option B; Steps 33, 38, 49, 52 and 84 Option C; Step 40 Option B. Step 130 and the remaining unconfirmed vulnerability disclosure choices were accepted as recommended Option A. Revise this register whenever a decision is formally changed.
