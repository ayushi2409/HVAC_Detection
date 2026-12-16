# Feature Specification: Identity & Access Modernization for nClarity

**Feature Branch**: `006-identity-access-modernization`  
**Created**: 2026-06-25  
**Status**: Draft  
**Ticket**: DEV-460  
**Input**: User description: "Identity & Access Modernization for nClarity (DEV-460) — replace shared support accounts with delegated support access, move staff to company identity with group-based permissions, move customers to a managed customer identity service with modern login and MFA, replace the mobile app's in-app password form with secure sign-in, and migrate all existing credentials with a fallback window."

## Overview

nClarity's sign-in today has three structural weaknesses: support staff act inside customer data through shared "fake" customer accounts (non-attributable, never consented to, and not cleaned up when staff leave); staff and customers authenticate with passwords nClarity stores itself, without multi-factor authentication or central offboarding; and the mobile app collects raw passwords in-app and stores the session insecurely. This feature modernizes sign-in and support access so that access is **secure, attributable, revocable, and consistent** across the customer Dashboard, the internal Operations console, and the mobile app — without removing support's ability to help customers.

## Clarifications

### Session 2026-06-26

- Q: How should the rollout treat existing customers in US1 (transition friction)? → A: The migration MUST be frictionless — existing customers are pre-provisioned and onboarded with the least possible effort and are never blocked or forced to manually re-register (see FR-031, US1 scenario 6).
- Q: For the mobile customer sign-in (US2), does the app stop collecting passwords? → A: nClarity never *stores* the customer password. **(Mechanism superseded 2026-06-26 — see the react-native-app-auth / WorkOS-hosted decision below: in v3 the password is entered on the WorkOS-hosted login page, not an in-app form, so the app never handles it at all.)**
- Q: Should US5 (migration) be done before US1 (customer identity)? → A: No strict reorder. US1 is the technical prerequisite — you cannot migrate users into an identity service that does not yet exist. But because this is a migration with essentially no net-new customers at cutover, US5 is the *activation* of US1 for the existing base, so US5 is **elevated to be co-planned and co-delivered with US1** rather than sequenced last.
- Q: On session / delegated-session expiry, what happens to requests already in flight? → A: Requests already in flight to the API are allowed to complete; only **new** requests issued after expiry are rejected.
- Q: Which mobile app(s) receive the new secure sign-in? → A: **Build v3 only.** The existing, unsupported v2 app is frozen: it keeps legacy password authentication during the fallback window, after which its legacy auth is retired server-side and v2 users are driven to install v3. No engineering effort is spent retrofitting v2.
- Q: How do staff without an @nclarity.com identity (external contractors on other domains) get governed access? → A: Provision them **managed nClarity identities** in the company Google Workspace / Cloud Identity, placed in the appropriate groups — one governance model, so group-membership-based access and minute-level revocation apply to external staff exactly as they do to employees.
- Q: Is per-customer *required-consent* for support access (formerly FR-020) in scope? → A: No — **deferred** from this phase. Notify-only transparency is the only support-access transparency mode this phase delivers.
- Q: The director said v3 is the plan but "we could transition with v2 if needed" — does that change the v3-only decision? → A: No, **v3-only stands**. The v2 contingency is handled by **extending the fallback window** (v2 keeps working on legacy auth) plus a **go/no-go checkpoint tied to v3 readiness/adoption**, *not* by building the new authentication into v2. Note the distinction: v2 already keeps *working* during the transition via legacy auth (FR-009), so "support v2" would only mean building the new WorkOS auth into a retiring app — which doubles the work and blocks the cutover on a v2 release. Retrofitting v2 remains out of plan unless the checkpoint explicitly decides otherwise.
- Q: Is the current FR-006 "in-app email/password form" the best customer auth shape, given the mobile team's react-native-app-auth spike and vendor-lock-in concerns? → A: No — **adopt Option B**. The v3 app uses **react-native-app-auth** (OAuth 2.0 Authorization Code + PKCE) to authenticate customers against the **WorkOS-hosted AuthKit page (email/password only, no social)**, via a **backend-for-frontend** exchange: the app sends the returned authorization code to the nClarity backend, which holds the WorkOS key, completes the token exchange, and mints the existing nClarity session JWT. The app never handles or stores the raw password. The **same react-native-app-auth mechanism** serves the staff path (Google Workspace OIDC) from a **second button on the same login screen** — one device-side mechanism for both, differing only by identity provider. Rationale: matches the team's proven spike, is standards-based (OIDC) so WorkOS stays a swappable adapter behind a backend-minted session (low lock-in), and is more secure than a native form (the password never enters the app process). WorkOS has no React Native SDK and none is needed — AuthKit is OAuth-standard and react-native-app-auth is the device client.
- Q: Should the web Dashboard customer sign-in use the WorkOS hosted page or its own UI? → A: **Option B — build nClarity's own UI** (self-hosted) for the **web Dashboard**, calling the WorkOS User Management API **server-side** (backend-mediated): the Dashboard renders its own email/password screen in nClarity's design system, posts to the nClarity backend, which calls WorkOS and mints the nClarity session — the raw password transits only the nClarity server and is never stored. This deliberately differs from **mobile v3** (WorkOS **hosted** page via react-native-app-auth, FR-006): native apps avoid the app ever touching the password via the hosted/PKCE flow, while web takes full design-system control via a custom UI. Both surfaces use the **same WorkOS identity** and mint the **same nClarity session** — FR-028 holds at the identity/session layer; only the sign-in UI mechanism differs by surface. (WorkOS confirms only two modes — hosted redirect or build-your-own via the API; there is no embeddable AuthKit UI component.)

### Session 2026-07-01

- Q: Should this feature ship the production `mobile-app` (v3) UI, or just the backend foundation for mobile sign-in? → A: **Backend foundation only, this phase.** Build and validate the mobile-exchange endpoint and both identity-provider adapters end-to-end against a throwaway/sample OAuth client outside the production `mobile-app` codebase. The v3 app's actual UI integration — sign-in screen, on-device secure session storage, Android/iOS redirect-scheme registration — is **deferred to a separate, later ticket**. `mobile-app` is not an affected repo for this feature (see FR-006/FR-007/FR-008/FR-032, User Story 2, and Assumptions).

## User Scenarios & Testing *(mandatory)*

> **Priority rationale.** P1 is the foundation every other surface depends on (a managed customer identity that removes stored passwords). P2 is the mobile app — the most urgent *business* driver — which consumes that identity. P3 establishes named staff identity and role-based permissions, which is a prerequisite for attributable support access. P4 is the delegated-support capability that replaces shared accounts (the *highest-risk* flaw the project most wants to eliminate, sequenced after named staff identity exists). P5 is the credential migration and cutover that carries existing users across with no lockouts.
>
> **Note (clarified 2026-06-26):** Because this is a migration with essentially no net-new customers at cutover, **P5 (migration/cutover) is co-planned and co-delivered with P1**, not sequenced last — P1 builds the customer-identity capability and P5 activates it for the existing customer base. The P-numbers reflect build dependency, not a hard delivery sequence between P1 and P5.

### User Story 1 - Customer modern sign-in without nClarity-stored passwords (Priority: P1)

A customer or their field staff signs in to the Dashboard (and later the mobile app) using a modern, secure login — email and password — backed by nClarity's managed customer identity service. Multi-factor authentication is available to those who want stronger protection. nClarity no longer keeps raw customer passwords in its own database.

**Why this priority**: This is the identity foundation that every customer-facing surface depends on, and on its own it satisfies the "no raw customer passwords stored" success criterion and adds MFA. Shippable independently on the Dashboard before any other surface changes.

**Independent Test**: A customer signs in to the Dashboard through the managed customer identity service, optionally enrolls in MFA, completes a password reset, and confirms access to their data — with no nClarity-stored password involved.

**Acceptance Scenarios**:

1. **Given** a provisioned customer account, **When** the customer signs in with email and password, **Then** they are authenticated through the customer identity service and reach the Dashboard.
2. **Given** a signed-in customer, **When** they enable multi-factor authentication, **Then** subsequent sign-ins require the second factor.
3. **Given** a customer who forgot their password, **When** they use the recovery flow, **Then** they reset it through the identity service without any nClarity-stored password being read or written.
4. **Given** the customer identity service is the system of record, **When** any customer authenticates, **Then** no raw customer password is stored in nClarity's own database.
5. **Given** a customer attempts to sign in, **When** they look for a "Sign in with Google"/social option, **Then** none is offered — email and password only.
6. **Given** an existing customer at cutover, **When** the migration runs, **Then** they are pre-provisioned and can reach the Dashboard with minimal steps (no manual re-registration) and are never locked out during the transition.

---

### User Story 2 - Secure mobile sign-in (Priority: P2)

The new mobile app (**v3**) will provide secure sign-in: customers via **react-native-app-auth** (OAuth Authorization Code + PKCE) against WorkOS's **hosted** email/password page (no social), with a **backend-for-frontend** exchange returning the nClarity session token so the app never handles the raw password; staff via the same mechanism against their company Google identity from a second button on the same screen; sessions stored securely on-device. **This phase delivers the backend foundation only** — the mobile-exchange endpoint and both identity-provider adapters, proven end-to-end against a throwaway/sample OAuth client outside the production `mobile-app` codebase (clarified 2026-07-01). **Deferred to a separate, later ticket**: the actual v3 app UI integration (sign-in screen, on-device secure session storage, Android/iOS redirect configuration). The **legacy v2 app is frozen** and keeps working on legacy authentication through the fallback window regardless of when the v3 UI ships; no new sign-in work is added to v2.

**Why this priority**: The mobile app is the most urgent business driver for this work, so its backend foundation is built and proven correct early, ahead of the (separately ticketed) app work. It depends on the P1 customer identity (and, for the staff path, on P3 staff identity), so it is sequenced second, but it must not be blocked by Dashboard or Operations work beyond those identity dependencies.

**Independent Test**: Using a throwaway/sample OAuth client standing in for the v3 app (not the production mobile app), a simulated customer sign-in authenticates on the WorkOS-hosted page (the password never entering the client) and exchanges the returned authorization code via the backend for a session; a simulated staff sign-in authenticates via the company Google identity from the same client — both prove the backend contract end-to-end with no production mobile-app code required.

**Acceptance Scenarios**:

1. **Given** a throwaway/sample OAuth client standing in for the v3 app, **When** it drives a customer sign-in, **Then** it is redirected to the WorkOS-hosted login (email/password only); on success the backend exchanges the returned authorization code for a session token, and the raw password is never handled by the client, persisted anywhere, or stored in nClarity's systems.
2. **Given** a throwaway/sample OAuth client, **When** it drives a staff sign-in, **Then** it authenticates via the company Google identity (not a customer email/password form) and receives a valid nClarity session.
3. **Given** a device with the legacy v2 app installed, **When** the user signs in during the fallback window, **Then** authentication still succeeds via legacy auth — independent of whether the v3 UI has shipped.
4. **[DEFERRED — separate later ticket]** On-device secure session storage and the actual v3 sign-in screen: verified when the production `mobile-app` UI work is ticketed and built, not in this feature.

---

### User Story 3 - Staff sign-in with company identity and role-based permissions (Priority: P3)

nClarity staff sign in to the Operations console (and the staff path on mobile) with their company nClarity identity. Whether a person can access Operations, and what they are allowed to do, are both governed by their company group membership. Removing someone from the company directory or from a group revokes their access within minutes. Role-appropriate permissions are enforced — replacing today's behavior where every internal user effectively has full access.

**Why this priority**: Named, group-governed staff identity is the prerequisite for attributable support access (P4) and central offboarding. It also removes nClarity-stored staff passwords and enforces least privilege internally.

**Independent Test**: A staff member signs in to Operations with their company identity; their permitted actions match their group; an administrator removes them from the directory/group and within minutes the staff member can no longer access Operations.

**Acceptance Scenarios**:

1. **Given** a staff member with a company identity in an authorized group, **When** they sign in to Operations, **Then** they are admitted and see only the actions their group permits.
2. **Given** a staff member not in any authorized group, **When** they attempt to sign in to Operations, **Then** access is denied.
3. **Given** a staff member is removed from the directory or from an authorizing group, **When** the change propagates, **Then** their Operations and mobile-staff access is revoked within minutes.
4. **Given** a staff member in a limited-permission group, **When** they attempt an action outside their role, **Then** the action is blocked.
5. **Given** staff authenticate via the company identity, **When** any staff member signs in, **Then** no nClarity-stored staff password is involved.
6. **Given** an external contractor without an @nclarity.com identity, **When** they are given a managed nClarity identity and placed in a group, **Then** they sign in and are governed exactly like an employee — and removal from the directory/group revokes their access within minutes.

---

### User Story 4 - Delegated support access replacing shared accounts (Priority: P4)

A support staffer who needs to act inside a customer's account starts a **time-limited delegated session** acting on behalf of a specific customer user, able to do only what that user could do. Starting a session requires a reason. The customer is notified by default and can see a record of who accessed their account, when, and why; customers who want stricter control can require explicit consent before a session begins. Every action is attributed to the individual staffer — never to a generic "support" identity. The session expires automatically, and no shared or standing support accounts remain.

**Why this priority**: Eliminating shared support accounts is the highest-risk flaw this project targets. It is sequenced after P3 because attribution to a named individual requires company-identity staff sign-in to exist first.

**Independent Test**: A support staffer signs in as themselves, starts a delegated session against a chosen customer user with a stated reason, performs an action that is logged under their name, the session auto-expires, the customer receives a notification and can view the session record — and no shared customer credentials are used anywhere.

**Acceptance Scenarios**:

1. **Given** an authenticated support staffer, **When** they start a delegated session for a specific customer user, **Then** they must supply a reason and the session is created with an automatic expiry.
2. **Given** an active delegated session, **When** the staffer performs actions, **Then** each action is attributed to the named individual staffer and is constrained to what the target customer user is permitted to do.
3. **Given** a customer on the default transparency setting, **When** a delegated session starts, **Then** the customer is notified and a record (who, when, why, duration) is added to a log the customer can view.
4. **Given** a customer who has opted into required consent, **When** a staffer requests a delegated session, **Then** the session does not begin until that customer grants consent.
5. **Given** a delegated session reaches its expiry, **When** the time limit passes, **Then** the session ends automatically and further actions require a new session.
6. **Given** the migration is complete, **When** auditing customer accounts, **Then** no shared or standing support accounts exist.
7. **Given** a staffer's authorizing group membership is removed mid-session, **When** the revocation propagates, **Then** the active delegated session is terminated.

---

### User Story 5 - Credential migration and cutover with a fallback window (Priority: P5)

Because the migration changes every existing user's credentials, the cutover is communicated to users and made as automated as possible. A defined fallback period lets current mobile app versions keep working until users update, so no user is locked out during the transition.

**Why this priority**: Migration is the cross-cutting carry-over that makes the new identity model real for existing users; it depends on the target identity services (P1, P3) being in place and is the last gate before legacy auth is retired.

**Independent Test**: An existing user is migrated through the automated path, receives cutover communication, signs in successfully under the new model, and a still-installed legacy mobile version continues to authenticate until the fallback window closes.

**Acceptance Scenarios**:

1. **Given** existing customer and staff users, **When** the migration runs, **Then** each user is provisioned in the appropriate identity service through an automated path with minimal manual steps.
2. **Given** the cutover date, **When** migration begins, **Then** affected users receive clear communication about what is changing and what they must do.
3. **Given** a fallback window is in effect, **When** a user on an older mobile app version signs in, **Then** authentication still succeeds until the window closes.
4. **Given** the fallback window has closed, **When** a user on a now-unsupported legacy version attempts to sign in, **Then** they are prompted to update, and no user who follows the prompts is permanently locked out.
5. **Given** the migration completes, **When** verifying nClarity's databases, **Then** raw customer and staff passwords are no longer stored and legacy password authentication is disabled after the window.

---

### Edge Cases

- **Session expiry with in-flight API requests**: When a session or delegated session reaches its time limit, requests **already in flight to the API** are allowed to complete (an already-dispatched call is not aborted mid-flight); only **new** requests issued after expiry are rejected, after which continued access requires a new session.
- **Staff offboarded during active session**: Removal from the directory/authorizing group terminates any in-progress delegated session, not just future sign-ins.
- **Consent declined or unanswered**: For required-consent customers, a request that is declined or not answered before timeout results in no session being started.
- **Notification delivery failure**: If a customer notification cannot be delivered (e.g., email bounce), the access record is still created and viewable — transparency does not depend on notification success.
- **Customer never signs in during migration window**: A user who is provisioned but never completes first sign-in before the window closes has a defined recovery path and is not silently lost.
- **Legacy v2 app after the fallback window closes**: v2 is frozen and cannot be changed, so it has no new code to render an in-app update screen. After the window, v2's legacy authentication is rejected server-side; the backend returns an explicit "unsupported version / update required" signal rather than a generic credential failure. v2 users are driven to install v3 primarily **out-of-band** (app-store update prompts + cutover communications), since v2 can only display whatever its existing error handling already supports. The requirement is that the rejection is unambiguous and paired with a working path to v3 — no user who follows the update prompt is left stuck.
- **Lost MFA factor**: A customer who loses their second factor has a recovery path that does not reintroduce nClarity-stored passwords.
- **Identity service unavailable**: When the customer or staff identity service is unreachable, surfaces present a clear, non-leaking error and do not fall back to legacy password validation.
- **Staffer privilege vs. target user privilege**: A delegated session grants only the target customer user's permissions, even if the staffer's own role differs — no privilege elevation through delegation.
- **Concurrent support sessions**: Behavior is defined when more than one staffer holds (or requests) a delegated session against the same customer account at the same time.
- **Duplicate email across populations**: An address that exists as both a customer and an nClarity staff member resolves to the correct population/sign-in path without collision.

## Requirements *(mandatory)*

### Functional Requirements

**Customer identity (P1)**

- **FR-001**: Customers and customer field staff MUST authenticate through nClarity's managed customer identity service (WorkOS). On the **web Dashboard**, nClarity presents its **own custom-built** email/password UI that posts to the nClarity backend, which calls the WorkOS API **server-side** and mints the nClarity session (the raw password transits only the nClarity server and is never stored). On **mobile v3**, the customer path uses the WorkOS **hosted** page via react-native-app-auth (FR-006). Both surfaces resolve to the same WorkOS identity and the same nClarity session.
- **FR-002**: The customer sign-in method MUST be email and password, with multi-factor authentication available for customers who choose to enable it.
- **FR-003**: The system MUST NOT offer customers social or Google-based login; email and password is the only customer sign-in method.
- **FR-004**: nClarity MUST NOT store raw customer passwords in its own databases; the customer identity service is the system of record for customer credentials.
- **FR-005**: Customers MUST be able to reset their password and recover access entirely through the customer identity service.

**Mobile (P2)**

- **FR-006**: The backend MUST expose a mobile-exchange endpoint implementing the OAuth 2.0 Authorization Code + PKCE contract for WorkOS's **hosted** login page, which presents **email and password only** (no social login): given a valid authorization code, it MUST exchange it with the customer identity service and mint the nClarity session token; given an invalid or expired code, it MUST reject without minting a session. The raw password is entered only on the hosted page and MUST NEVER be handled by the backend beyond the exchange, nor persisted anywhere. **This phase**: validated end-to-end against a throwaway/sample OAuth client (clarified 2026-07-01). **Deferred to a separate ticket**: the production v3 mobile app's UI calling this endpoint via **react-native-app-auth** (the app no longer collecting the password is a property of that future UI work, once built).
- **FR-007 [DEFERRED — separate ticket, not this phase]**: The v3 mobile app will present a single sign-in screen offering two paths — a **customer sign-in** (WorkOS hosted email/password per FR-006) and a separate **staff sign-in** action authenticating via the company Google Workspace identity (OIDC) — both via the same OAuth Authorization Code + PKCE mechanism (react-native-app-auth), differing only in identity provider; staff will not be offered the customer email/password page. This phase instead validates both paths' backend contracts (FR-006 and the staff OIDC exchange) against a throwaway/sample OAuth client, with no production UI.
- **FR-008 [DEFERRED — separate ticket, not this phase]**: The v3 mobile app will store the authenticated session in secure device storage and keep the user signed in across restarts until the session expires. Not verifiable until the production app exists.
- **FR-009**: The legacy v2 mobile app MUST continue to authenticate via legacy authentication throughout the fallback window, with no new sign-in work added to v2.
- **FR-032**: All new secure sign-in work in this phase targets the **backend foundation only** (FR-006); the v3 app's UI integration (FR-007, FR-008) is deferred to a separate ticket (clarified 2026-07-01). v2 is frozen and is retired after the fallback window (its legacy auth is disabled per FR-026), regardless of when the v3 UI ships. If v3 UI readiness or adoption puts the cutover at risk once that ticket exists, the mitigation MUST be to extend the fallback window (keeping v2 on legacy auth), evaluated at a go/no-go checkpoint tied to v3 readiness; building new authentication into v2 is explicitly not planned and would require an explicit checkpoint decision to reverse.

**Staff identity & permissions (P3)**

- **FR-010**: nClarity staff MUST authenticate to the Operations console and the mobile staff path with their company nClarity identity, with no nClarity-stored staff password.
- **FR-011**: Whether a staff member can access Operations MUST be governed by their company group membership; users in no authorized group MUST be denied.
- **FR-012**: What a staff member is allowed to do MUST be governed by their company group membership (role-appropriate permissions), replacing the current state where every internal user has effectively full access.
- **FR-013**: Removal of a staff member from the company directory or from an authorizing group MUST revoke their access within minutes.
- **FR-033**: Staff who do not have an @nclarity.com identity (e.g., external contractors on other domains) MUST be provisioned a managed nClarity identity within the company Google Workspace / Cloud Identity and governed by the same group membership as employees, so that access, role-appropriate permissions, and within-minutes revocation (FR-011–FR-013) apply to them uniformly. External staff MUST NOT retain access through their own external-domain credentials outside this managed-identity model.

**Delegated support access (P4)**

- **FR-014**: The system MUST allow an authenticated support staffer to start a time-limited delegated session acting on behalf of a specific, named customer user.
- **FR-015**: A delegated session MUST require the staffer to provide a reason before it can start.
- **FR-016**: A delegated session MUST grant only the permissions the target customer user holds — no elevation beyond that user's own access.
- **FR-017**: Every action taken during a delegated session MUST be attributed to the individual staffer (by name/identity), never to a generic or shared "support" identity.
- **FR-018**: A delegated session MUST expire automatically after its time limit, after which continued access requires a new session.
- **FR-019**: By default (notify-only transparency), the system MUST notify the affected customer when a delegated session starts and MUST record who accessed the account, when, and why in a log the customer can view.
- **FR-020 [DEFERRED — not in this phase]**: The system would support a per-customer option requiring the customer's explicit consent before a delegated session may begin. This phase delivers **notify-only transparency only** (FR-019); required-consent is deferred to a later phase. Kept here as a documented future capability, not a current requirement.
- **FR-021**: After migration, the system MUST contain no shared or standing support accounts, and support access MUST be possible only through delegated sessions.
- **FR-022**: An active delegated session MUST be terminated if the staffer's authorizing access is revoked during the session.

**Migration & cutover (P5)**

- **FR-023**: The system MUST migrate every existing customer and staff user to the new identity model through an automated path that minimizes manual steps.
- **FR-024**: The cutover MUST be communicated to affected users with clear instructions on what is changing and what they must do.
- **FR-025**: The system MUST provide a defined fallback window during which current mobile app versions continue to work, so no user is locked out during the transition.
- **FR-026**: After the fallback window closes, the system MUST disable legacy password authentication. Because the legacy v2 app cannot be updated, the backend MUST reject v2 authentication with an explicit "unsupported version / update required" signal (not a generic credential failure), and v2 users MUST be driven to install v3 via app-store update prompts and cutover communications so no user who follows the prompt is left stuck.
- **FR-027**: The system MUST provide a recovery path for users who are provisioned but do not complete first sign-in before the window closes, so no following user is permanently locked out.

**Cross-cutting**

- **FR-028**: Sign-in MUST be consistent across the Dashboard, Operations console, and mobile app (a customer or staff member uses one identity, not a separate nClarity password per surface).
- **FR-029**: Support-access session records MUST be retained and remain viewable to the affected customer after the session ends.
- **FR-030**: When an identity service is unavailable, surfaces MUST present a clear error and MUST NOT fall back to validating credentials against nClarity-stored passwords.
- **FR-031**: The customer migration MUST be frictionless: existing customers MUST be pre-provisioned into the customer identity service and onboarded with the least possible effort (no manual re-registration), and MUST NOT be blocked or locked out during the transition.
- **FR-034**: On session or delegated-session expiry, requests already in flight to the API MUST be allowed to complete; only requests initiated after expiry MUST be rejected.

### Key Entities *(include if feature involves data)*

- **Customer User**: A customer or customer field-staff principal authenticating via the managed customer identity service. Key attributes: email, MFA enrollment status, customer (organization) association, permission set within that customer.
- **nClarity Staff User**: An internal principal authenticating via the company identity. Key attributes: company identity, group memberships (which drive access and permissions), active/offboarded status.
- **Staff Group / Role Mapping**: The relationship between a company directory group and the access + permissions it grants in Operations and on the mobile staff path.
- **Delegated Support Session**: A time-limited grant where a named staffer acts on behalf of a specific customer user. Key attributes: acting staffer, target customer user, reason, start time, expiry, status (requested/active/expired/terminated), consent state.
- **Support Access Record**: The customer-visible audit entry for a delegated session — who, when, why, duration — retained after the session ends.
- **Customer Transparency Setting**: Per-customer configuration selecting notify-only (default) or require-consent for support access.
- **Mobile Session**: The securely stored on-device session resulting from sign-in, with an expiry and no embedded raw password.
- **Migration Record**: Per-user state tracking provisioning into the new identity service, communication sent, first-sign-in completion, and legacy-auth retirement.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After cutover, 100% of shared/standing support accounts are removed — zero remain.
- **SC-002**: 100% of support-access sessions are attributable to a named individual, and for every session the affected customer can view who accessed the account, when, and why.
- **SC-003**: Staff access (for employees and external contractors with managed identities alike) is revoked within 15 minutes of a person's removal from the company directory or an authorizing group, verified by test.
- **SC-004**: After migration, zero raw customer or staff passwords are stored in nClarity's own databases.
- **SC-005**: nClarity never *stores* a customer's raw password. On **mobile v3** the app will never even *handle* it (entered only on the WorkOS-hosted page via react-native-app-auth, never on an in-app form, never persisted on the device). On the **web Dashboard**, the password is entered in nClarity's own form and transits only the nClarity server to be exchanged with WorkOS. On no surface is a raw password persisted on a device or stored in nClarity's databases. **This phase**: the mobile-side guarantee is verified via a throwaway/sample OAuth client standing in for the v3 app (no production app exists yet); re-verify against the production `mobile-app` UI when that separate ticket ships (clarified 2026-07-01).
- **SC-006**: Customers and staff sign in across web and mobile using a single identity, with no separate nClarity password per surface. **This phase**: the mobile side is proven at the backend-contract level via the sample client; full verification across the production mobile UI is part of the deferred mobile-app ticket.
- **SC-007**: 100% of delegated sessions require a reason to start and expire automatically at their time limit.
- **SC-008**: For notify-only customers, a viewable access record is created for 100% of delegated sessions (independent of notification delivery success); for require-consent customers, 0% of sessions start without granted consent.
- **SC-009**: Migration completes with zero users permanently locked out: every active user is either migrated or has a working recovery path, and legacy mobile versions keep working until the defined fallback window closes.
- **SC-010**: Internal users can perform only the actions their group permits — zero internal users retain blanket full access after rollout.

## Assumptions

These reasonable defaults were chosen where the brief did not specify exact values. They should be confirmed during `/speckit-clarify` or planning.

- **Decided constraints (not re-opened)**: customer identity service is WorkOS; staff identity is the company's Google Workspace; support access defaults to delegation with notify-only transparency plus an opt-in require-consent option; customers get email/password only (no social login).
- **MFA posture**: MFA is *available/optional* for customers ("available"), not mandated at launch; nClarity may enforce it later.
- **Support session duration**: a sensible default time limit (e.g., 30–60 minutes) applies, configurable; the exact value is a planning decision.
- **Revocation SLA**: "within minutes" is interpreted as ≤15 minutes (SC-003); the precise target is confirmable.
- **Migration approach**: existing users are pre-provisioned into the target identity service and prompted to set a new password / verify on first sign-in, rather than self-registering from scratch — the most automated path.
- **Fallback window length**: a defined, finite window (order of weeks to a couple of months) during which legacy mobile auth continues to work; exact length is a planning/business decision. This window is also the primary lever for the v2 contingency — if v3 is not ready or adoption lags, the window is extended (keeping v2 on legacy auth) rather than building new auth into v2, decided at a go/no-go checkpoint (FR-032).
- **Legacy mobile compatibility (v2)**: the v2 app is frozen and receives no sign-in changes; during the fallback window it continues on legacy authentication, which is the only place legacy credential handling persists and is disabled at window close (FR-009, FR-026, FR-032). All new sign-in work targets v3 — this phase, that means the backend foundation only; v3's own UI work is a separate, later ticket (clarified 2026-07-01).
- **Mobile v3 UI is out of scope this phase (clarified 2026-07-01)**: this feature builds and validates the backend foundation for mobile sign-in (mobile-exchange endpoint, WorkOS + Google adapters) via a throwaway/sample OAuth client, not the production `mobile-app` codebase. `mobile-app` is not an affected repo for this feature. The actual v3 sign-in screen, secure on-device session storage, and Android/iOS redirect-scheme registration are a separate, later ticket.
- **Required-consent deferred**: per-customer required-consent for support access (FR-020) is out of scope this phase; notify-only transparency is the only mode delivered. Who would own that setting is a future-phase question.
- **External staff identities**: external contractors are given managed identities in nClarity's Google Workspace / Cloud Identity (e.g., Cloud Identity Free accounts) so they fall under the same group governance; exact licensing/account type is a planning detail (FR-033).
- **Out of scope (honored)**: changing the internal user data model or the feature set of each app; customer-owned enterprise SSO (BYO IdP) — the design leaves room to add it later but it is not built now.
- **Permission model source**: role-appropriate staff permissions are derived from existing operational roles; defining the full permission matrix is a planning activity, not part of this spec.
