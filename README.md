# StoreRater 🏪⭐

A role-based store-rating platform built with **NestJS + TypeORM + PostgreSQL** on the back-end and **React 18 + TypeScript + Vite + Tailwind CSS** on the front-end.

---

## Roles

| Role | Can do |
|------|--------|
| `admin` | Manage all users & stores, view dashboard stats |
| `store_owner` | View their store and its rated-by list |
| `normal_user` | Browse stores, rate stores (once per store) |

---

## Quick Start (Local, no Docker)

### Prerequisites
- Node 20+
- PostgreSQL 16 running locally

### 1 — Configure environment
```bash
cp .env.example .env
# Edit .env with your DB credentials
```

### 2 — Backend
```bash
cd backend
npm install
npm run migration:run   # Sync TypeORM schema
npm run seed            # Seed demo data
npm run start:dev       # Start on :3000
```

### 3 — Frontend
```bash
cd frontend
npm install
npm run dev             # Start on :5173
```

### API Docs
Visit **http://localhost:3000/api/docs** for Swagger UI.

---

## Docker Quick Start
```bash
cp .env.example .env
docker-compose up --build
```
Then open **http://localhost:5173**.

---

## Seed Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@storeRater.com | Admin@123 |
| Store Owner | owner@store.com | Owner@123 |
| Normal User 1 | user1@test.com | User@1234 |
| Normal User 2 | user2@test.com | User@1234 |

---

## Business Rules

- Only **admins** can create `store_owner` accounts.
- **Normal users** self-register at `/register`.
- A user can only rate each store **once** (upsert pattern).
- Store average rating = `AVG(ratings.value)` for that store.
- Admin user-detail view shows a store owner's store average rating.
- Password change requires current password verification.

## Validation Rules

| Field | Rule |
|-------|------|
| name | 20 – 60 characters |
| address | max 400 characters |
| password | `^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$` |
| email | valid email format |
| rating value | integer, 1 – 5 |

---

## Not Implemented (by design)
- JWT Refresh Tokens (access token is long-lived: 7 days)
- Hard delete endpoints (soft-delete via `deletedAt`)
