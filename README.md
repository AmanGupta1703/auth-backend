# Auth Backend

A TypeScript-based authentication and authorization backend built with
Node.js, Express, and MongoDB.

This project is being developed as a professional, modular backend
rather than a basic starter template. The intended request flow is:

**Route → Middleware → Controller → Service → Repository → Database**

The project is being built incrementally, with an emphasis on separation
of concerns, validation, centralized error handling, and maintainable
architecture.

## Tech stack

- **Runtime:** Node.js
- **Language:** TypeScript
- **Framework:** Express 5
- **Database:** MongoDB
- **ODM:** Mongoose
- **Environment validation:** Zod
- **Security middleware:** Helmet
- **Cross-origin requests:** CORS
- **HTTP request logging:** Morgan
- **Development runner:** tsx
- **Linting:** ESLint
- **Formatting:** Prettier

## Current implementation

### 1. Project configuration

- Configured the project to use ECMAScript modules.
- Set up TypeScript with NodeNext module resolution and strict
  type-checking.
- Enabled stricter checks, including `noUncheckedIndexedAccess` and
  `exactOptionalPropertyTypes`.
- Added development, build, type-check, lint, and formatting scripts.
- Configured the local development startup to run linting and
  formatting checks before starting the server.

### 2. Environment configuration and validation

Environment variables are loaded and validated centrally using Zod.

The current configuration validates:

- `NODE_ENV` against the supported environments: `development`,
  `production`, and `test`.
- `PORT` as an integer from 1 to 65535.
- `MONGODB_URI` as a non-empty MongoDB connection URI.
- `CORS_ORIGIN` as an HTTP or HTTPS URL.

Create a local `.env` file before starting the application. It is
intentionally excluded from version control.

Example:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/auth-backend
CORS_ORIGIN=http://localhost:5173
```

Use the actual connection URI and frontend origin for your environment.
Do not commit secrets or the real `.env` file.

### 3. Express application setup

The Express application is configured separately from the server
startup.

The application currently uses:

- Helmet for common HTTP security headers.
- CORS with a configured origin and credentials support.
- Morgan for HTTP request logging during development.
- Express JSON body parsing.
- Express URL-encoded body parsing.

### 4. Database connection and server startup

- MongoDB is connected through a dedicated database connection module.
- The server waits for the database connection before listening for
  HTTP requests.
- Startup failures are logged and cause the process to exit with a
  failure status.
- The HTTP server is created using Node's `node:http` module.

Successful startup currently reports messages similar to:

```text
[DATABASE] Connected successfully
[SERVER] Listening on port 3000
```

### 5. Health endpoint

A `GET /health` endpoint is available to confirm that the API is
running.

It returns a standardized success response containing:

- `success`
- `statusCode`
- `message`
- `data` (including the health status and process uptime)
- `meta` (timestamp and request ID)

### 6. Request ID middleware

A middleware generates a UUID for each incoming request and attaches it
to the Express request object as `req.requestId`.

The Express `Request` interface is extended through a declaration file
under `src/types/express.d.ts`, so TypeScript recognizes this property
throughout the application.

The request ID is included in API response metadata. It will also be
useful for correlating requests with application logs as logging is
developed further.

### 7. Standardized API success responses

The shared `ApiResponse<T>` class provides a consistent structure for
successful responses:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "API is running",
  "data": {
    "status": "healthy",
    "uptime": 12.34
  },
  "meta": {
    "timestamp": "2026-12-07T13:04:18.015Z",
    "requestId": "example-request-uuid"
  }
}
```

The `data` property is generic, allowing different endpoints to return
different data types while retaining the same response structure.

### 8. Centralized error handling

A shared `ApiError` class represents application errors. It currently
contains:

- `message`
- `statusCode`
- `isOperational`
- optional `details`

An Express error-handling middleware handles both `ApiError` instances
and unexpected errors.

Both types of errors use a consistent response structure:

```json
{
  "success": false,
  "statusCode": 401,
  "message": "Invalid credentials",
  "meta": {
    "timestamp": "2026-12-07T13:31:36.242Z",
    "requestId": "example-request-uuid"
  }
}
```

Unexpected errors return HTTP 500 with a generic message rather than
exposing the original internal error message.

The error handler has been tested with both a custom 401 `ApiError` and
an unexpected error. Temporary test routes were used for verification
and should not remain in the application.

A not-found middleware handles requests that do not match any registered
route.

## Project structure

The project is being organized around configuration, middleware, shared
utilities, and feature modules. The structure below describes the areas
established so far and the intended locations for upcoming modules. Some
future directories may not exist yet.

```text
src/
├── config/
│   └── env.ts
├── database/
│   └── connect.ts
├── middlewares/
│   ├── error-handler.ts
│   ├── not-found.ts
│   └── request-id.ts
├── shared/
│   ├── errors/
│   │   └── api-error.ts
│   └── utils/
│       └── api-response.ts
├── types/
│   └── express.d.ts
├── app.ts
├── server.ts
└── index.ts

.env
.env.example
.gitignore
package.json
tsconfig.json
```

Feature modules such as `auth`, `users`, `sessions`, and `authorization`
are planned for later development. The controller, service, and
repository layers will keep HTTP handling, business logic, and database
access separate.

## Available scripts

Run these commands from the project root:

---

Command Purpose

---

`npm run dev` Run the development server with
`tsx watch`; the `predev` hook runs
lint and formatting checks first.

`npm run build` Compile TypeScript into JavaScript.

`npm run typecheck` Run TypeScript checks without
emitting files.

`npm run lint` Run ESLint.

`npm run format` Format project files with Prettier.

`npm run format:check` Check formatting without modifying
files.
-----------------------------------------------------------------------

## Getting started

### Prerequisites

- Node.js and npm
- A running MongoDB instance or a MongoDB connection URI

### Setup

1.  Clone the repository.

2.  Install dependencies:

    ```bash
    npm install
    ```

3.  Create a `.env` file in the project root and configure the required
    environment variables.

4.  Start the development server:

    ```bash
    npm run dev
    ```

5.  Open `http://localhost:3000/health` to check the health endpoint.
    Adjust the port if your `.env` uses a different value.

## Development principles

The project is being built with these principles in mind:

- Keep controllers focused on HTTP request and response handling.
- Put business logic in services.
- Keep database access in repositories rather than directly in
  controllers.
- Validate configuration at startup.
- Use centralized error handling instead of repeating error responses
  across routes.
- Keep successful and failed API responses consistent.
- Include request IDs to support request tracing.
- Avoid exposing internal error details to API clients.
- Add and verify functionality incrementally.

## Planned work

The following are future milestones, not features already implemented:

- Authentication and user modules.
- Repository and service layers.
- Password hashing and credential verification.
- Access-token and refresh-token lifecycle.
- Session management, refresh-token rotation, and reuse detection.
- Role-based access control and permissions.
- Structured application logging, including request correlation and
  sensitive-data redaction.
- Automated tests and additional security hardening.

---

**Project status:** Application bootstrap, configuration validation,
database startup, health checking, request IDs, standardized success
responses, not-found handling, and centralized error responses are in
place. Authentication and authorization functionality is the next major
phase.
