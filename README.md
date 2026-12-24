# 🔐 Auth Backend

**Building authentication one commit at a time.**

![Project overview artwork](docs/assets/auth-backend-overview.png)

[![Node.js](https://img.shields.io/badge/Node.js-26-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Status](https://img.shields.io/badge/Status-In%20Development-8B5CF6)](#-whats-this-project)

_An evolving authentication and authorization backend built with
Node.js, Express, TypeScript, and MongoDB._

---

## 🚀 What's this project?

You can check server health with `GET /health` and create an account with `POST /api/v1/auth/register`.

The [login service](#-login-service) verifies credentials and returns the user's public profile. The login endpoint, token issuance, and session management are still on the roadmap.

## 🧰 Tech stack

| Technology        | Role                               |
| ----------------- | ---------------------------------- |
| Node.js           | JavaScript runtime                 |
| TypeScript        | Type-safe application code         |
| Express 5         | HTTP server framework              |
| MongoDB           | Database                           |
| Mongoose 9        | MongoDB object modelling           |
| Argon2            | Password hashing and verification  |
| Zod               | Environment and request validation |
| Helmet            | HTTP security headers              |
| CORS              | Cross-origin request configuration |
| Morgan            | HTTP request logging               |
| tsx               | TypeScript development runner      |
| ESLint + Prettier | Code quality and formatting        |

## ✅ What we've built so far

- [x] ESM + TypeScript project configuration with strict checks
- [x] ESLint and Prettier setup
- [x] Environment variable validation with Zod
- [x] Express application and middleware setup
- [x] MongoDB connection module
- [x] Database-first server startup
- [x] `GET /health` endpoint
- [x] Request ID middleware using UUIDs
- [x] Express `Request` type augmentation for `requestId`
- [x] Generic standardized success response
- [x] Centralized `ApiError` class
- [x] Not-found middleware
- [x] Centralized error-handling middleware
- [x] Consistent error responses with timestamp and request ID
- [x] Verified custom `401` and unexpected `500` error paths
- [x] User schema, user repository, and registration service
- [x] Argon2 password hashing and MongoDB integration tests
- [x] Registration endpoint with Zod request validation
- [x] Duplicate-email handling for sequential and concurrent requests
- [x] Login input schema and Argon2 password verification
- [x] Login service with a cached dummy hash and a shared error for invalid credentials
- [x] 23 tests across five files, all run with `npm test`

## 🔑 Register an account

Send JSON to `POST /api/v1/auth/register`. The controller validates the body before calling the registration service.

| Field      | Rules                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------- |
| `email`    | Required. Trim surrounding whitespace, convert to lowercase, then validate the email format. |
| `password` | Required string with a length of 8–128. Whitespace is preserved.                             |
| `fullName` | Optional string. When supplied, it must contain at least one character after trimming.       |

From Windows PowerShell, with the development server on port 3000:

```powershell
curl.exe --% -i -X POST http://localhost:3000/api/v1/auth/register -H "Content-Type: application/json" --data-raw "{\"email\":\"register-demo@example.com\",\"password\":\"test-only-password\",\"fullName\":\"Registration Test\"}"
```

| HTTP status       | Message                      | When it occurs                                                                                                             |
| ----------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `201 Created`     | User registered successfully | A new account was saved. The response’s `data` contains the string `id`, normalized `email`, and `fullName` when supplied. |
| `400 Bad Request` | Invalid registration data    | A field fails validation. Try omitting the password.                                                                       |
| `409 Conflict`    | Email is already in use      | The email is already registered. Repeating a successful request exercises this path.                                       |

Responses include a timestamp and request ID in `meta`.

## 🔐 Registration service

`registerUser` accepts an email, a password, and an optional full name. It calls `findUserByEmail` first. If an account exists, it throws an `ApiError` with status 409 before hashing the password. Otherwise, it awaits `hashPassword` and passes the hash to `createUser`.

The user schema requires an email and password, lowercases the email, declares a unique email index, and maintains timestamps. The repository stores the hash in the `password` field, which ordinary queries omit by default. The service explicitly returns the saved user’s string `id`, normalized `email`, and `fullName` when supplied.

When two requests pass the initial lookup, MongoDB’s unique email index enforces uniqueness at insert time. The service maps an email duplicate-key error to the same 409 used by the lookup. Other database errors propagate.

## 🔓 Login service

`loginUser` accepts an email and password. The Zod schema `loginUserSchema` reuses the registration rules for both fields.

1. `findUserByEmailWithPassword` uses `.select('+password')` to load the stored hash for this query. Ordinary user queries still omit it.
2. `verifyPassword` checks the submitted password against the stored Argon2 hash. If the email is unknown, it checks a cached dummy hash so both paths perform password verification.
3. Login succeeds only when the account exists **and** the password matches. Both an unknown email and an incorrect password raise `ApiError` with status `401` and the message `Invalid credentials`.

On success, the service returns the same public fields as registration — a string `id`, the normalized `email`, and `fullName` when present. The password hash stays out of the result.

## 🏗️ Architecture at a glance

```mermaid
flowchart TD
    Client --> Routes
    Routes --> Middleware
    Middleware --> Controllers
    Controllers --> Services
    Services --> Repositories
    Repositories --> MongoDB
```

The separation keeps HTTP concerns, business rules, and database
operations from becoming tangled. In particular, controllers should not
communicate directly with MongoDB.

## 📁 Current project structure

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
├── modules/
│   ├── auth/
│   │   ├── __tests__/
│   │   │   ├── auth.controller.test.ts
│   │   │   ├── auth.service.test.ts
│   │   │   ├── auth.validation.test.ts
│   │   │   └── password.test.ts
│   │   ├── utils/
│   │   │   └── password.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.routes.ts
│   │   ├── auth.service.ts
│   │   └── auth.validation.ts
│   └── users/
│       ├── __tests__/
│       │   └── user.model.test.ts
│       ├── user.model.ts
│       └── user.repository.ts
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

.env                 # Local only; do not commit
.env.example         # Safe environment-variable template
.gitignore
package.json
tsconfig.json
```

Session management and authorization modules are planned.

## 📦 API response format

### Successful response

The generic `ApiResponse<T>` class provides a consistent response
envelope:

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

### Error response

Both expected `ApiError` instances and unexpected errors use a
consistent structure:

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

Unexpected errors return a generic `500` message rather than exposing
internal error details to the client.

## ⚙️ Getting started

### Prerequisites

- Node.js and npm
- A running MongoDB instance or a MongoDB connection URI

### 1. Clone the repository

```bash
git clone https://github.com/AmanGupta1703/auth-backend.git
cd auth-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/auth-backend
CORS_ORIGIN=http://localhost:5173
```

Adjust the MongoDB URI and CORS origin for your environment. The `.env`
file contains local configuration and secrets, so keep it out of version
control.

### 4. Start the development server

```bash
npm run dev
```

The `predev` hook runs lint and formatting checks before the development
server starts.

### 5. Check the health endpoint

Open `http://localhost:3000/health` or run:

```bash
curl http://localhost:3000/health
```

## 🧪 Available scripts

| Command                | Purpose                                                       |
| ---------------------- | ------------------------------------------------------------- |
| `npm run dev`          | Start the development server after lint and formatting checks |
| `npm test`             | Run all tests, including MongoDB integration tests            |
| `npm run build`        | Compile TypeScript                                            |
| `npm run typecheck`    | Check types                                                   |
| `npm run lint`         | Run ESLint                                                    |
| `npm run format`       | Format files                                                  |
| `npm run format:check` | Check formatting                                              |

## 🧪 Running the tests

The suite has **23 tests across five files**. Each module keeps its tests in `__tests__/`. The `npm test` script runs Node's test runner with `tsx` and discovers files matching `src/**/*.test.ts`.

### Run all 23 tests

The seven service tests create and delete users in the database selected by `MONGODB_URI`. Point it at a dedicated test database before running the suite. Setting `NODE_ENV=test` alone does not change the database.

From the project root, with the environment variables configured above and a local MongoDB instance running, use a fresh PowerShell window for tests.

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/auth-backend-test"
npm test
```

This sets the URI for that PowerShell session and leaves your `.env` file unchanged.

| Test file                 | Tests | Coverage                                   |
| ------------------------- | ----- | ------------------------------------------ |
| `auth.controller.test.ts` | 1     | Missing password during registration       |
| `auth.validation.test.ts` | 9     | Input validation and normalization         |
| `password.test.ts`        | 3     | Argon2 hashing and verification            |
| `user.model.test.ts`      | 3     | Required fields and lowercase email        |
| `auth.service.test.ts`    | 7     | Registration, concurrent signups and login |

### Run the 16 tests that need no database

```bash
node --import=tsx --test src/modules/auth/__tests__/auth.controller.test.ts src/modules/auth/__tests__/auth.validation.test.ts src/modules/auth/__tests__/password.test.ts src/modules/users/__tests__/user.model.test.ts
```

### Run only the seven service tests

Use the same test database configuration as the full suite.

```bash
node --import=tsx --test src/modules/auth/__tests__/auth.service.test.ts
```

| Scenario                                                            | Expected result                                                            |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Register a new account                                              | MongoDB stores a password hash and the service returns only public fields. |
| Register the same email twice                                       | The second attempt raises 409 and one account remains.                     |
| Register the same email concurrently                                | One attempt succeeds, one raises 409, and one account remains.             |
| Log in with valid credentials                                       | The result contains only the user's public fields.                         |
| Submit an incorrect password                                        | 401 · Invalid credentials                                                  |
| Submit an unknown email                                             | 401 · Invalid credentials                                                  |
| Submit an unknown email with a password that matches the dummy hash | 401 · Invalid credentials                                                  |

## 🛣️ The roadmap

- [ ] Connect the login service to an Express controller and route
- [ ] JWT access-token verification and signing
- [ ] Refresh-token rotation and reuse detection
- [ ] Session management and logout
- [ ] Role-based access control and permissions
- [ ] Structured application logging and request tracing
- [ ] Rate limiting and additional security hardening
- [ ] Extend test coverage as authentication endpoints are added

## 🧠 Engineering principles

- **Separation of concerns:** keep controllers, services, and
  repositories focused.
- **Validate early:** fail fast when environment configuration is
  invalid.
- **Centralize errors:** avoid duplicating error-response logic across
  routes.
- **Trace requests:** attach a request ID to each request and
  response.
- **Protect internals:** don't expose unexpected error details to API
  clients.
- **Build incrementally:** implement, test, review, and commit in
  small milestones.

---

### ✨ Build it. Secure it. Ship it.

_Built with curiosity, coffee, and one commit at a time._ 🚀
