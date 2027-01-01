# OpenSTR

[![CI](https://github.com/lkilpatrick/OpenSTR/actions/workflows/ci.yml/badge.svg)](https://github.com/lkilpatrick/OpenSTR/actions/workflows/ci.yml)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![Self-hosted](https://img.shields.io/badge/deployment-self--hosted-teal)](https://github.com/lkilpatrick/OpenSTR)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

**Open source short-term rental management for hosts who want a real system.**

OpenSTR is a self-hosted platform that replaces the chaos of WhatsApp messages, spreadsheets, and Google Forms with a proper cleaning management system — scheduling, checklists, photo evidence, supply tracking, and monitoring, all in one place.

Built for Airbnb hosts. Works for any short-term rental platform.

---

## What It Does

- **Automatic schedule** — imports your Airbnb booking calendar via iCal so cleaners always know what's coming
- **Calendar dashboard** — see upcoming stays, past cleans, assigned cleaners, and guest info at a glance
- **Structured checklists** — room-by-room task lists with drag-and-drop reorder
- **Photo evidence** — mandatory before/after photos per room for every clean
- **Multi-property** — manage your STR, your home, and future properties from one dashboard
- **Multi-cleaner** — assign cleaners per property, track performance, compare against your standards.
- **Supply alerts** — cleaners flag low stock inline; you see it on the dashboard
- **Local hosting and wifi** — your cleaner sees their schedule and can claim cleans from their phone from anywhere, but the cleaning checklists and photos only activate when on your local wifi (optional)

---

## Architecture

OpenSTR is a monorepo with four apps:

```
openstr/
├── api/              # Node.js + Express REST API (TypeScript)
├── admin/            # React + Vite admin panel (TypeScript)
├── mobile_flutter/   # Flutter cleaner app (iOS, Android, Web)
└── shared/           # Shared TypeScript types
```

| Service | Tech | Port |
|---------|------|------|
| API | Express + PostgreSQL | 3000 |
| Admin | React + Vite | 5173 |
| Mobile | Flutter (Web served at /app/) | — |
| Database | PostgreSQL 16 | 5432 |

---

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- Docker (for PostgreSQL)
- Your Airbnb iCal URL (from Calendar → Export in your Airbnb host dashboard)

### 1. Clone and install

```bash
git clone https://github.com/lkilpatrick/OpenSTR.git
cd OpenSTR
npm install
```

### 2. Start PostgreSQL

```bash
docker run -d --name openstr-postgres \
  -e POSTGRES_DB=openstr \
  -e POSTGRES_USER=openstr \
  -e POSTGRES_PASSWORD=openstr \
  -p 5432:5432 \
  postgres:16-alpine
```

### 3. Configure environment

```bash
cp api/.env.example api/.env
# Edit api/.env — defaults work with the Docker command above
```

Default `.env` values:
```env
DATABASE_URL=postgresql://openstr:openstr@localhost:5432/openstr
JWT_SECRET=dev-jwt-secret-change-in-production
JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production
```

### 4. Run migrations and seed data

```bash
cd api
npx node-pg-migrate up --database-url-var DATABASE_URL
npm run db:seed:demo    # Generic demo data (open source)
# — OR —
npm run db:seed:full    # Your personal property data (private fork)
```

Demo seed credentials:
- **Admin user**: `admin@demo.openstr.dev` / `admin123`
- **Cleaner user**: `cleaner@demo.openstr.dev` / `cleaner123`
- **Property**: Beach House (STR) with rooms, tasks, reservations, and sessions

### 5. Start the API and Admin panel

```bash
# From the repo root
npm run dev:api     # API on http://localhost:3000
npm run dev:admin   # Admin on http://localhost:5173
```

### 6. Start the Mobile app (optional)

```bash
cd mobile_flutter
flutter run -d chrome --dart-define=API_URL=http://localhost:3000
# or on a physical device:
flutter run --dart-define=API_URL=http://YOUR_LAN_IP:3000
```

---

## Production Deployment (Linux Server)

OpenSTR is designed to self-host on a Linux server using Docker.

### Prerequisites
- Linux server (Ubuntu 22.04+ recommended)
- Docker + Docker Compose v2
- A domain name pointing to your server (for SSL)
- Port 80 and 443 open

### 1. Clone and configure

```bash
git clone https://github.com/lkilpatrick/OpenSTR.git
cd OpenSTR
cp .env.production.example .env.production
nano .env.production   # Fill in DOMAIN, passwords, secrets
```

Generate secrets:
```bash
openssl rand -base64 32   # Use for JWT_SECRET
openssl rand -base64 32   # Use for JWT_REFRESH_SECRET
openssl rand -base64 32   # Use for BETTER_AUTH_SECRET
```

### 2. Deploy

```bash
chmod +x deploy.sh
./deploy.sh              # Build, migrate, start everything
```

This will:
- Build the API, admin panel, and mobile web app as Docker containers
- Start PostgreSQL, the API, and nginx with SSL
- Run database migrations
- Generate a self-signed cert if no SSL certs exist yet

### 3. Set up SSL (recommended)

```bash
./deploy.sh --ssl        # Automated Let's Encrypt certificate
```

### 4. Seed data

```bash
./deploy.sh --seed-demo  # Generic demo data
```

### 5. Access your instance

| Service | URL |
|---------|-----|
| Admin panel | `https://yourdomain.com` |
| Mobile web app | `https://yourdomain.com/app/` |
| API | `https://yourdomain.com/api/` |

### Other commands

```bash
./deploy.sh --update     # Pull latest, rebuild, migrate, restart
./deploy.sh --logs       # Tail container logs
./deploy.sh --stop       # Stop all services
```

### Network-aware mobile app

The mobile app detects whether the cleaner is on your local WiFi or accessing remotely:

- **Remote access**: Can view schedule, accept assignments, view history
- **Local WiFi only**: Can start and continue cleaning sessions

This is enforced by nginx's `geo` module which tags requests with an `X-Is-Local` header based on the client's IP range. The mobile app calls `/network-check` to detect its status.

### Cloudflare Tunnel

If you use a Cloudflare Tunnel instead of opening ports directly, set `DOMAIN` in `.env.production` to your public tunnel hostname (e.g. `app.yourdomain.com`). The nginx config includes a `/auth/` location that rewrites to `/api/auth/` so the mobile app's auth calls work correctly through the tunnel.

```env
DOMAIN=app.yourdomain.com
BETTER_AUTH_URL=https://app.yourdomain.com
ALLOWED_ORIGINS=https://app.yourdomain.com,https://YOUR_TAILSCALE_IP
```

---

## Configuration

### Airbnb iCal Import

1. Go to your Airbnb Host Dashboard → Calendar → Export Calendar
2. Copy the iCal URL
3. In the admin panel, update your property's iCal URL via the API:
   ```
   PATCH /properties/:id  { "ical_url": "https://www.airbnb.com/calendar/ical/..." }
   ```
4. Trigger a sync: `POST /ical/sync/:propertyId`

The sync extracts: check-in/out dates, guest names, phone numbers (last 4 digits), number of guests, reservation URLs, and blocked dates.

### Home Assistant Integration

OpenSTR can receive webhooks from Home Assistant when your smart lock opens, automatically triggering a clean session.

See `docs/home-assistant-setup.md` for setup instructions.

---

## API Overview

| Endpoint | Description |
|----------|-------------|
| `POST /auth/sign-in/email` | Sign in (email + password) |
| `GET /properties` | List properties |
| `GET /properties/:id/rooms` | Rooms for a property |
| `GET /properties/:id/rooms/:roomId/tasks` | Tasks for a room |
| `GET /sessions` | List clean sessions |
| `GET /sessions/upcoming-cleans` | Upcoming cleans for cleaner (includes rejected) |
| `POST /sessions/claim` | Cleaner claims an unassigned clean |
| `POST /sessions/:id/accept` | Accept a pending session |
| `PATCH /sessions/:id/status` | Transition session status |
| `POST /sessions/schedule` | Schedule a clean (owner/admin) |
| `GET /ical/reservations/:id` | Reservations from iCal |
| `POST /ical/sync/:id` | Trigger iCal sync |
| `GET /admin/cleaners` | Cleaner performance |
| `GET /admin/superhost/current` | Superhost metrics |
| `GET /issues` | Property issues |
| `GET /messages` | Guest messages |
| `POST /photos/:roomCleanId` | Upload before/after/issue photo |
| `GET /photos/:roomCleanId` | List photos for a room clean |
| `POST /photos/:roomCleanId/tasks/:taskId/complete` | Mark task complete |
| `DELETE /photos/:roomCleanId/tasks/:taskId/complete` | Uncheck a task |

All endpoints require bearer token auth (`Authorization: Bearer <token>`). Auth is handled by [better-auth](https://better-auth.com) mounted at `/api/auth/*` (admin) and `/auth/*` (mobile).

---

## Mobile App

Built with Flutter for iOS, Android, and Web.

**For cleaners:** Schedule view, accept/claim assignments, room checklists, photo capture, supply alerts, cleaning history with detail drill-down.

**Features:**
- **Network-aware**: Detects local WiFi vs remote access — schedule viewing works anywhere, but starting a clean requires being on-site
- **3-tab navigation**: Schedule, History, Profile
- **Photo evidence**: Before/after photos with metadata and expandable viewer
- **Real-time status**: Pull-to-refresh with auto-refresh after session submission
- **Push notifications**: not delivered to the Flutter app yet ([#48](https://github.com/lkilpatrick/OpenSTR/issues/48)); the API's push code targets Expo

**Development:**
```bash
cd mobile_flutter
flutter run --dart-define=API_URL=http://localhost:3000
```

**Production:** The Flutter web build is automatically included in `docker-compose.prod.yml` and served at `/app/`.

---

## Roadmap

- [x] Core cleaning session workflow
- [x] iCal schedule integration with guest data extraction
- [x] Multi-property + multi-cleaner support
- [x] Superhost KPI tracking
- [x] Home Assistant / smart lock integration
- [x] Calendar dashboard with stays and cleans
- [x] Room management (add, rename, reorder, archive)
- [x] Flutter mobile app (Schedule, History, Profile)
- [x] Photo evidence with before/after viewer
- [x] Network-aware WiFi restriction for cleaning actions
- [x] Docker production deployment with SSL
- [x] Cleaner pay tracking
- [x] Rejection/redo workflow — owner rejects with reason, cleaner sees it on Schedule tab and can redo
- [x] Cloudflare Tunnel support
- [x] Auto-seed room checklists from cleaning standards on room creation
- [ ] VRBO / Booking.com iCal support
- [ ] Direct booking calendar (no OTA)
- [ ] Native iOS / Android app builds (App Store release: milestones M13 and M14 first)
- [ ] Push notifications for the Flutter app
- [ ] Zapier / webhook integrations
- [ ] Multi-language support

---

## Changelog

### April 2026

- **Rejection/redo flow** — When an owner rejects a submitted clean, the session reappears on the cleaner's Schedule tab with the rejection reason and a "Redo Clean" button. Tapping it transitions the session back to `in_progress` and opens the room checklist. The same button is also available in the History detail screen.
- **Task check/uncheck** — Cleaners can now tap a completed task again to uncheck it during an active session.
- **Photo upload fix** — Fixed a bug where `Content-Type: application/json` was being sent globally on all requests including multipart photo uploads, preventing the before photo from advancing to the checklist.
- **nginx `/photos/` routing fix** — The `/photos/` API routes (upload, task completion) were being intercepted by nginx's static file server instead of being proxied to the API. Fixed by adding `photos` to the nginx proxy regex.
- **Cloudflare Tunnel login** — Fixed mobile app login through Cloudflare tunnels by adding a `/auth/` nginx location that rewrites to `/api/auth/` (better-auth's configured base path).
- **Property slug field** — Added `slug` to all `GET /properties` responses; fixed empty-string coercion to `null` in POST and PATCH handlers.
- **Delete property** — Added Delete Property button with confirmation to the admin panel.
- **Auto-seed tasks** — When a new room is created via `POST /properties/:id/rooms`, tasks are automatically seeded from the property's cleaning standard.
- **Session state machine** — Added `rejected → in_progress` transition so cleaners can redo rejected sessions.
- **Upload timeouts** — Increased Dio connect/receive timeouts to 30s/60s for reliable photo uploads on mobile.

---

## Contributing

OpenSTR welcomes contributions from hosts, developers, and STR industry folks.

See [CONTRIBUTING.md](./CONTRIBUTING.md) to get started.

---

## License

OpenSTR is licensed under the **GNU General Public License v3 (GPL-3.0)**.

You are free to use, modify, and distribute OpenSTR — including for your own STR business. If you distribute a modified version, it must remain open source under the same license.

See [LICENSE](./LICENSE) for full terms.

---

## Credits

Created by **lkilpatrick** in 2026.

Built on: Express, Better Auth, PostgreSQL, React, Vite, Flutter, and many other excellent open source projects. See [ATTRIBUTION.md](./ATTRIBUTION.md) for the full list.

---

## Support

- **Bug reports** — [open an issue](https://github.com/lkilpatrick/OpenSTR/issues)
- **Feature requests** — [open an issue](https://github.com/lkilpatrick/OpenSTR/issues) with the `enhancement` label
- **Questions** — [GitHub Discussions](https://github.com/lkilpatrick/OpenSTR/discussions)
