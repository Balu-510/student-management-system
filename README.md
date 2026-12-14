# Student Management System

A full-stack **Angular + Spring Boot** application for managing student records.
The Angular single-page app talks to a layered Spring Boot REST API (Controller → Service → Repository → JPA entity).
In production both are packaged into **one Docker image** and deployed as a single web service.

**Live demo:** _add your deployed link here after following [DEPLOY_GUIDE.md](DEPLOY_GUIDE.md)_

## Features

- Create, view, edit and delete students (CRUD)
- Server-side **search**, **department filter**, **sorting** and **pagination**
- Dashboard with total students, average CGPA and a per-department breakdown
- Validation on both sides: Bean Validation (`@NotBlank`, `@Email`, `@DecimalMax`, …) in Spring Boot and reactive-form validators in Angular, with server errors (e.g. duplicate email / roll number) shown next to the right field
- Centralised exception handling (`@RestControllerAdvice`) with one consistent JSON error format
- Interactive API documentation (Swagger UI / OpenAPI)
- Dark / light theme (follows the system setting) and a responsive layout

## Tech stack

| Layer      | Technology |
| ---------- | ---------- |
| Frontend   | Angular, TypeScript, RxJS, Angular Router, Reactive Forms, HttpClient |
| Backend    | Java 17, Spring Boot 3.5, Spring Web, Spring Data JPA (Hibernate), Bean Validation, Spring Boot Actuator |
| Database   | H2 (default, zero setup) · PostgreSQL (set environment variables) |
| API docs   | springdoc-openapi (Swagger UI) |
| Testing    | JUnit 5 + MockMvc (backend) · Vitest + Angular TestBed (frontend) |
| DevOps     | Maven, Docker (multi-stage build), Docker Compose, GitHub Actions CI, Render blueprint |

## Project structure

```
student-management-system/
├── backend/                         Spring Boot application
│   ├── pom.xml
│   └── src/main/java/com/studentmanagement/
│       ├── controller/StudentController.java   REST endpoints
│       ├── service/StudentService.java         business rules, paging, stats
│       ├── repository/StudentRepository.java  Spring Data JPA + search query
│       ├── model/Student.java                  JPA entity
│       ├── dto/                                request / response records
│       ├── exception/                          custom exceptions + global handler
│       └── config/                             SPA fallback, OpenAPI, demo-data seeder
├── frontend/                        Angular application
│   └── src/app/
│       ├── pages/ (dashboard, student-list, student-form)
│       ├── services/ (student.service.ts, toast.service.ts)
│       └── models/
├── Dockerfile                       builds Angular + Spring Boot into one image
├── docker-compose.yml               app + PostgreSQL for a production-like local run
├── render.yaml                      one-click deploy blueprint for Render
└── .github/workflows/ci.yml         build + test on every push
```

## API

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/students?q=&department=&page=0&size=10&sortBy=id&direction=desc` | Paged list with search / filter / sort |
| GET | `/api/students/stats` | Total, average CGPA, students per department |
| GET | `/api/students/{id}` | One student |
| POST | `/api/students` | Create (201, or 400 / 409 with `fieldErrors`) |
| PUT | `/api/students/{id}` | Update |
| DELETE | `/api/students/{id}` | Delete (204) |
| GET | `/actuator/health` | Health check |
| GET | `/swagger-ui.html` | Interactive API docs |

## Run locally

**Requirements:** JDK 17+, Maven, Node.js 22+.

Development mode (two terminals, hot reload for the UI):

```bash
# terminal 1 - API on http://localhost:8080
cd backend
mvn spring-boot:run

# terminal 2 - Angular on http://localhost:4200 (proxies /api to the backend)
cd frontend
npm install
npm start
```

Single-process mode (what production does):

```bash
cd frontend && npm install && npm run build
cp -r dist/frontend/browser/* ../backend/src/main/resources/static/
cd ../backend && mvn spring-boot:run          # http://localhost:8080
```

## Run with Docker

```bash
docker build -t student-management .
docker run -p 8080:8080 student-management            # H2 in-memory database
# or, with PostgreSQL:
docker compose up --build
```

## Tests

```bash
cd backend  && mvn test        # MockMvc integration tests (CRUD, validation, duplicates, search, stats, health)
cd frontend && npm test        # service, form and list component tests
```

## Configuration

| Environment variable | Default | Purpose |
| -------------------- | ------- | ------- |
| `PORT` | `8080` | HTTP port (set automatically by most hosts) |
| `JDBC_DATABASE_URL` | in-memory H2 | e.g. `jdbc:postgresql://host:5432/dbname` |
| `DB_USERNAME` / `DB_PASSWORD` | `sa` / empty | Database credentials |
| `SEED_DEMO_DATA` | `true` | Insert sample students when the table is empty |

> With the default in-memory H2 database, data is reset whenever the app restarts. Use PostgreSQL for persistent data.

## Possible next steps

Spring Security + JWT login with admin/student roles, Flyway migrations instead of `ddl-auto=update`, course enrolment and attendance modules, CSV export.

## License

MIT
