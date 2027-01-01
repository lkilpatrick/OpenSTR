# Attribution

## Origin

OpenSTR was created by Luke Kilpatrick in 2026.

It started as a personal tool to manage cleaning operations for a short-term
rental property — replacing a Google Form with a proper system for scheduling,
photo evidence, supply tracking, and Superhost KPI monitoring.

After building something that genuinely worked, it became clear that every STR
host faces the same problems. OpenSTR was open-sourced under GPL-3.0 so any
host can benefit, contribute, and build on top of it.

**GitHub:** https://github.com/lkilpatrick/OpenSTR

---

## Attribution Requirement

If you deploy OpenSTR in a way that is accessible to users (guests, cleaners,
or staff), you must display the following notice somewhere visible in the UI —
a footer, About screen, or Credits page is fine:

> "Powered by OpenSTR — created by Luke Kilpatrick"
> https://github.com/lkilpatrick/openstr

This is a condition of the GPL-3.0 license as applied to this project.

---

## Third-Party Open Source Credits

OpenSTR is built on the following excellent open source projects:

| Package | License | Purpose |
|---------|---------|---------|
| [Express](https://expressjs.com) | MIT | API framework |
| [Better Auth](https://better-auth.com) | MIT | Sign-in and sessions |
| [node-postgres (pg)](https://node-postgres.com) | MIT | PostgreSQL client |
| [node-pg-migrate](https://github.com/salsita/node-pg-migrate) | MIT | Database migrations |
| [bcrypt](https://github.com/kelektiv/node.bcrypt.js) | MIT | Password hashing |
| [multer](https://github.com/expressjs/multer) | MIT | Photo uploads |
| [helmet](https://helmetjs.github.io) | MIT | HTTP security headers |
| [PostgreSQL](https://postgresql.org) | PostgreSQL License | Database |
| [React](https://react.dev) | MIT | Admin panel UI |
| [React Router](https://reactrouter.com) | MIT | Admin panel routing |
| [TanStack Query](https://tanstack.com/query) | MIT | Admin panel data fetching |
| [axios](https://axios-http.com) | MIT | Admin panel HTTP client |
| [Vite](https://vitejs.dev) | MIT | Admin panel build tool |
| [Flutter](https://flutter.dev) | BSD 3-Clause | Cleaner mobile app |
| [dio](https://pub.dev/packages/dio) | MIT | Mobile HTTP client |
| [go_router](https://pub.dev/packages/go_router) | BSD 3-Clause | Mobile navigation |
| [provider](https://pub.dev/packages/provider) | MIT | Mobile state |
| [flutter_secure_storage](https://pub.dev/packages/flutter_secure_storage) | BSD 3-Clause | Secure token storage |
| [image_picker](https://pub.dev/packages/image_picker) | Apache 2.0 | Camera and photo access |
| [nginx](https://nginx.org) | BSD 2-Clause | Reverse proxy |
| [Docker](https://docker.com) | Apache 2.0 | Containers |

The license check for every dependency is tracked in #36.
