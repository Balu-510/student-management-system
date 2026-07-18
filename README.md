# Student Register — Spring Boot Web App

A full-stack Student Management System with a REST API backend (Java, Spring Boot,
Spring Data JPA, H2 database) and a browser-based frontend (HTML/CSS/JS).

**Live demo:** _add your deployed link here after following DEPLOY_GUIDE.md_

## Tech Stack
- Java 17
- Spring Boot 3 (Spring Web, Spring Data JPA)
- H2 in-memory database
- Vanilla HTML/CSS/JavaScript frontend (calls the REST API with `fetch`)
- Docker (for one-click deployment)

## Concepts Demonstrated
- REST API design (GET/POST/PUT/DELETE)
- Layered architecture: Controller → Repository → Entity
- ORM with JPA/Hibernate (no manual SQL needed)
- Bean validation (`@NotBlank`, `@Min`)
- Frontend-backend integration via JSON over HTTP
- Containerization with Docker

## Project Structure
```
src/main/java/com/studentmanagement/
├── StudentManagementApplication.java   # entry point
├── model/Student.java                  # JPA entity
├── repository/StudentRepository.java   # data access layer
└── controller/StudentController.java   # REST endpoints

src/main/resources/
├── application.properties              # DB + server config
└── static/                             # frontend (index.html, style.css, script.js)
```

## API Endpoints
| Method | Endpoint                        | Description             |
|--------|----------------------------------|--------------------------|
| GET    | `/api/students`                 | List all students       |
| GET    | `/api/students/{id}`            | Get one student          |
| GET    | `/api/students/search?name=...` | Search by name           |
| POST   | `/api/students`                 | Add a student            |
| PUT    | `/api/students/{id}`            | Update a student         |
| DELETE | `/api/students/{id}`            | Delete a student         |

## Running Locally
Requires JDK 17+ and Maven installed.
```bash
mvn spring-boot:run
```
Then open **http://localhost:8080** in your browser.

## Running with Docker (no Java/Maven install needed)
```bash
docker build -t student-register .
docker run -p 8080:8080 student-register
```
Then open **http://localhost:8080**.

## Deploying for a Live Link
See `DEPLOY_GUIDE.md` for step-by-step instructions (no command line needed)
to get a real `https://...` link you can put on your resume.

## Resume Bullet (example)
> Built a full-stack Student Management web app with a Spring Boot REST API,
> JPA/H2 database, and a vanilla JS frontend; containerized with Docker and
> deployed live on Render.
