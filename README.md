# 🔐 Auth Backend

**Secure. Scalable. Professional. --- one commit at a time.**

![Project overview artwork](docs/assets/auth-backend-overview.png)

[![Node.js](https://img.shields.io/badge/Node.js-26-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-9-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/Status-In%20Development-8B5CF6)](#-project-status)

_An evolving authentication and authorization backend built with
Node.js, Express, TypeScript, and MongoDB._

---

## 🚀 What's this project?

This is a standalone backend project with a professional, modular
architecture in mind. The goal is to build a maintainable authentication
and authorization system while learning the engineering decisions behind
it.

The intended request flow is:

```text
Client → Routes → Middleware → Controllers → Services → Repositories → MongoDB
```

The registration service and user repository are implemented and tested. The HTTP registration route is planned.

## 🧰 Tech stack

| Technology        | Role                               |
| ----------------- | ---------------------------------- |
| Node.js           | JavaScript runtime                 |
| TypeScript        | Type-safe application code         |
| Express 5         | HTTP server framework              |
| MongoDB           | Database                           |
| Mongoose 9        | MongoDB object modelling           |
| Argon2            | Password hashing and verification  |
| Zod               | Environment validation             |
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

## 🔐 Registration service

`registerUser` accepts an email, a password, and an optional full name. It calls `findUserByEmail` first. If an account exists, it throws an `ApiError` with status 409 before hashing the password. Otherwise, it awaits `hashPassword` and passes the hash to `createUser`.

The user schema requires an email and password, lowercases the email, declares a unique email index, and maintains timestamps. The repository stores the hash in the `password` field, which ordinary queries omit by default. The service explicitly returns the saved user’s string `id`, normalized `email`, and `fullName` when supplied.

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
│   │   ├── auth.service.ts
│   │   ├── auth.service.test.ts
│   │   ├── password.ts
│   │   └── password.test.ts
│   └── users/
│       ├── user.model.ts
│       ├── user.model.test.ts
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
| `npm run build`        | Compile TypeScript                                            |
| `npm run typecheck`    | Check types                                                   |
| `npm run lint`         | Run ESLint                                                    |
| `npm run format`       | Format files                                                  |
| `npm run format:check` | Check formatting                                              |

## 🧪 Running the tests

Run these commands from the project root. The first two suites run without MongoDB.

```bash
npx tsx --test src/modules/users/user.model.test.ts
npx tsx --test src/modules/auth/password.test.ts
```

Three model tests cover required email, lowercase email, and required password. One hashing test verifies the original password against the generated Argon2 hash.

For the two registration integration tests, start a local MongoDB instance. The suite connects to `mongodb://127.0.0.1:27017/auth_backend_test`, uses a unique email per test, and cleans up its records afterward.

```bash
npx tsx --test src/modules/auth/auth.service.test.ts
```

The first integration test reads the saved user back, verifies the hash, and checks the exact public result. The second submits the same email twice in sequence, expects a 409 on the second attempt, and confirms that exactly one account exists.

## 🛣️ The roadmap

These are future milestones, not features already implemented:

- [ ] Handle and test simultaneous registrations for the same email
- [ ] Expose registration through an HTTP controller and route; implement login and credential verification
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
