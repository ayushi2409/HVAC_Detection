# Feature Specification: BuildOps Integration Fixes — Mapping, Save Feedback & Maintenance Visibility

**Feature Branch**: `specs/hub-008-buildops-integration-fixes`
**Created**: 2026-07-28
**Status**: Draft
**Repositories**: backend (fuzzy matching, BuildOps maintenance sync), web-monorepo (mapping wizard UI, VPM dashboard maintenance list)
**Source**: Customer working session with Dynamiq (Jase McMillion) + Nate O'Neill + Stephen Green, 2026-07-27 — first live-account BuildOps integration test (`artifacts/BuildOps Integration Working Session - 2026_07_27 10_59 PDT - Notes by Gemini.md`)
**Input**: User description: "We had a call with one of our customers yesterday and they got some issues we need to fix now: the fuzzy match is not working as expected; the saving of the building/equipment mapping is having staled cache in the app; there are no maintenance jobs fetched from BuildOps. Details are in the session transcript."

## Context

The first BuildOps integration attempt against a real customer account (previous testing used only the BuildOps-provided test environment) surfaced three defects and a set of usability gaps in the building/equipment mapping flow and the maintenance job pull. The customer's upcoming preventive-maintenance cycle begins in early August; the team committed to resolving these before a follow-up session (Wednesday 8:30 AM Pacific) so the customer can run their Virtual PM (VPM) workflow through nClarity. The maintenance pull failure was identified on the call as the critical blocker.

Findings from the session, mapped to this spec:

1. **Maintenance jobs not pulled** — the customer's BuildOps account holds multiple open PM jobs for a mapped property (e.g., Starbucks roasting plant: unscheduled August PMs with hundreds of tasks), yet none appear in nClarity's maintenance list. The team also aligned on scope: the list must show **all maintenance jobs except those completed or skipped** (scheduled, overdue, and unscheduled all count), scoped to the mapped property — because the customer performs the Virtual PM *before* the field job is scheduled, so restricting the list to scheduled jobs leaves no room for the VPM to happen.
2. **Mapping saves look lost** — equipment mappings saved for the Starbucks building showed as "not mapped" after saving, via both the wizard and the manage-buildings edit route. Late in the call the data turned out to have saved (the list later showed "synced 24"); the failure was that the interface neither refreshed to reflect the save nor signaled that processing was still underway, so the customer-facing conclusion was "save is broken."
3. **Fuzzy match underperforms** — the building matcher proposed a wrong same-street building (name-only matching, no address signal), failed to propose an obvious match (503 Wando ↔ "503 Wando Park Boulevard"), and the equipment matcher found nothing even for near-identical names (PKG01 ↔ "package 01"). When the user corrected the building selection, equipment matching did not re-run against the newly selected building, forcing fully manual mapping. *(Plan-phase note: research R4-5 later found the re-run mechanism itself intact — the observed failure traces to candidate truncation and stale selection state; FR-011 states the required outcome either way.)*
4. **Manual mapping is impractical at scale** — the fallback when matching fails is a raw, unsorted, unsearchable equipment dropdown. Customer sites can have 200+ assets; the session took several minutes per building and produced near-misses. Requested: search within the list, sensible ordering, hiding already-linked assets, and visibility of full names and addresses.

## Clarifications

### Session 2026-07-28

- Q: How should the large candidate lists (~4,000 properties; 100–200+ assets per site) be fetched and searched so they load fast? → A: **Hybrid** — building/property candidates via **server-side search + pagination** (remote filtering as the user types; no full-catalog download in the picker); a selected building's assets fetched **in full and searched/virtualized client-side** (bounded per building).
- Q: What load-time target replaces today's 30+ second lists? → A: Property search results within **2 seconds** of the user pausing typing; a selected building's asset list usable within **5 seconds** of selection.
- Q: How should the suspected-broken vPM publish-to-BuildOps path be treated? → A: **Investigation spike only** — verify the publish path end-to-end against the test tenant within this feature and document findings; any fixes discovered become a separate ticket.
- Q: BuildOps' property/asset endpoints are paginate-only (no filtering) — how do we serve fast search AND have fuzzy-match suggestions present in the initial fetch? → A: nClarity keeps a **short-lived cached copy of the tenant's property AND asset catalogs** (30-minute validity).
- Q: The maintenance job list now takes >2 minutes and times out (the system re-pulls the tenant's entire job set from BuildOps inside every request — BuildOps offers no property filter on jobs). → A: **Extend the cached-copy approach to the tenant's job set**, with a jobs-specific freshness model: **10-minute validity** (jobs change more often than properties) plus an automatic background refresh **when the user opens the buildings list on the first Virtual PM page** (the entry screen to the jobs-consuming flow — the refresh runs while the user is still choosing a building, so jobs are ready by the time they select one; mirrors the integration-page trigger for catalogs). The job list and the open-jobs badge read the same cached set, so the expensive full pull never happens inside a user-facing request. If the cache is cold, the system starts loading in the background and tells the user it's preparing data — it never leaves them hanging into a timeout. Both are warmed when the connection is first established/validated (so the mapping step opens against ready data) and **automatically refreshed whenever the user visits the BuildOps integration page** (a visit signals intent to map, re-map, or review). Search, per-building asset lists, and fuzzy suggestions are all served from these complete cached copies — no manual refresh control and no serve-stale-then-revalidate behavior in this release.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See every open maintenance job for a mapped building (Priority: P1)

A service manager whose BuildOps account is connected and whose building is mapped opens the maintenance list for that building in nClarity. Every maintenance job that exists in BuildOps for that property and is not yet finished — whether scheduled, overdue, or unscheduled — appears in the list, so they can start a Virtual PM against it before the field visit is ever put on the BuildOps schedule.

**Why this priority**: Identified on the call as the critical blocker. The customer's PM cycle starts within days; if open jobs don't appear, the entire VPM workflow — the reason for the integration — cannot run. Everything else in this spec supports getting to this point.

**Independent Test**: Connect a BuildOps account containing a property with known open maintenance jobs in mixed statuses (scheduled, unscheduled, overdue) plus at least one completed and one skipped job. Map the building. Verify the nClarity maintenance list shows exactly the non-completed, non-skipped set.

**Acceptance Scenarios**:

1. **Given** a mapped building whose BuildOps property has unscheduled maintenance jobs, **When** the user opens that building's maintenance list in nClarity, **Then** those unscheduled jobs appear alongside any scheduled and overdue ones.
2. **Given** a BuildOps property with completed and skipped maintenance jobs, **When** the user views the maintenance list, **Then** completed and skipped jobs do not appear.
3. **Given** a property with more maintenance jobs than one page of results in BuildOps, **When** the sync runs, **Then** every qualifying job is retrieved — none are dropped due to result paging or date-window limits.
4. **Given** two mapped buildings, **When** the user views one building's maintenance list, **Then** only jobs belonging to that building's BuildOps property appear.

---

### User Story 2 - Trust that a saved mapping is saved (Priority: P2)

A user maps equipment for a building and saves. The interface immediately reflects the saved state — or, if the system is still processing in the background, clearly says so — so the user never concludes that a successful save failed, and never redoes work that already succeeded.

**Why this priority**: On the call this presented as a data-loss bug and consumed a large share of the session in retries via two different routes. Even though the data saved, an integration the customer cannot trust will not be adopted. It gates the customer's willingness to map the remaining buildings themselves.

**Independent Test**: Map equipment for a building with enough assets that processing is non-instant, save, and confirm the UI shows either the saved state or an explicit processing indicator that resolves to the saved state — on the wizard route and on the manage-buildings edit route — without a manual page reload.

**Acceptance Scenarios**:

1. **Given** a user saves equipment mappings in the mapping wizard, **When** the save completes, **Then** every view that displays mapping status reflects the new mappings without requiring a manual refresh.
2. **Given** a save that takes time to process, **When** the user is waiting, **Then** the interface shows that processing is in progress rather than showing the old (unmapped) state.
3. **Given** a save that fails, **When** the failure occurs, **Then** the user sees an explicit error and the interface does not silently display stale state.
4. **Given** mappings saved via the manage-buildings edit route (outside the wizard), **When** the save completes, **Then** behavior is identical to the wizard route.
5. **Given** a save already succeeded but the view showed stale state, **When** the user re-submits the same mappings, **Then** no duplicate or conflicting mappings result.

---

### User Story 3 - Fuzzy matching that actually finds the match (Priority: P3)

A user connecting a BuildOps account is offered building matches that use both the building's name and its address, so same-street near-collisions (e.g., two "501 Wando" candidates) resolve to the right property and obvious matches (e.g., "503 Wando" ↔ "503 Wando Park Boulevard") are found. Once a building is selected — including when the user corrects an automatic choice — equipment matching runs against that building's asset list, so near-identical equipment names (e.g., "PKG01" ↔ "package 01", separator or case differences) are proposed automatically instead of being mapped by hand.

**Why this priority**: Matching failures don't block the workflow (manual mapping exists) but they multiply onboarding effort across every building and asset, and mis-matches (wrong 501 Wando) risk wiring telemetry to the wrong property. Fixing this is what makes onboarding scale beyond a hand-held session.

**Independent Test**: Using an account with known near-collision building names, buildings whose match is only evident from the address, and equipment lists with separator/case variations: run the mapping flow and verify correct building proposals, and verify equipment proposals appear immediately after each building selection or correction.

**Acceptance Scenarios**:

1. **Given** a building whose name is ambiguous but whose address uniquely identifies the BuildOps property, **When** the matcher proposes a match, **Then** the proposal is the property whose name and address jointly best match, and the address is visible to the user for confirmation.
2. **Given** a building and a BuildOps property whose names differ only by suffixes or formatting (e.g., "503 Wando" vs "503 Wando Park Boulevard"), **When** matching runs, **Then** the property is proposed rather than returning no match.
3. **Given** the user changes the proposed building to a different BuildOps property, **When** the selection changes, **Then** equipment matching re-runs against the newly selected property's assets and updated proposals are shown.
4. **Given** equipment names that differ only in case, separators (dash vs underscore vs space), or zero-padding (e.g., "PKG01" vs "package_01"), **When** equipment matching runs, **Then** the corresponding asset is proposed.
5. **Given** a building or asset with no plausible counterpart, **When** matching runs, **Then** the system presents "no match" and the manual path, rather than proposing a low-confidence wrong answer.

---

### User Story 4 - Work large candidate lists quickly and without pain (Priority: P4)

When automatic matching can't decide, a user mapping buildings and equipment can find candidates fast at real tenant scale: property candidates are searched remotely (results appear as they type, without waiting for a full ~4,000-property catalog to download), a selected building's asset list loads within seconds and can be searched locally, lists render smoothly however long they are, appear in a predictable order, show full names (and addresses for buildings), and already-linked assets can be hidden — so mapping a building with 200+ assets is a minutes-long task instead of an error-prone scroll through an unordered dropdown after a 30-second wait.

**Why this priority**: This is the safety net for everything User Story 3 can't match automatically. Ranked last because it improves rather than unblocks the flow — but with the observed 30+ second list loads and 200+ asset sites in this customer's portfolio, the flow isn't realistically usable at scale without it.

**Independent Test**: Against a tenant with thousands of properties and a building with 100+ assets: verify property search returns results within the target without a full catalog download; the asset list is usable within the target after selecting the building; search narrows as typed; scrolling is smooth across the full list; ordering is consistent; already-linked assets can be hidden; full names are readable before selection.

**Acceptance Scenarios**:

1. **Given** the building/property picker on a tenant with thousands of properties, **When** the user types a search term, **Then** matching property candidates appear within 2 seconds of pausing typing, without the picker having downloaded the entire catalog.
2. **Given** a building is selected, **When** its asset list is fetched, **Then** the complete list is usable within 5 seconds and the user can narrow it with client-side text search as they type.
3. **Given** a candidate list of 100+ entries, **When** the user scrolls it, **Then** scrolling and rendering remain smooth (no perceptible jank or freezes).
4. **Given** an equipment selection list, **When** it is displayed, **Then** entries appear in a consistent, predictable order (e.g., alphanumeric).
5. **Given** assets already linked to nClarity equipment, **When** the user views the selection list, **Then** they can exclude already-linked assets from the candidates.
6. **Given** an asset or building whose name is longer than the visible field, **When** the user views the candidate, **Then** the full name is accessible without selecting it (and building candidates also show their address).

---

### User Story 5 - The maintenance list is always fast and never times out (Priority: P1, co-delivered with User Story 1)

A service manager opens the Virtual PM buildings list and picks a building. The maintenance job list appears within seconds — regardless of how many jobs the customer's BuildOps account holds — because the system keeps a short-lived copy of the tenant's job set and refreshes it in the background while the user is still choosing a building. If the copy isn't ready yet, the user sees that the data is being prepared and it fills in on its own; a request never hangs until a timeout.

**Why this priority**: Reported 2026-07-29 — the jobs fetch now exceeds 2 minutes and times out, which makes User Story 1 moot in practice: correct filtering is worthless if the list never loads. It shares P1 because the customer's PM cycle needs both.

**Independent Test**: Against a tenant with a large job set: open the VPM buildings list (verify the background refresh fires — and does NOT fire for an account without a BuildOps connection), select a building, and confirm the list is usable within 5 seconds; clear the cached copy and confirm the preparing state resolves without user action and nothing times out.

**Acceptance Scenarios**:

1. **Given** a connected account with a large BuildOps job set, **When** the user selects a building from the VPM buildings list, **Then** the maintenance list is usable within 5 seconds and the request does not time out.
2. **Given** the user opens the VPM buildings list, **When** the account has a connected BuildOps integration, **Then** the job data refreshes in the background (ready by building selection); **When** the account has no BuildOps integration, **Then** no BuildOps calls are made from that page.
3. **Given** the cached job data is cold (first use or discarded), **When** the user opens a building's maintenance list, **Then** they see an explicit "preparing data" state that resolves automatically — never a hung request or a timeout error.
4. **Given** a job is completed or skipped in BuildOps, **When** the user views the list after the freshness window (10 minutes) or the next buildings-list visit, **Then** the job no longer appears.
5. **Given** the maintenance list and the open-jobs badge are both visible, **When** they render, **Then** they agree — both read the same underlying data.

---

### Edge Cases

- A maintenance job changes status in BuildOps (e.g., unscheduled → scheduled, or → completed) between syncs: the list must converge to the new status on the next sync — completed jobs disappear, newly qualifying jobs appear.
- A job is skipped in BuildOps after appearing in the nClarity list: it leaves the list (skipped is treated like completed for visibility).
- The BuildOps property for a mapped building is renamed or removed in BuildOps: the maintenance list must not silently show another property's jobs; surface the broken link.
- Save is triggered twice in quick succession (double-click, or retry after stale display): the resulting mappings must equal a single save — no duplicates.
- Equipment matching proposals where several assets are equally plausible (e.g., "PKG-1" vs "PKG-10"): the user must be able to see and choose among candidates rather than getting a silent auto-pick.
- A building is skipped in the wizard: the user can return later and map it individually without redoing the others (existing behavior — must not regress).
- The BuildOps account has thousands of properties (this customer: ~4,000): the property picker must stay usable via remote search — it never depends on the full catalog being downloaded first — and any view that renders long lists stays smooth (FR-018/FR-019).
- Remote property search returns no results for a term the user knows exists: the picker must show a clear empty state distinct from "still searching". If the property was created in BuildOps after the last catalog refresh, revisiting the integration page (which triggers the automatic refresh) makes it appear — within the accepted 30-minute staleness window.
- The catalog cache expires mid-mapping-session: the next search/fetch transparently re-pulls from BuildOps (slower, with a loading state) — never an error or an empty-list lie.
- The initial cache warm on connect fails (BuildOps hiccup): the mapping step still works by fetching on demand; the failure is logged, not shown as a dead end.
- A maintenance job's status changes in BuildOps right after the job cache refreshed: the list converges within the 10-minute validity window or on the next buildings-list visit — accepted staleness for this surface.
- The tenant's job set is very large (the >10k pagination concern): the background warm absorbs the pull time; the user-facing request only ever reads the cache, so tenant growth cannot reintroduce the timeout.

## Requirements *(mandatory)*

### Functional Requirements

**Maintenance job visibility (US1)**

- **FR-001**: The system MUST retrieve, for each mapped building, all maintenance jobs that exist in BuildOps for the linked property whose status is anything other than completed or skipped — explicitly including unscheduled and overdue jobs, not only scheduled ones.
- **FR-002**: The system MUST retrieve the complete qualifying job set regardless of how BuildOps pages, windows, or otherwise limits its results (no jobs silently dropped).
- **FR-003**: The maintenance list MUST scope jobs to the building being viewed (only jobs of that building's linked BuildOps property).
- **FR-004**: The system MUST reflect BuildOps status changes on subsequent syncs: jobs that become completed or skipped leave the list; jobs that become qualifying appear.

**Mapping save integrity & feedback (US2)**

- **FR-005**: After a mapping save succeeds, every interface that displays mapping status MUST reflect the saved state without a manual page refresh — on both the mapping wizard route and the manage-buildings edit route.
- **FR-006**: While a save is being processed, the interface MUST indicate that processing is in progress; it MUST NOT display the pre-save (unmapped) state as if it were current.
- **FR-007**: If a save fails, the user MUST receive an explicit error message; failures MUST NOT be silent.
- **FR-008**: Saving the same mappings more than once (retry after a stale display, double submission) MUST NOT create duplicate or conflicting mappings.

**Fuzzy matching (US3)**

- **FR-009**: Building matching MUST use both the building's name and its address when proposing BuildOps property matches, and the proposal MUST display the candidate's address so the user can confirm.
- **FR-010**: Building matching MUST tolerate common name variations — extra suffixes, punctuation, and formatting differences (e.g., "503 Wando" must match "503 Wando Park Boulevard").
- **FR-011**: Equipment matching MUST run against the currently selected building's asset list whenever the building selection is made or changed — including when the user corrects an automatic proposal — rather than only once up front.
- **FR-012**: Equipment matching MUST tolerate case, separator (dash/underscore/space), and zero-padding differences between nClarity equipment names and BuildOps asset names.
- **FR-013**: When no candidate meets a reasonable confidence bar, the system MUST present "no match found" plus the manual selection path, rather than proposing an arbitrary low-confidence match.

**Mapping list usability & scale (US4)**

- **FR-014**: The equipment selection list MUST provide text search that narrows candidates as the user types, applied client-side over the building's complete asset set.
- **FR-015**: The equipment selection list MUST present candidates in a consistent, predictable order.
- **FR-016**: The user MUST be able to exclude already-linked assets from the equipment selection list.
- **FR-017**: The full name of any building or asset candidate MUST be accessible before selection (not truncated with no way to read it), and building candidates MUST show their address alongside the name.
- **FR-018**: Building/property candidate selection MUST be served from a system-held cached copy of the tenant's property catalog: search runs server-side over that complete copy with paginated results, and the picker MUST NOT require downloading the full catalog to the user's browser. Fuzzy-match suggestions are computed from the same complete copy, so a suggestion is always present in the initial mapping fetch and never depends on which pages the picker has loaded.
- **FR-019**: Candidate lists MUST remain responsive at scale: lists of 100+ entries render and scroll smoothly (virtualized or equivalent), meeting the load targets in SC-008.
- **FR-021**: When a BuildOps connection is first established or its credentials are validated, the system MUST fetch and cache the tenant's property AND asset catalogs, so the user arrives at the mapping step with the data already loaded.
- **FR-022**: When the user visits the BuildOps integration page, the system MUST automatically refresh both cached catalogs in the background (the visit signals intent to finish mapping, re-map, or review mappings). Refreshing MUST NOT disrupt an in-progress mapping session or discard unsaved selections.
- **FR-023**: The cached catalogs are valid for 30 minutes; after expiry, the next request re-fetches from BuildOps (with a visible loading state, not an error). Disconnecting the integration MUST discard the caches.

**Maintenance job serving & freshness (US5)**

- **FR-024**: The maintenance job list AND the open-jobs count MUST be served from a system-held cached copy of the tenant's job set — the full pull from BuildOps never happens inside a user-facing request. Both surfaces read the same copy, so they always agree (extends FR-004).
- **FR-025**: The cached job set is valid for **10 minutes** and is automatically refreshed in the background when the user opens the buildings list on the first Virtual PM page — so jobs are ready by the time a building is selected, and a job completed or skipped in BuildOps disappears from the list within minutes. The trigger fires **only when the account has an active (connected) BuildOps integration** — accounts without one never issue BuildOps calls from this page. Refreshing MUST NOT disrupt a VPM session in progress.
- **FR-026**: When the cached job set is cold (first use, or discarded), the system MUST start loading it in the background and show the user an explicit "preparing data" state that resolves automatically — a request MUST NOT hang until a timeout (the current failure mode: >2-minute request, then timeout).

**vPM publish verification (spike)**

- **FR-020**: The vPM publish path (pushing session results/jobs back to BuildOps) MUST be verified end-to-end against the test tenant, with findings documented (working, or a defect list). Fixes for defects found are out of scope for this feature and become a separate ticket.

### Key Entities

- **Building mapping**: the link between an nClarity building and a BuildOps property; carries the matched property's name and address; created via the wizard or the manage-buildings route.
- **Equipment mapping**: the link between an nClarity piece of equipment and a BuildOps asset, always within a building mapping; the unit whose save/refresh behavior US2 governs.
- **BuildOps property**: the customer-side building record (name, address); one customer account can hold thousands.
- **BuildOps asset**: the customer-side equipment record under a property; sites can carry 200+; names follow customer conventions that differ from nClarity's ("PKG01" vs "package 01").
- **Maintenance job**: a BuildOps preventive-maintenance work item for a property, with a lifecycle status (scheduled, unscheduled, overdue, skipped, completed) and tasks; qualifying jobs (not completed, not skipped) must be visible in nClarity.
- **Match proposal**: a suggested building↔property or equipment↔asset pairing with an associated confidence; accepted, corrected, or rejected by the user.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For a connected account, 100% of BuildOps maintenance jobs that are not completed or skipped for a mapped property are visible in that building's nClarity maintenance list after sync — verified against the customer's own BuildOps view of the same property.
- **SC-002**: Zero occurrences of "saved mapping displayed as unmapped": after any successful save, the displayed state matches the stored state (or an explicit processing indicator is shown until it does) on every route that shows mapping status.
- **SC-003**: For buildings whose BuildOps counterpart shares the street address or a name differing only by suffix/formatting, the matcher proposes the correct property as its top suggestion at least 80% of the time (measured over the customer's portfolio during the follow-up session).
- **SC-004**: For equipment whose BuildOps asset name differs only by case, separators, or zero-padding, the matcher proposes the correct asset automatically — the 501 Wando and Starbucks cases from the session complete with no manual dropdown hunting.
- **SC-005**: A user can locate a specific asset in a 200+ item selection list in under 15 seconds using search.
- **SC-006**: Mapping a building with 20+ pieces of equipment takes under 5 minutes end to end (the session's Starbucks attempt took the better part of the call and still ended in doubt).
- **SC-007**: The customer completes the follow-up working session mapping additional buildings and initiating a VPM against a pulled maintenance job without encountering any of the three reported defects.
- **SC-008**: Property search results appear within 2 seconds of the user pausing typing, and a selected building's complete asset list is usable within 5 seconds of selection — replacing the 30+ second list loads observed in the session recording.
- **SC-009**: A building's maintenance job list is usable within 5 seconds of selecting the building (warm cache), and no jobs request ever runs to a timeout — replacing the current >2-minute timing-out fetch. On a cold cache the user sees a preparing state that resolves without any action on their part.

## Assumptions

- The maintenance-list scope decision from the session is final: **exclude completed and skipped; include scheduled, overdue, and unscheduled** — confirmed by both the customer (Jase) and nClarity (Stephen, Nate) on the call. Skipped was initially requested and then explicitly walked back.
- Job status values (scheduled/unscheduled/overdue/skipped/completed) are determined by BuildOps, not by customer-specific custom fields. Stephen flagged this for verification on the call; if some statuses turn out to be custom fields for this customer, the plan phase must account for it.
- The root cause of the missing maintenance jobs is unknown at spec time (nClarity's own test account reportedly worked). The requirement is outcome-based (FR-001/FR-002); diagnosis belongs to the plan/implementation phase.
- The save defect is presumed a display/refresh problem rather than data loss, based on the late-call observation that mappings eventually showed as synced. FR-005–FR-008 are written to cover both possibilities, so the fix is correct even if a genuine persistence bug also exists on the update path ("create works, update doesn't" was the mid-call hypothesis).
- Matching abbreviation synonyms across equipment vocabularies (e.g., "RTU" ↔ "package unit") is desirable but **not required** for this release; FR-012's normalization (case/separator/padding) is the bar. Synonym matching may be listed as a stretch improvement in the plan.
- Restructuring the wizard away from its linear building-by-building flow (selectively jumping to a specific building first) is **out of scope**: skipping buildings and returning via manage-buildings already covers the need.
- Publishing *fixes* are out of scope: the existing vPM publish path gets an end-to-end **verification spike** in this feature (FR-020, clarified 2026-07-28 — suspected but unconfirmed broken); any defects found are fixed under a separate ticket. The new Jobs & Tasks bundling/publish module remains `hub-007`. Beyond that spike, this spec covers the inbound direction (pull + mapping) only.
- Exactly one customer (Total Comfort / Dynamiq's portfolio) has a BuildOps connection today; their account (~4,000 properties, 200+ asset sites) is the scale reference and the validation environment for SC-003/SC-007.
- BuildOps' property/asset endpoints are paginate-only with no server-side filtering (confirmed 2026-07-28) — hence the system-held cached catalog (FR-018/FR-021–023). A 30-minute staleness window is accepted for this catalog data (properties don't change mid-session); the existing caching infrastructure is reused, no new storage system is introduced.
