# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## AI PFE Generator

French web platform for Mauritanian BTS/DUT students to generate end-of-study projects (PFE) via AI after manual admin payment validation.

### Artifacts
- `artifacts/api-server` — Express 5 API. Routes: profile, paymentRequests, admin, projects (incl `/download.pdf`, `/download.pptx`), notifications. Auth via Replit OIDC. AI generation via `@workspace/integrations-anthropic-ai` (model `claude-sonnet-4-6`, max 16000 tokens).
- `artifacts/web` — React + Vite + wouter + TanStack Query + shadcn/ui. French UI. Pages: home, dashboard, profile, payment-request, payment-history, projects, project-detail, notifications, admin.

### Domain
- Specialty enum: BA, FC, IG, TCM, GRH, SAE, DI, RT.
- Payment: 10000 MRO to 2047996. Methods: bankily, masrvi, sedad, click, barid_cash.
- Flow: student creates payment request with proof → admin approves → student generates project (consumes payment) → can regenerate same project; export PDF/PPTX.
- Admins are configured via `ADMIN_EMAILS` env (comma-separated); `getOrCreateProfile` flips `isAdmin` accordingly.

### Server libs
`lib/{profile, anthropic, projectGenerator, notifications, pdfExport (pdfkit), pptxExport (pptxgenjs), objectStorage}`.

### Build notes
- `artifacts/api-server/build.mjs` externalizes `pdfkit`, `fontkit`, `pptxgenjs`, `png-js`, `brotli`, `linebreak`, `unicode-properties`, `unicode-trie`.
- `@swc/helpers` is a runtime dep of the API server.

### Env vars (already set)
`DATABASE_URL`, `SESSION_SECRET`, `REPL_ID`, `AI_INTEGRATIONS_ANTHROPIC_API_KEY`, `AI_INTEGRATIONS_ANTHROPIC_BASE_URL`, `DEFAULT_OBJECT_STORAGE_BUCKET_ID`, `PRIVATE_OBJECT_DIR`, `PUBLIC_OBJECT_SEARCH_PATHS`. Optional: `ADMIN_EMAILS`.
