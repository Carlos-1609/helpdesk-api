# HelpDesk Lite

HelpDesk Lite is a full-stack learning project for managing internal support
tickets. Employees will create and manage their own tickets, while agents will
review the full queue and update ticket status and priority.

## Current stack

- Express and TypeScript
- PostgreSQL 17 in Docker
- Prisma ORM
- bcrypt for password hashing

## Prerequisites

- Node.js 20.19 or newer
- Docker Desktop

## API setup

1. Open the API directory:

   ```bash
   cd api
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create the local environment file:

   ```bash
   cp .env.example .env
   ```

4. Replace `replace_with_a_local_password` in both `.env` values with the same
   local development password.

5. Start PostgreSQL:

   ```bash
   docker compose up -d
   ```

6. Apply database migrations:

   ```bash
   npx prisma migrate dev
   ```

7. Seed development data:

   ```bash
   npx prisma db seed
   ```

8. Type-check the API:

   ```bash
   npx tsc
   ```

9. Run the current Express server:

   ```bash
   npx tsx src/app.ts
   ```

The server listens on `http://localhost:3000`.

## Local database

The Docker Compose project is explicitly named `helpdesk` so it does not
conflict with other projects whose backend directory is also named `api`.

| Setting | Value |
| --- | --- |
| Host | `localhost` |
| Port | `5433` |
| Database | `helpdesk` |
| User | `helpdesk` |

PostgreSQL still listens on port `5432` inside its container. Docker maps port
`5433` on the host to that internal port.

To stop the database without deleting its data:

```bash
docker compose stop
```

Do not use `docker compose down -v` unless you intentionally want to delete the
local database volume.

## Seed data

The repeatable seed creates:

- Roles: `EMPLOYEE` and `AGENT`
- Categories: `HARDWARE`, `SOFTWARE`, `ACCESS`, and `OTHER`
- Employee: `spike_ol` / `employee123`
- Agent: `carlos_aoa` / `agent123`
- Two sample tickets

These credentials are for local development only. Passwords are hashed with
bcrypt before being stored.

## Database model

- One role can have many users.
- One user can create many tickets.
- One category can contain many tickets.
- User deletion is restricted while tickets reference that user; accounts will
  be deactivated through `isActive` instead.

Migration history is stored in `api/prisma/migrations`, and the development seed
is stored in `api/prisma/seed.ts`.
