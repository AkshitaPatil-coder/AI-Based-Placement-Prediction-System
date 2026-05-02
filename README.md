# AI-Based Placement Prediction System

## Run with **zero local installation** (browser-only)

Use **GitHub Codespaces** so you don't need to install Java / Python / Node / MySQL locally.

1. Push this repository to GitHub.
2. On GitHub: **Code → Codespaces → Create codespace**.
3. In the Codespaces terminal, run:

```bash
docker compose up --build
```

4. Open the forwarded port **5173** (Frontend).

### URLs
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8080`
- ML service: `http://localhost:5000`

---

## Run locally with Docker (recommended on Windows)

**Prerequisite:** Docker Desktop installed and running.

```powershell
cd "d:\AI-Based Placement Prediction System"
docker compose up --build
```

Open `http://localhost:5173`.

Stop:

```powershell
docker compose down
```

---

## Run locally without Docker (full local toolchain)

You must install: **MySQL 8**, **Python 3.11+**, **JDK 17 + Maven**, **Node.js 20+**.

### 1) Start ML service

```powershell
cd "d:\AI-Based Placement Prediction System\ml-service"
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
py app.py
```

### 2) Start backend (new terminal)

```powershell
cd "d:\AI-Based Placement Prediction System\backend"
$env:SPRING_DATASOURCE_URL = "jdbc:mysql://localhost:3306/placement_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:SPRING_DATASOURCE_USERNAME = "placement_user"
$env:SPRING_DATASOURCE_PASSWORD = "placement_pass"
$env:ML_SERVICE_BASE_URL = "http://localhost:5000"
$env:JWT_SECRET = "change_me_to_a_long_random_secret_for_prod"
mvn spring-boot:run
```

### 3) Start frontend (new terminal)

```powershell
cd "d:\AI-Based Placement Prediction System\frontend"
npm install
$env:VITE_API_BASE_URL = "http://localhost:8080"
npm run dev
```

Open `http://localhost:5173`.

## AI-Based Placement Prediction System (Full Stack + ML Microservice)

Production-style, interview-ready project using:
- **Frontend**: React (Vite) + React Router
- **Backend**: Java Spring Boot (REST, JWT, roles, validation, logging)
- **ML Service**: Python Flask + Scikit-learn Random Forest
- **Database**: MySQL (users + predictions)
- **DevOps**: Dockerfiles + `docker-compose.yml`

### Architecture
Frontend → Backend → ML API → Database

- Frontend calls Backend for auth and prediction.
- Backend validates input, persists users + prediction history to MySQL, and calls ML microservice for inference.
- ML microservice hosts the trained Random Forest model and exposes `POST /predict`.

### Repo structure
```
/backend
/frontend
/ml-service
/database
docker-compose.yml
```

### Run (Docker)
1. Install Docker Desktop.
2. From project root:
   - `docker compose up --build`
3. Open:
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:8080`
   - ML service: `http://localhost:5000`

### Local run (no Docker)
See `RUNBOOK.md`.

