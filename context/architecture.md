# Architecture

The system follows a **three‑tier architecture** consisting of a web frontend, a RESTful backend and a relational database.  It is deployed using Docker containers and uses environment variables for configuration.  All components are designed to be modular so that new modules can be added or existing ones extended without cross‑contamination.

## Frontend

- **Framework**: Next.js 14 with the App Router.  This provides server‑side rendering, client‑side navigation and API routes in the same project.
- **Styling**: Tailwind CSS.  Components use utility classes for rapid development.  Layouts follow the official template guidelines to ensure accessibility and responsive design.
- **Forms**: React Hook Form combined with Zod for validation.  All user input is validated on the client before submission.
- **Internationalisation**: Use the `Intl` API to format dates and currency (THB) and convert dates to the `Asia/Bangkok` timezone.  Strings are stored in UTF‑8 and displayed using Thai fonts (e.g. **Kanit** or **Sarabun**).

## Backend

- **Framework**: NestJS (Node.js + TypeScript).  Code is organised into controllers, services and repositories to separate concerns.  Each domain—planning, procurement, inventory, finance, authentication—is encapsulated in its own NestJS module.
- **Database Access**: TypeORM or Prisma.  Define entities for each table and write migrations to create/alter tables.  Use explicit primary/foreign keys to enforce referential integrity.  Store strings in `utf8mb4`.
- **Authentication**: JSON Web Tokens (JWT) with role‑based access control (RBAC).  Guards enforce permissions on every route.
- **PDF Generation**: Puppeteer renders HTML templates to PDF.  HTML templates live in a `templates/` folder and are filled using a server‑side templating engine (e.g. Handlebars or EJS).  Each template embeds Thai fonts via `@font-face` so that generated PDFs display correctly.

## Database

- **Engine**: MySQL 8.  It stores all core domain data, including fiscal years, budgets, projects, procurement documents, inventory records, financial transactions and user accounts.
- **Naming**: Table and column names are written in `snake_case`.  All tables have a primary key (`id`) and indexes on foreign keys.  Soft deletes are handled with `deleted_at` timestamps where necessary.
- **Migrations**: Migrations are stored in a `migrations/` directory and executed as part of the CI/CD pipeline.  Each migration is idempotent and reversible.

## Deployment

Services are containerised using Docker.  A `docker-compose.yml` defines containers for the frontend, backend, database and optional mail server.  Secrets (DB credentials, JWT secret) are provided via environment variables and never hardcoded.  In production, a reverse proxy (e.g. Nginx) serves the frontend and proxies API requests to the backend.
