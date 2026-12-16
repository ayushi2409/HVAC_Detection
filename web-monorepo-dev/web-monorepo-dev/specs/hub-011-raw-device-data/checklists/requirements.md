# Specification Quality Checklist: Raw Device Data in Operations

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-09-09
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## nClarity Way of Working

- [x] Spec belongs in the hub (touches 3 repos: `backend`, `web-monorepo`, `reservoir`; `infrastructure` not affected, settled by the plan)
- [x] Spec names every repository it touches (Affected Repositories table)
- [x] Hub naming applied: `specs/hub-011-raw-device-data` directory and branch
- [x] `.specify/feature.json` records the active feature directory
- [x] Jira ticket referenced (DEV-2153 under epic DEV-1735)

## Notes

**Validation run 1 (2026-09-09).** All items pass. Evidence:

- *No implementation details.* The requirements and success criteria name no store, no transport, no file format, no framework, and no endpoint. The words "Event Hub", "Avro", "blob", "InfluxDB", and "WebSocket" do not appear in the User Scenarios, Requirements, or Success Criteria sections. The Related Artifacts section lists code paths on purpose: it is evidence for the Scope Note, kept apart from the requirements so the planner can verify the claims.
- *Requirements are testable.* Every functional requirement is a MUST statement with a named observable and, where a number is needed, a stated number: 5 seconds, 24 hours, 7 days, 30 days, 30 minutes. Two vague qualifiers were found in the first draft and replaced: "quickly" became "within 5 seconds" (SC-001), and "recent" became "the last 24 hours" (FR-012).
- *Success criteria are technology-agnostic.* SC-004 measures the pipeline by the rate of points written, which is the platform's own health signal, not a design choice. SC-006 and SC-007 measure Ops outcomes.
- *The ticket is three lines long.* The spec fills the gaps with defaults and records every one of them in Assumptions. The four choices that most change scope are also listed under Open Questions with the requirement each would change, so `/speckit.clarify` can confirm or overturn them. No `[NEEDS CLARIFICATION]` marker was left in the body, because each choice has a defensible default and the spec is complete under those defaults.

Three findings came from checking the ticket against the code rather than taking it at face value:

1. *Nothing raw is stored in the platform's own databases.* The time-series store holds transformed telemetry only, and the Live Terminal stream is transformed the same way. The Scope Note states this.
2. *The first draft assumed a production message archive existed and could be read.* The feature owner corrected this during clarification: no archive exists, and the ingestion transport is not to be read as history. See validation run 2.
3. *"Like IoT Central" only covers one generation.* IoT Central's raw data tab exists for Pulse 1.0 devices. Pulse 2.0 devices connect through IoT Hub, which has no equivalent. The feature therefore has to serve two payload shapes with one view, and FR-002, FR-007, FR-008, and SC-009 hold it to that.

**Validation run 2 (2026-09-09), after clarification.** All items still pass.

The owner's correction about the archive changed the shape of the feature: it now has a capture half (keep a raw copy of every regular report at ingestion, off the hot path, for 30 days) and a read half (the modal). This added FR-029 to FR-033 and SC-010 to SC-011, reworded FR-014, FR-017, FR-018, FR-026 to FR-028, replaced the Inbound Message Archive entity with Raw Message Store and Capture Gap, and made the `infrastructure` row conditional on the plan's choice of store. The plan then settled it: the backend repository declares the store and the consumer group in its own per-app Terraform, so `infrastructure` is not affected and the spec row says so. The Related Artifacts section keeps one line about the stale capture declaration in Terraform and the stale API remnant, because both belong in the Reservoir entry.

Four questions were asked and answered: retention (30 days), capture scope (regular reports only; the Live Terminal stream is excluded because it flows through a different consumer), gateway messages (stored whole, sliced per attached device, whole on the gateway's page), and release scope (Follow ships in the first release). The gateway answer introduced the one deliberate exception to "no transformation": FR-006 now names it, and FR-010 bounds it to selection with no change inside the slice.

Open Questions is now empty of spec-level items. One planning-level decision remains and is named there: which store holds the raw copy.
