# URL Shortener

A scalable full-stack URL shortening and link management platform built with React, TypeScript, Hono, PostgreSQL, Prisma, and Redis.

Beyond basic URL shortening, the application provides secure authentication, custom aliases, link management, click analytics, and optimized redirection.

## Key Features

- Short URL generation with collision handling.
- Custom aliases and link expiration.
- JWT-based authentication and protected routes.
- User-specific URL management.
- Click tracking and analytics dashboard.
- Redis caching for faster redirection.
- Zod-based request validation.
- Rate limiting and security controls.
- QR code generation.
- Unit and integration testing.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Hono, TypeScript, REST APIs |
| Database | PostgreSQL, Prisma ORM |
| Authentication | JWT, bcrypt |
| Caching | Redis |
| Validation | Zod |
| Testing | Vitest |
| Deployment | Vercel, Cloudflare / Node-compatible hosting |

## System Architecture

```mermaid
flowchart TD
    A["React Frontend"] --> B["Hono REST API"]
    B --> C["Authentication & Validation"]
    C --> D["Controllers & Services"]
    D --> E["Prisma ORM"]
    E --> F[("PostgreSQL")]

    B --> G["Redirect Handler"]
    G --> H[("Redis Cache")]
    H -->|Cache Miss| E
    G --> I["Click Analytics"]
    I --> F
    G --> J["HTTP Redirect"]
    J --> K["Original Destination"]
```

## What Makes It Different?

Unlike basic URL shorteners, this project combines:

- **Performance:** Redis caching and optimized database lookups.
- **Security:** JWT authentication, password hashing, validation, and rate limiting.
- **Analytics:** Click tracking and time-based usage insights.
- **Link Management:** Custom aliases, expiration, and ownership-based access.
- **Maintainability:** Modular backend architecture with separated routes, controllers, and services.

## Core Database Models

```mermaid
erDiagram
    USER ||--o{ URL : owns
    URL ||--o{ CLICK_EVENT : tracks

    USER {
        string id PK
        string email UK
        string passwordHash
    }

    URL {
        string id PK
        string shortCode UK
        string originalUrl
        string userId FK
        datetime expiresAt
        boolean isActive
    }

    CLICK_EVENT {
        string id PK
        string urlId FK
        datetime clickedAt
        string referrer
        string userAgent
    }
```

## Redirection Workflow

1. User accesses a shortened URL.
2. Backend checks Redis for the short-code mapping.
3. On a cache miss, PostgreSQL is queried.
4. URL validity and expiration are checked.
5. Click analytics are processed.
6. Browser receives an HTTP redirect to the original destination.

## Engineering Concepts Demonstrated

- REST API design and middleware.
- Database modeling and relational constraints.
- Short-code generation and collision handling.
- Authentication and authorization.
- Cache-aside architecture.
- Asynchronous event processing.
- API testing and error handling.
- Production deployment and scalability.

## Deployment

- Frontend: Vercel
- Backend: Cloudflare / Node-compatible hosting
- Database: Managed PostgreSQL
- Cache: Managed Redis


---

**Built to demonstrate full-stack development, backend architecture, database design, performance optimization, and production-oriented engineering.**
