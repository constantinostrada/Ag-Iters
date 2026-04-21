# Ag-Iter

> A production-ready **Next.js 14 + TypeScript** starter built on strict **Clean Architecture** principles.

---

## Table of Contents

1. [Project Description](#project-description)
2. [Tech Stack](#tech-stack)
3. [Getting Started](#getting-started)
4. [Project Structure](#project-structure)
5. [Clean Architecture Layers](#clean-architecture-layers)
6. [API Reference](#api-reference)
7. [Testing](#testing)
8. [Linting & Formatting](#linting--formatting)
9. [Environment Variables](#environment-variables)
10. [Contributing](#contributing)

---

## Project Description

**Ag-Iter** is a minimal but fully wired Next.js application that demonstrates how to organise a TypeScript codebase using Clean Architecture. It ships with:

- A working **Items** domain (create, list, get, update, delete).
- Full separation of concerns across four strict layers.
- REST API routes (Next.js App Router) that delegate to use cases.
- In-memory repository wired through manual DI — swap for a real DB with one file change.
- Unit + integration tests for every layer.
- ESLint rules that **enforce** the dependency boundaries at lint time.

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | [Next.js 14](https://nextjs.org) (App Router) |
| Language | [TypeScript 5](https://www.typescriptlang.org) (strict mode) |
| Testing | [Jest](https://jestjs.io) + [ts-jest](https://kulshekhar.github.io/ts-jest/) |
| Linting | [ESLint](https://eslint.org) + `@typescript-eslint` |
| Formatting | [Prettier](https://prettier.io) |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18.17 (required by Next.js 14)
- **npm** ≥ 9 (or `pnpm` / `yarn` — adjust commands accordingly)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment template
cp .env.local.example .env.local
# Edit .env.local and fill in any required values.

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm run start
```

---

## Project Structure

```
ag-iter/
├── src/
│   ├── app/                        # Next.js App Router (pages & API routes)
│   │   ├── api/
│   │   │   └── items/
│   │   │       ├── route.ts        # GET /api/items, POST /api/items
│   │   │       └── [id]/
│   │   │           └── route.ts    # GET/PATCH/DELETE /api/items/:id
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── page.module.css
│   │   └── globals.css
│   │
│   ├── domain/                     # ★ Layer 1 — pure business logic
│   │   ├── entities/
│   │   │   └── Item.ts
│   │   ├── value-objects/
│   │   │   ├── ItemId.ts
│   │   │   └── ItemStatus.ts
│   │   ├── repositories/
│   │   │   └── IItemRepository.ts
│   │   ├── services/
│   │   │   └── ItemDomainService.ts
│   │   ├── exceptions/
│   │   │   └── DomainException.ts
│   │   └── __tests__/
│   │
│   ├── application/                # ★ Layer 2 — use-case orchestration
│   │   ├── use-cases/
│   │   │   ├── CreateItemUseCase.ts
│   │   │   ├── GetItemUseCase.ts
│   │   │   ├── ListItemsUseCase.ts
│   │   │   ├── UpdateItemUseCase.ts
│   │   │   └── DeleteItemUseCase.ts
│   │   ├── dtos/
│   │   │   └── ItemDto.ts
│   │   ├── mappers/
│   │   │   └── ItemMapper.ts
│   │   ├── ports/
│   │   │   └── IIdGenerator.ts
│   │   ├── exceptions/
│   │   │   └── ApplicationException.ts
│   │   └── __tests__/
│   │
│   ├── infrastructure/             # ★ Layer 3 — I/O implementations
│   │   ├── repositories/
│   │   │   └── InMemoryItemRepository.ts
│   │   ├── id/
│   │   │   └── UuidGenerator.ts
│   │   ├── container.ts            # Composition root (DI wiring)
│   │   └── __tests__/
│   │
│   └── interfaces/                 # ★ Layer 4 — entry-point adapters
│       └── http/
│           └── helpers/
│               └── apiResponse.ts
│
├── CLAUDE.md                       # Global architecture contract
├── architecture.json               # Machine-readable layer rules
├── jest.config.ts
├── next.config.ts
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
└── package.json
```

---

## Clean Architecture Layers

Clean Architecture organises code into concentric layers where **dependencies only point inward**. The innermost layer (domain) knows nothing about the outer layers.

```
┌──────────────────────────────────────────────┐
│  interfaces  (HTTP controllers, CLI, agents) │
│  ┌────────────────────────────────────────┐  │
│  │  application  (use cases, DTOs)        │  │
│  │  ┌──────────────────────────────────┐  │  │
│  │  │  domain  (entities, rules)       │  │  │
│  │  └──────────────────────────────────┘  │  │
│  └────────────────────────────────────────┘  │
│  infrastructure  (DB, HTTP clients, APIs)    │
└──────────────────────────────────────────────┘
```

### Layer 1 — `src/domain/`

The **heart** of the application. Contains all business rules and has zero knowledge of the outside world.

| What lives here | Description |
|---|---|
| **Entities** | Objects with identity and lifecycle (e.g., `Item`) |
| **Value Objects** | Immutable, equality-by-value (e.g., `ItemId`, `ItemStatus`) |
| **Domain Services** | Business rules that span multiple entities |
| **Repository interfaces** | Describe *what* persistence is needed, not *how* |
| **Domain Exceptions** | Signal business-rule violations |

**Import rule:** imports nothing outside of `domain/`.

### Layer 2 — `src/application/`

**Orchestrates** domain objects to fulfil use cases. Knows *what* to do, not *how*.

| What lives here | Description |
|---|---|
| **Use Cases** | One class per use case, one `execute(dto)` method |
| **DTOs** | Plain data contracts crossing layer boundaries |
| **Mappers** | Convert entities ↔ DTOs |
| **Port interfaces** | Abstractions for infrastructure needs (e.g., `IIdGenerator`) |
| **Application Exceptions** | Wrap domain errors with HTTP-friendly codes |

**Import rule:** imports only from `domain/` and `application/`.

### Layer 3 — `src/infrastructure/`

All **I/O** lives here. Implements the interfaces defined in domain/application.

| What lives here | Description |
|---|---|
| **Repository implementations** | `InMemoryItemRepository`, future DB adapters |
| **ID generators** | `UuidGenerator` |
| **Composition root** | `container.ts` — the only place DI is wired together |

**Import rule:** imports from `domain/`, `application/`, and `infrastructure/`.  
**Never** imported by domain or application.

### Layer 4 — `src/interfaces/`

**Entry points** into the application. Translates external input into use-case calls and use-case output into external responses.

| What lives here | Description |
|---|---|
| **HTTP helpers** | `apiResponse.ts` — consistent response shaping |
| **Route handlers** | `src/app/api/**` — thin adapters over use cases |

**Import rule:** imports only from `application/` and `interfaces/`.  
**Never** imports domain or infrastructure directly.

### Dependency Rule (Absolute)

```
interfaces  →  application  →  domain
infrastructure  →  application  →  domain
```

ESLint's `import/no-restricted-paths` rule enforces these boundaries at lint time.

---

## API Reference

All endpoints return JSON shaped as:

```json
{ "success": true,  "data": { ... } }   // 2xx
{ "success": false, "error": "..." }     // 4xx / 5xx
```

### Items

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/items` | List all items. Optional `?status=PENDING\|ACTIVE\|COMPLETED\|ARCHIVED` |
| `POST` | `/api/items` | Create an item. Body: `{ "name": "...", "description": "..." }` |
| `GET` | `/api/items/:id` | Fetch one item |
| `PATCH` | `/api/items/:id` | Update name / description. Body: `{ "name"?: "...", "description"?: "..." }` |
| `DELETE` | `/api/items/:id` | Delete an item |

#### Example — create an item

```bash
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name": "My first item", "description": "Getting started"}'
```

---

## Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# With coverage report
npm run test:coverage
```

Tests are organised inside `__tests__/` directories co-located with the layer they exercise:

```
src/domain/__tests__/          ← pure unit tests (no I/O)
src/application/__tests__/    ← use-case tests (in-memory repo)
src/infrastructure/__tests__/  ← repository implementation tests
```

---

## Linting & Formatting

```bash
# Lint (reports errors + CA boundary violations)
npm run lint

# Lint and auto-fix
npm run lint:fix

# Format all files with Prettier
npm run format

# Check formatting without writing
npm run format:check

# TypeScript type check (no emit)
npm run type-check
```

---

## Environment Variables

Copy `.env.local.example` to `.env.local` and fill in values:

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public base URL of the application | `http://localhost:3000` |
| `NODE_ENV` | Runtime environment | `development` |

Add further variables as you introduce real infrastructure (databases, APIs, etc.). All `process.env` access must stay inside `src/infrastructure/`.

---

## Contributing

1. **Branch** off `main` for every feature or fix.
2. **Keep layers clean** — run `npm run lint` before pushing.
3. **One use case per file** — never combine them.
4. **Tests required** — every new use case and entity should have tests.
5. **No `any`** — the ESLint rule `@typescript-eslint/no-explicit-any` is set to `error`.

---

*Built with Clean Architecture • Next.js 14 • TypeScript 5*
