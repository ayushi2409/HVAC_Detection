<!--
Write this for a reviewer with zero context, in your own words.
Do not paste an AI summary of the diff. The reviewer can read the diff. What
they cannot read is your intent, your evidence, and your doubts.
Every section below is required. CI (pr-description) fails on empty ones.
-->

## Why

<!--
The problem or request and why it matters now. The Jira line is required and
must name the same ticket as the [TICKET-123] in the PR title. Any Jira
project key works, not only DEV.
-->

Jira: DEV-XXXX

## What changed

<!--
What the change does and why this approach. Name alternatives you rejected.
For UI changes add a before / after table: exact strings, or screenshots side
by side, captured on dev and on this branch.
-->

## Risk

<!--
Pick one level and justify it. Blast radius: which users, accounts, pages, or
apps (dashboard, operations, shared packages) does this touch? Shared
package changes reach every app. Rollback: is a revert enough, or does it
need a config or data step? Say so.
-->

Level: Low | Medium | High

- Blast radius:
- Rollback:

## How I tested this

<!--
What you clicked through and where (local against staging API, staging), with
screenshots or a recording. Exact commands and their output for typecheck,
lint, and tests. State what you could NOT test and why.
-->

## Notes for reviewers

<!--
Where to start reading and in what order. The parts you are unsure about or
want a second opinion on. Anything that looks odd but is intentional.
-->

## AI involvement

<!-- Tick exactly one. Whatever the level, you read every line and you own it. -->

- [ ] None
- [ ] Assisted: autocomplete or small snippets, I wrote the rest
- [ ] Generated: an agent wrote most of the code, I reviewed every line and tested it myself
