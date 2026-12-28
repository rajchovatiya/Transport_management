# Transport Exchange (working name)

India's online transport exchange connecting customers, transport agencies and independent truck drivers.

**Current stage:** frontend preview with sample data (stages F1–F4). Nothing is saved yet; the backend comes next (M1–M7). The plan is in [docs/README.md](docs/README.md).

## Run the preview

Needs Node 24 or newer.

```bash
npm install
npm run dev
```

- Website: http://localhost:3000
- Admin panel: http://localhost:3001 (any email and an 8-character password, then any 6-digit code)

Other commands: `npm run build`, `npm run typecheck`, `npm test`, `npm run format`.

Planned stack: Next.js · React Native (Expo) · NestJS · PostgreSQL + PostGIS · Prisma · Redis · BullMQ · Socket.IO · AWS Mumbai.
