# AGENTS.md

## Cursor Cloud specific instructions

### Overview

BizTrack is a Next.js 16 (App Router, Turbopack) business income/expense tracker built with TypeScript, React 19, Drizzle ORM, PostgreSQL 18 (pgvector), and Better Auth.

### Required services

| Service | How to start | Port |
|---------|-------------|------|
| PostgreSQL 18 | `docker compose up -d` (from repo root) | 5432 |
| Next.js dev server | `pnpm dev` | 3000 |

### Environment setup

- Node.js 20 is required (see `.nvmrc`). Use `nvm use 20` before running commands.
- The `.env` file is created from `env.example`: `cp env.example .env`. The defaults work for local dev with Docker Compose PostgreSQL.
- Database migrations: `pnpm db:migrate` (must run after PostgreSQL is up).

### Key commands

Refer to `package.json` scripts. The important ones:

- **Lint**: `pnpm lint`
- **Typecheck**: `pnpm typecheck`
- **Both**: `pnpm check`
- **Dev server**: `pnpm dev` (port 3000, Turbopack)
- **DB migrate**: `pnpm db:migrate`
- **DB push** (dev shortcut): `pnpm db:push`

### Gotchas

- Docker must be running before `pnpm db:migrate` or `pnpm dev` — the app connects to PostgreSQL on startup.
- The workspace rule says "NEVER start the dev server yourself" — this applies to coding tasks, not environment setup. For environment verification, the dev server must be started.
- `pnpm install` may show "Ignored build scripts" warnings for `esbuild`, `sharp`, etc. These are non-blocking; the app works without running those build scripts.
- Optional services (OpenRouter AI, Google OAuth, Vercel Blob, Polar payments) are not required for core functionality. Email/password auth and local file storage work without external API keys.
- The project uses `pnpm` as its package manager (lockfile: `pnpm-lock.yaml`).
