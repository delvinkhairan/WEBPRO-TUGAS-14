# PustakaHub — Pekan 14: Deployment Aplikasi Web Full-Stack (Production)

Kelanjutan proyek fullstack **PustakaHub** (NestJS 11 + Prisma ORM + PostgreSQL 18 + React 19 + Tailwind CSS + Integrasi AI Groq) yang telah diaudit konfigurasinya dan di-deploy ke lingkungan **production**.

---

## Tautan Proyek Aktif (Production)

| Komponen | Platform | Tautan Aktif |
| --- | --- | --- |
| **Frontend (React + Vite)** | Firebase Hosting | https://pustakahub-103022300030.web.app |
| **Backend API (NestJS)** | Vercel Serverless | https://pustakahub-api-103022300030.vercel.app |
| **Health Check API + DB** | Vercel → Neon | https://pustakahub-api-103022300030.vercel.app/health |
| **Swagger UI (API Docs)** | Vercel Serverless | https://pustakahub-api-103022300030.vercel.app/api |
| **Managed Database** | Neon PostgreSQL 18 | AWS Asia Pacific 1 (Singapore, `ap-southeast-1`, SSL) |
| **AI Provider** | Groq Cloud API | `openai/gpt-oss-20b` (server-side env only) |

> **Akun Demo Login JWT:** `admin@pustakahub.id` / `pustaka123`

---

## Ringkasan Perubahan Production (Audit Konfigurasi)

1. **Hapus `JWT_SECRET` fallback hard-coded** di `backend/src/auth/auth.module.ts` & `jwt-auth.guard.ts` → wajib via `ConfigService.getOrThrow('JWT_SECRET')` (minimal 16 karakter).
2. **Ketatkan CORS** dari `origin: true` → whitelist berbasis environment variable `CORS_ORIGINS` di `backend/src/configure-app.ts`.
3. **Konfigurasi Server & Serverless:** `PORT` dinamis (`0.0.0.0`), endpoint `GET /health` (cek `SELECT 1` ke Neon PostgreSQL), adapter serverless Vercel (`src/serverless.ts` + `api/index.js`), serta `binaryTargets = ["native", "rhel-openssl-3.0.x"]` pada `prisma/schema.prisma`.
4. **Migrasi Database Production:** Menambahkan migrasi SQL `20261219080000_add_users_table` dan menerapkan skema production memakai `npx prisma migrate deploy` + `node prisma/seed.js`.
5. **Frontend API URL:** Validasi `VITE_API_URL` fail-fast untuk build production di `frontend/src/services/api.js`.

---

## Dokumentasi Tangkapan Layar Production

- **Aplikasi Frontend di Domain Publik:** ![Frontend Production](docs/screenshots/01-production-frontend-public.png)
- **Fitur AI Live + Human-in-the-Loop di Production:** ![Live AI Production](docs/screenshots/02-production-ai-live.png)
- **Backend Swagger UI di Production:** ![Backend Production Swagger](docs/screenshots/03-production-backend-swagger.png)
- **Bukti Tab Network Lintas-Origin (CORS Verified):** ![CORS Network Tab](docs/screenshots/04-cors-network-tab.png)
