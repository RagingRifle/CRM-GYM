# Gym CRM

A resellable gym management platform with a web admin dashboard, an Expo member app, trainer access, and a PostgreSQL backend.

## Features

- Gym operations: members, plans, leads, classes, branches, check-ins, payments, expenses, and dues.
- Trainer tools: attendance, payroll, PT sessions, workout and diet plans, and member assessments.
- Member tools: membership details, check-in history, classes, workouts, diet plans, payment history, and support.
- Reporting, analytics, audit logs, settings, and multi-branch administration.

## Local setup

The root Docker Compose file starts a project-owned PostgreSQL database on port 5433 and the API on port 5000. The database uses a dedicated Docker volume and does not connect to any previous project database.

1. Start Docker Desktop.
2. Copy `backend/.env.example` to `backend/.env`.
3. From the repository root run `docker compose up --build -d`.
4. In `backend/.env`, set `LOCAL_ADMIN_EMAIL` and `LOCAL_ADMIN_PASSWORD` to your chosen local account (password must be at least 12 characters). Run `npm run db:bootstrap-local` from `backend` once.
5. Install frontend dependencies in `frontend`, then run `npm run dev`.
6. Install mobile app dependencies in `App-Code`, then run `npm start`.

The web API defaults to `http://localhost:5000/api/v1` and the local database to `postgresql://gymcrm:gymcrm_local@localhost:5433/gymcrm`. Set a fresh `JWT_SECRET` for deployment. The checked-in environment template contains no database credentials.

## In-app reminders

Open **Reminders** in the admin sidebar to send a message to one person or all active members or staff. Review delivery history and enable rules for membership expiry, outstanding balances, inactive members, and new-lead follow-ups. The worker checks enabled rules every five minutes and deduplicates delivery. The balance rule uses membership expiry as its due-date signal.

Members open **More → Reminders**. Trainers open **Reminders** from the coach dashboard, and other staff can open it from the operations hub. The mobile app must use the branch's API URL. Reminders also appear in the web notification bell.

The Prisma schema is synchronized automatically when the local backend starts. The local bootstrap command is restricted to localhost PostgreSQL and creates only the initial Gym CRM workspace and super-admin account. For a physical phone, change `EXPO_PUBLIC_API_URL` in `App-Code/.env` to the development computer's LAN IP address.

## Isolated customer deployments

Use the [branch rental owner portal](deploy/owner/README.md) to provision and manage one isolated workspace for each paying branch.
