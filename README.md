# MyLibrary

MyLibrary is a web app for organizing and exploring your personal reading library. Users can manage books, authors, and categories; write essays and annotations; and review reading statistics. The app also includes mind maps for connecting ideas, book metadata lookup through Open Library, and Free/Pro subscription management through Stripe.

## Technology stack

- **Frontend:** React 18, TypeScript, Vite, React Router, Material UI, and Axios
- **Backend:** Independently running REST API services built with Node.js and Express, NestJS, and Java 17 with Spring Boot
- **Data access:** TypeORM, Prisma, Spring Data JPA, and PostgreSQL
- **Other data and caching:** MongoDB with Mongoose for mind maps; Redis for caching in selected services
- **Integrations:** JWT-based authentication, Stripe subscriptions, and Open Library book metadata
- **Testing and deployment:** Jest, Supertest, Spring Boot tests, and Dockerfiles for services

## Architecture

The application is organized as a frontend client and a collection of backend services. The client calls the services' REST APIs directly; there is no central API gateway in this repository. Authenticated requests use bearer tokens. Each service owns a focused area of functionality and connects to the data store or external integration it needs.

```mermaid
flowchart LR
    Browser["Browser"]
    Client["React + TypeScript client"]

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
    Client --> Auth
    Client --> Books
    Client --> Authors
    Client --> Categories
    Client --> Notes
    Client --> Users
    Client --> Statistics
    Client --> MindMaps
    Client --> Images
    Client --> Excel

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
