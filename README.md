# URL Shortener

A full-stack URL shortening and link management application built using React, TypeScript, Hono, PostgreSQL, and Prisma.

The application enables users to create shortened URLs, manage existing links, generate QR codes, and track link activity through a structured backend architecture.

## Features

- Short URL generation with unique short codes.
- Custom short aliases.
- URL expiration and status management.
- Edit and delete shortened URLs.
- QR code generation.
- Click tracking and analytics.
- RESTful API architecture.
- Input validation and centralized error handling.
- Unit and integration testing.
- Responsive dashboard interface.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Hono, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Validation | Zod |
| QR Generation | qrcode |
| Testing | Vitest |
| Deployment | Vercel, Node-compatible backend hosting |

## Architecture

```mermaid
flowchart TD
    A["React + TypeScript Frontend"]
    B["Hono REST API"]
    C["Routes & Middleware"]
    D["Controllers"]
    E["Service Layer"]
    F["Prisma ORM"]
    G[("PostgreSQL")]
    H["QR Code Generation"]
    I["Redirect Handler"]
    J["Click Analytics"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    E --> H
    A --> I
    I --> E
    I --> J
    J --> G
```

## What Makes It Different?

Unlike a basic URL shortener, this project focuses on structured backend engineering and link lifecycle management.

- **Reliable Short-Code Generation:** Unique identifiers with collision handling.
- **Link Management:** Custom aliases, expiration, editing, and status control.
- **QR Code Integration:** Generate QR codes for shortened URLs.
- **Analytics:** Track link engagement and click activity.
- **Modular Architecture:** Separation of routes, controllers, services, and database operations.
- **Error Handling:** Centralized exception handling and request validation.

## Database Design

```mermaid
erDiagram
    URL ||--o{ CLICK_EVENT : tracks

    URL {
        string id PK
        string shortCode UK
        string originalUrl
        datetime expiresAt
        boolean isActive
        datetime createdAt
    }

    CLICK_EVENT {
        string id PK
        string urlId FK
        datetime clickedAt
        string referrer
        string userAgent
    }
```

## Core Workflow

1. User submits a destination URL.
2. Backend validates the request.
3. A unique short code is generated.
4. URL mapping is stored in PostgreSQL through Prisma.
5. Application returns the shortened URL.
6. Visitors access the short URL and are redirected to its destination.
7. Click activity is recorded for analytics.

## Deployment

- Frontend: Vercel
- Backend: Node-compatible hosting
- Database: Managed PostgreSQL

## Engineering Concepts

REST API design, TypeScript, database modeling, Prisma ORM, collision handling, middleware, request validation, QR code generation, HTTP redirection, analytics, and integration testing.

---

**Focus:** Building a maintainable full-stack application with reliable URL resolution, link management, and structured backend architecture.
