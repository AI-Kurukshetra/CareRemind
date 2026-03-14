# CareRemind

CareRemind is a healthcare pill reminder SaaS scaffold built with Next.js 14, PostgreSQL, Prisma ORM, Redis, and Tailwind CSS.

## Included architecture

- App Router web application for patients, caregivers, billing, and admin views
- Prisma schema for reminders, schedules, logs, caregivers, subscriptions, and integrations
- Domain modules for auth, medicine management, reminder orchestration, billing, notifications, and admin metrics
- Route handlers for core REST APIs
- Docker and Vercel deployment configuration

## Run locally

1. Copy `.env.example` to `.env.local` for Next.js and to `.env` if you also use Docker Compose.
2. Install dependencies with `npm install`.
3. Run `npx prisma generate`.
4. Run `npx prisma migrate dev`.
5. Seed with `npm run prisma:seed`.
6. Start the app with `npm run dev`.

## Supabase database setup

This codebase uses Supabase as a PostgreSQL host through Prisma. It does not use the Supabase JavaScript SDK or Supabase Auth.

Set these two database variables from your Supabase project:

- `DATABASE_URL`: use the Supabase pooled connection string for Prisma Client runtime traffic
- `DIRECT_URL`: use the direct database connection string for Prisma migrations

Keep `sslmode=require` on both connections. For pooled runtime connections, keep `pgbouncer=true`.

## Deployment

### Environment variables

Copy `.env.example` to `.env.local` and `.env` and set at minimum:

- `DATABASE_URL`
- `DIRECT_URL`
- `REDIS_URL`
- `NEXTAUTH_SECRET`
- `APP_URL`
- `NEXT_PUBLIC_APP_URL`
- `INTERNAL_API_TOKEN`

For notifications and payments, also set:

- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT`
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_FROM_PHONE`
- `EMAIL_PROVIDER`
- `PUSH_PROVIDER`
- `SMS_PROVIDER`
- `PAYMENT_PROVIDER`

### Docker setup

The repo includes:

- [Dockerfile](/C:/Users/Bacancy/Documents/AI%20Use/CareRemind/Dockerfile)
- [docker-compose.yml](/C:/Users/Bacancy/Documents/AI%20Use/CareRemind/docker-compose.yml)
- [.dockerignore](/C:/Users/Bacancy/Documents/AI%20Use/CareRemind/.dockerignore)

Run the full stack locally:

```bash
docker compose up --build
```

This starts:

- Next.js app on `http://localhost:3000`
- Redis on `localhost:6379`
- PostgreSQL on `localhost:5432` as an optional local fallback if you are not using Supabase

### Database migration command

For local development:

```bash
npm run prisma:migrate
```

For container or production deployment:

```bash
npm run prisma:migrate:deploy
```

The Docker container runs `npx prisma migrate deploy && npm run start` on boot.

### Vercel deployment

The repo includes [vercel.json](/C:/Users/Bacancy/Documents/AI%20Use/CareRemind/vercel.json) with Prisma client generation in the build step.

Deploy steps:

1. Create a Supabase Postgres project and a Redis instance outside Vercel.
2. Add all values from `.env.example` to the Vercel project environment settings.
3. Ensure `DATABASE_URL` points to the Supabase pooled connection string.
4. Ensure `DIRECT_URL` points to the Supabase direct connection string.
5. Ensure `REDIS_URL` points to the external Redis instance.
6. Deploy the project to Vercel.
6. Run production migrations with:

```bash
npm run prisma:migrate:deploy
```

Vercel does not manage PostgreSQL or Redis containers for this app. Those services must be hosted separately.

## Background jobs

Notification dispatch is available through internal API routes. If you add an external job runner later, point it at the internal notification and reminder endpoints with `INTERNAL_API_TOKEN`.

## Current scope

This scaffold implements the requested architecture and the core reminder workflow:

- authentication
- medicine management
- reminder scheduling
- today reminders view
- taken, skipped, snooze actions
- caregiver invite and acceptance
- missed-dose escalation after 30 minutes
- medication history log
- admin metrics
- admin dashboard with user management and analytics
- billing plan foundation
- web push notifications
- SMS notifications

## Next implementation steps

- replace stub auth with production auth/session management
- add a real queue worker runner on top of Redis
- enforce full RBAC and tenant policies in every route
- add e2e coverage for the patient and caregiver flows
