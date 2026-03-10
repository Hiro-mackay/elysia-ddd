# elysia-ddd

A blogging platform API built with [Elysia](https://elysiajs.com/) and [Bun](https://bun.sh/), following Domain-Driven Design and Clean Architecture principles.

## Features

- **Authentication** -- Register, login with JWT-based auth
- **Posts** -- CRUD operations with ownership-based authorization
- **Comments** -- Add, list, and delete comments on posts
- **Cursor-based pagination** for listing endpoints

## Tech Stack

| Category | Technology |
|----------|------------|
| Runtime | Bun |
| Framework | Elysia |
| Database | PostgreSQL (via Drizzle ORM) |
| Auth | JWT (jose) |
| ID Generation | CUID2 |

## Architecture

Feature-first Clean Architecture with 4 layers per feature:

```
src/
├── bootstrap/        # App composition root
├── features/
│   ├── auth/         # Authentication
│   ├── posts/        # Posts management
│   └── comments/     # Comments management
├── shared/           # Cross-cutting concerns
│   ├── kernel/       # Result type, AppError, branded types
│   ├── application/  # Port interfaces
│   ├── infrastructure/
│   └── plugin/       # Elysia middleware
└── main.ts
```

Each feature contains:
- `domain/` -- Entities, value objects, business rules
- `application/` -- Use cases, DTOs, port interfaces
- `infrastructure/` -- Repository implementations, persistence mappers
- `presentation/` -- Controllers, request/response schemas

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) >= 1.0
- [Docker](https://www.docker.com/) (for PostgreSQL)

### Setup

```bash
# Install dependencies
bun install

# Start PostgreSQL
docker compose up -d

# Copy environment variables
cp .env.example .env

# Run database migrations
bun run db:migrate

# Start development server
bun run dev
```

The API will be available at `http://localhost:3000`.

## Scripts

| Command | Description |
|---------|-------------|
| `bun run dev` | Start dev server with hot reload |
| `bun run start` | Start production server |
| `bun test` | Run tests |
| `bun run db:generate` | Generate migration files from schema |
| `bun run db:migrate` | Apply database migrations |
| `bun run db:studio` | Open Drizzle Studio (visual DB browser) |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgres://postgres:postgres@localhost:5432/elysia_ddd` |
| `JWT_SECRET` | Secret key for JWT signing | -- |
| `PORT` | Server port | `3000` |

## License

Private
