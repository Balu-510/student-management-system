# Deploy Guide - get a live link for your resume

The whole app (Angular + Spring Boot) ships as **one Docker image**, so you only deploy one service.
This guide uses **Render** (no credit card needed for a free web service at the time of writing - check their current free-tier terms).

---

## Step 1 - Put the project in your GitHub repository

Your current repo (`Balu-510/student-management-system`) has all files in the root folder. Replace them with this project:

```bash
git clone https://github.com/Balu-510/student-management-system.git
cd student-management-system

# remove the old files (keep the hidden .git folder!)
git rm -r -q .
# copy everything from this project folder into the repo folder, e.g.:
#   cp -r /path/to/unzipped/student-management-system/. .

git add .
git commit -m "Rebuild as Angular + Spring Boot full-stack app with Docker deployment"
git push origin main
```

Open the repo on GitHub and confirm you can see the `backend/`, `frontend/`, `Dockerfile` and `render.yaml` items.
The **Actions** tab will run the CI workflow (backend tests + frontend tests/build). Wait for the green tick - if something is red, open the failed step; the log shows exactly which test or compile line failed.

## Step 2 - Deploy on Render

1. Sign in at <https://render.com> with your GitHub account.
2. Click **New +** -> **Blueprint**, pick the `student-management-system` repository and confirm.
   (Alternative: **New +** -> **Web Service** -> choose the repo -> **Runtime: Docker** -> instance type **Free**, and set *Health Check Path* to `/actuator/health`.)
3. Wait for the first build (usually several minutes - it builds Angular, then the Spring Boot jar).
4. When the status is **Live**, open the `https://<name>.onrender.com` URL.

Check these three addresses:

| URL | You should see |
| --- | --- |
| `/` | The dashboard with 12 demo students |
| `/swagger-ui.html` | Interactive API documentation |
| `/actuator/health` | `{"status":"UP"}` |

> **Free-tier behaviour:** free services may go to sleep when idle, so the first visit after a while can take up to about a minute. Open your link once before sharing it or attending an interview. With the default H2 database the data resets when the service restarts - that is fine for a demo; use Step 3 for persistent data.

## Step 3 (optional) - Persistent PostgreSQL database

1. Create a free PostgreSQL database (for example on Render, Neon or Supabase).
2. Copy the host, port, database name, username and password.
3. In your Render service -> **Environment**, add:

| Key | Value |
| --- | --- |
| `JDBC_DATABASE_URL` | `jdbc:postgresql://<host>:5432/<database>` (add `?sslmode=require` if your provider requires SSL) |
| `DB_USERNAME` | your database user |
| `DB_PASSWORD` | your database password |

4. Save - Render redeploys automatically. Hibernate creates the `students` table on first start and the demo data is inserted once.

Set `SEED_DEMO_DATA` to `false` if you do not want the sample students.

## Step 4 - Add the live link everywhere

- Paste the URL in the **Live demo** line of `README.md` and in the repo's **About -> Website** box on GitHub.
- Add it to your resume next to the project (ask for the updated PDF with the link).

## Run it on your own computer first (recommended)

```bash
docker build -t student-management .
docker run -p 8080:8080 student-management
# open http://localhost:8080
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Build fails at the Angular step | Run `cd frontend && npm ci && npm run build` locally to see the error. |
| Build fails at `mvn` | Run `cd backend && mvn -B verify`; CI shows the same output. |
| Service restarts / "out of memory" | Free containers have little RAM. `JAVA_OPTS` in the Dockerfile already uses a small footprint; try `-Xmx256m` via the `JAVA_OPTS` environment variable. |
| Page refresh on `/students/3/edit` shows an error | Make sure `SpaWebConfig.java` is present (it forwards unknown paths to `index.html`). |
| Data disappears after restart | You are on the in-memory H2 database - do Step 3. |
