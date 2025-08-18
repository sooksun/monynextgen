# Coding Guidelines

This document captures the coding standards and best practices for the project.  It summarises how to structure files, handle errors, test code and comply with regulations.  Keeping these guidelines here helps Cursor AI generate code that is consistent, secure and maintainable【789076499441888†L149-L160】.

## Project Structure

- Use a monorepo layout with separate packages for the frontend (`apps/client`), backend (`apps/server`) and shared libraries (`libs`).  Each domain (planning, procurement, inventory, finance, authentication) is encapsulated in its own module within `apps/server`.
- For the backend, follow NestJS conventions: modules contain controllers, services and repositories.  Avoid mixing concerns across modules.
- For the frontend, follow Next.js conventions: pages in `app/` map to routes; components live in `components/`; hooks and utilities in `hooks/` and `utils/`.

## Type Safety & Validation

- Write all code in TypeScript.  Define types/interfaces for API request/response bodies and database entities.  Use generics where appropriate.
- In NestJS, use DTO classes with class‑validator decorators to validate incoming data.  In the client, use Zod schemas to validate form data before submission.
- Avoid using `any` unless absolutely necessary.  If a third‑party library returns `any`, wrap it in a typed adapter.

## Database & Migrations

- Create a migration file for every database change and store migrations in a dedicated `migrations/` folder.  Migrations should be idempotent and reversible.
- Define foreign keys and indexes explicitly.  Use `ON DELETE RESTRICT` for critical relationships; only use `CASCADE` where deletion of children is desired.
- Use decimal types (`DECIMAL(14,2)`) for monetary values.  Do not use floating point types for currency.

## Error Handling

- Implement a global exception filter in NestJS to catch and transform errors into structured JSON responses (status code, error code, message).
- Never expose stack traces or internal error messages to the client in production.  Log them on the server instead.
- In the client, handle HTTP errors gracefully.  Display user‑friendly messages and provide retry options where applicable.

## Testing

- Follow a test‑driven development (TDD) approach: write or update tests before implementing new functionality and run them continuously【117270093640674†L167-L170】.
- Use Jest and Supertest for backend tests.  Write unit tests for services and integration tests for API endpoints.
- For the frontend, use Jest with React Testing Library to test components and hooks.
- Use test doubles (mocks/stubs) for external dependencies like database connections or third‑party services.  Do not make network calls in unit tests.

## PDF Generation

- Use Puppeteer to generate PDF documents.  Store HTML templates in a `templates/` folder and embed Thai fonts via `@font-face` in the style tag.
- Provide functions in a dedicated PDF service to render different document types (PR forms, PO/contract, goods receipts, payment vouchers, cash reports).  Ensure that the resulting PDF meets official form requirements.

## Security & Compliance

- Sanitize all user input to prevent SQL injection and cross‑site scripting (XSS).  Use parameterised queries and escape output where necessary.
- Implement CSRF protection for any form that causes state changes.  Rate‑limit API endpoints to mitigate brute‑force attacks.
- Hash passwords using a secure algorithm (e.g. bcrypt) and never store plaintext passwords.
- Ensure that procurement workflows adhere to the relevant Thai regulations and that financial registers follow the required 2544 format and auditing requirements.

## Documentation

- Document every API endpoint using Swagger (OpenAPI).  Include path, method, query parameters, request/response body schemas and authentication requirements.
- Provide inline comments for complex logic, but avoid clutter.  Use JSDoc/TSDoc to annotate functions and methods.
- Maintain this context folder as a living document.  When new modules or requirements are added, update the context and rules accordingly【669958596641154†L230-L266】.
