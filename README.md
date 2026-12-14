# MyLibrary

MyLibrary is a web app for organizing and exploring your personal reading library. Users can manage books, authors, and categories; write essays and annotations; and review reading statistics. The app also includes mind maps for connecting ideas, book metadata lookup through Open Library, and Free/Pro subscription management through Stripe.

## Technology stack

- **Frontend:** React 18, TypeScript, Vite, React Router, Material UI, and Axios
- **Backend:** An Express + TypeScript API gateway in front of independently running REST API services built with Node.js and Express, NestJS, and Java 17 with Spring Boot
- **Data access:** TypeORM, Prisma, Spring Data JPA, and PostgreSQL
- **Other data and caching:** MongoDB with Mongoose for mind maps; Redis for caching in selected services
- **Integrations:** JWT-based authentication, Stripe subscriptions, and Open Library book metadata
- **Testing and deployment:** Jest, Supertest, Spring Boot tests, and Dockerfiles for services

## Architecture

The browser sends API requests to the Express + TypeScript gateway. The gateway preserves the existing API paths and versions, validates bearer JWTs for protected routes, and uses Axios to forward requests to the appropriate service. The downstream services retain their existing authentication checks. Each service owns a focused area of functionality and connects to the data store or external integration it needs.

```mermaid
flowchart LR
    Browser["Browser"]
    Client["React + TypeScript client"]
    Gateway["API gateway<br/>Express + TypeScript<br/>JWT middleware + Axios"]

    subgraph APIs["REST API services"]
        Auth["Authentication<br/>Express"]
        Books["Books<br/>Express"]
        Authors["Authors<br/>Spring Boot"]
        Categories["Categories<br/>Express / Prisma<br/>and NestJS implementations"]
        Notes["Essays and annotations<br/>NestJS"]
        Users["Users and subscriptions<br/>NestJS"]
        Statistics["Statistics<br/>Express"]
        MindMaps["Mind maps<br/>Express"]
        Images["Images<br/>Express"]
        Excel["Import and export<br/>Express"]
    end

    PostgreSQL[("PostgreSQL")]
    Redis[("Redis cache")]
    MongoDB[("MongoDB")]
    Stripe["Stripe"]
    OpenLibrary["Open Library"]

    Browser --> Client
    Client --> Gateway
    Gateway --> Auth
    Gateway --> Books
    Gateway --> Authors
    Gateway --> Categories
    Gateway --> Notes
    Gateway --> Users
    Gateway --> Statistics
    Gateway --> MindMaps
    Gateway --> Images
    Gateway --> Excel

    Auth --> PostgreSQL
    Books --> PostgreSQL
    Authors --> PostgreSQL
    Categories --> PostgreSQL
    Notes --> PostgreSQL
    Users --> PostgreSQL
    Statistics --> PostgreSQL
    Images --> PostgreSQL
    Excel --> PostgreSQL
    Authors -. caching .-> Redis
    Categories -. caching .-> Redis
    Books -. caching .-> Redis
    MindMaps --> MongoDB
    Users --> Stripe
    Books --> OpenLibrary
```

The category functionality currently has both Express/Prisma and NestJS implementations in the repository. Redis is used by selected services for caching; PostgreSQL and MongoDB represent the services' primary data stores.

## Running the API gateway

The gateway is located in `services/apigateway`. Copy `.env.example` to `.env`, set `JWT_SECRET` to the same signing secret used by the authentication service, and adjust backend service URLs for your local ports or deployment environment.

```sh
cd services/apigateway
npm ci
npm run start:dev
```

Set `VITE_API_GATEWAY_URL` in the frontend environment to the gateway origin (for example, `http://localhost:3000`). If unset, the client uses that local default. Gateway public routes are login, signup, the Stripe webhook, image reads, and `GET /health`; other registered API routes require a bearer token. The gateway does not parse request bodies, allowing uploads and the Stripe webhook's raw body/signature to be forwarded unchanged.
