## Project Scope
this is a **ai garden planner webapp**. It includes a bird perspective planning canvas where you can drag and drop elements. Then the draft is visualized via nano banana.

## Tech Stack:
- Frontend

    Next.js (App Router) → SSR + API in one place
    React
    Tailwind CSS → fast UI
    shadcn/ui for clean components

- Backend (keep it inside Next.js first)
    Next.js API routes / server actions
    If it grows: split into FastAPI (good for ML/AI)

- Database

    PostgreSQL
    ORM: Prisma

- Auth + Infra shortcut 

    Supabase
    Auth (JWT, OAuth)
    Postgres included
    Storage (for garden images, layouts)

- AI layer

    Start simple: call APIs (e.g. OpenAI)
    Later: Python microservice (FastAPI) for:
        plant recommendation
        layout optimization
        image → garden parsing


        
## Folder Structure
/apps
  /web                    # Next.js application (frontend + API)
    /app
      /marketing        # Landing pages (public)
      /dashboard          # Authenticated user area
        /gardens
        /planner
      /api
        /auth             # Auth-related endpoints
        /gardens          # CRUD gardens
        /ai               # Proxy to AI service
        /stripe           # Stripe webhooks
      layout.tsx

    /components
      /ui                 # Generic UI components
      /garden             # Garden-specific UI
      /planner            # Planner canvas, controls

    /lib
      db.ts               # DB client (Prisma/Supabase)
      auth.ts             # Auth helpers
      stripe.ts           # Stripe helpers
      ai.ts               # AI API client

    /hooks               # React hooks
    /styles              # Tailwind / global styles
    middleware.ts        # Auth + paywall enforcement


/packages
  /db
    schema.prisma        # Database schema
    migrations/          # DB migrations

  /ai
    /prompts             # Prompt templates
    /services            # Shared AI logic (TS side)

  /types
    index.ts             # Shared TypeScript types


/services (optional, later stage)
  /ai-service            # Python FastAPI service
    /app
      /routes            # API endpoints
      /models            # Pydantic models
      /services          # Core AI logic
      /core              # Config, utils
    main.py


/infra
  /stripe
    webhook.ts           # Stripe webhook handling
  /migrations            # Infra-level migrations if needed


/root
  .env.example             # Template — copy to apps/web/.env.local for dev
  package.json
  README.md
  claude.md

# Note: actual env file lives at apps/web/.env.local (gitignored, not repo root)


## Coding Conventions
- Use TypeScript strictly; avoid `any`
- Prefer functional components
- Prefer named exports for shared modules
- Use async/await instead of chained promises
- Keep components focused and composable
- Extract repeated logic into hooks or helpers
- Prefer descriptive variable names over abbreviations
- Add comments only when intent is non-obvious
- Do not leave dead code or commented-out blocks

## UI and Design Rules
- Use shadcn/ui primitives as the default foundation
- Prefer spacious layouts and strong visual hierarchy
- Use restrained color usage; rely on typography, spacing, and contrast
- Prefer 8px spacing rhythm
- Buttons should have clear primary/secondary hierarchy
- Forms should be short, scannable, and mobile-friendly
- Every interactive element must have visible hover, focus, and disabled states
- Meet accessibility expectations for contrast, labels, and keyboard navigation

## Testing and Quality
Before considering a task complete:
- run typecheck
- run lint
- run relevant tests for modified logic

## Testing rules:
- add unit tests for reusable logic
- do not add heavy test scaffolding for simple presentational sections
- ensure responsive behavior for UI changes
- verify empty, loading, and error states where relevant

## Commands
- Install: `pnpm install`
- Dev: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Test: `pnpm test`


## Dev Setup (Mock Mode)
The app runs with a fake in-memory backend — no Supabase/DB credentials needed.

- Env file lives at `apps/web/.env.local` (NOT the repo root — Next.js only reads from the app dir)
- Required contents:
NEXT_PUBLIC_USE_MOCK=true
NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder


- Mock store: `apps/web/lib/mock/` — in-memory server + localStorage client cache
- To switch to real DB: set `NEXT_PUBLIC_USE_MOCK=false` and add real Supabase credentials
