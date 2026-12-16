# Web Monorepo

TypeScript/Next.js monorepo for the nClarity frontend applications.

## Apps

| App          | Port | Role                                                      |
| ------------ | ---- | --------------------------------------------------------- |
| `dashboard`  | 2200 | Customer-facing analytics and device management dashboard |
| `operations` | —    | Internal operations and admin tooling                     |

## Stack

- **Framework**: Next.js (App Router), React
- **Styling**: Tailwind CSS
- **Language**: TypeScript 5
- **Build**: Turbo
- **Package manager**: pnpm
- **Node**: ≥20

## Common Commands

```bash
# Run all apps in parallel (dev mode)
pnpm dev

# Type-check (run from the individual app directory)
pnpm typecheck

# Format check (run before opening a PR)
pnpm format:check

# Format fix
pnpm format:fix

# Lint (ESLint + Prettier check)
pnpm lint

# Build all apps (via Turbo)
pnpm build

# E2E tests (Cypress, from the app directory)
pnpm e2e:run
```

## Conventions

- TypeScript strict mode — always match the existing strictness level
- Prettier with `prettier-plugin-tailwindcss` for class sorting — run `format:fix` to auto-sort Tailwind classes
- ESLint with `eslint-plugin-react`, `eslint-plugin-react-hooks`, and `eslint-plugin-security`
- Commitlint enforces conventional commits (`feat:`, `fix:`, `chore:`, etc.)
- Format and typecheck must pass before opening a PR

## Institutional Memory (Reservoir)

Tribal knowledge, cross-repo flows, and business logic rationale live in Reservoir at `~/work/nclarity/workspace/reservoir/`. Search it before implementing cross-repo features or when the "why" behind existing code is unclear.

Search locally — never use the `mcp__claude_ai_Reservoir__` MCP tools:

```bash
grep -r "<keyword>" ~/work/nclarity/workspace/reservoir/knowledge/
grep -r "<keyword>" ~/work/nclarity/workspace/reservoir/tribal/
grep -r "<keyword>" ~/work/nclarity/workspace/reservoir/repos/web-monorepo/
```

Entry points:

- `knowledge/INDEX.md` — keyword-to-file lookup
- `tribal/QUICK-REFERENCE.md` — common Q&A
- `knowledge/major-flows.md` — step-by-step flow traces
- `repos/web-monorepo/` — frontend-specific context and gotchas
