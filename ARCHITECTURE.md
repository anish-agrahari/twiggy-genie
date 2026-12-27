# Twiggy Genie – System Architecture

## 1. Overview

Twiggy Genie is a full-stack food ordering and restaurant discovery platform.

The application follows a client-server architecture. The React frontend communicates with a Python FastAPI backend through REST APIs. The backend handles business logic, authentication, data validation, and database operations.

PostgreSQL is used for persistent data storage.

## 2. High-Level Architecture

```text
                 USER
                  |
                  v
          React + Vite Frontend
             (Vercel)
                  |
             REST API / HTTP
                  |
                  v
           FastAPI Backend
               (Render)
                  |
        +---------+----------+
        |         |          |
        v         v          v
   Authentication API   Business APIs
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
      Restaurant      Dish         Cart &
         API           API         Order API
          |             |             |
          +-------------+-------------+
                        |
                        v
                SQLAlchemy ORM
                        |
                        v
                 PostgreSQL
                    (Neon)
```

## 3. Technology Layers

### Frontend Layer
- React.js for building the user interface.
- Vite for development and production builds.
- Communicates with the backend using HTTP requests.
- Handles user interactions, browsing, cart management, and checkout.

### Backend Layer
- Python and FastAPI provide REST API endpoints.
- Pydantic handles request and response validation.
- SQLAlchemy manages database operations.
- JWT-based authentication protects user-specific operations.
- Business logic is organized into separate API modules.

### Database Layer
- PostgreSQL stores application data.
- Neon provides managed PostgreSQL hosting.
- SQLAlchemy ORM connects backend models with database tables.

## 4. Backend Module Organization

The backend follows a modular structure:

| Module | Responsibility |
|---|---|
| `api/auth.py` | Registration, login, authentication |
| `api/restaurant.py` | Restaurant operations |
| `api/dish.py` | Dish listing, searching, filtering |
| `api/cart.py` | Shopping cart operations |
| `api/order.py` | Order placement and management |
| `api/payment.py` | Payment operations |
| `api/recommendation.py` | Food recommendations |
| `core/config.py` | Application configuration |
| `core/database.py` | Database connection |
| `core/security.py` | Password hashing and security |
| `models/` | Database models |
| `schemas/` | Request and response schemas |

## 5. Main Data Flow

### Restaurant and Dish Discovery
1. User opens the frontend.
2. Frontend sends a request to the FastAPI backend.
3. Backend retrieves restaurant or dish information from PostgreSQL.
4. SQLAlchemy processes the database query.
5. Backend returns JSON responses.
6. Frontend displays the results.

### User Authentication
1. User submits registration or login details.
2. Backend validates the request.
3. Password hashing is used for secure password storage.
4. JWT authentication is used to authorize protected operations.

### Cart and Order Processing
1. User selects dishes.
2. Frontend communicates with cart APIs.
3. Backend processes cart operations.
4. User proceeds to checkout.
5. Backend processes the order and stores order information.
6. User can view order history and manage eligible orders.

## 6. Deployment Architecture

| Component | Hosting |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| PostgreSQL Database | Neon |
| Source Code | GitHub |

The frontend and backend are deployed independently. Environment variables configure the API URL, database connection, and security settings.

## 7. Security Considerations

- Password hashing instead of storing plain-text passwords.
- JWT-based authentication.
- Environment variables for sensitive configuration.
- CORS configuration to control permitted frontend origins.
- Backend request validation using Pydantic.

## 8. Future Improvements

- Improve production reliability and error handling.
- Enhance personalized food recommendations.
- Add automated backend and frontend testing.
- Improve application monitoring and logging.
- Introduce real payment gateway integration when required.

---

**Project:** Twiggy Genie  
**Architecture:** React + FastAPI + PostgreSQL  
**Deployment:** Vercel + Render + Neon
