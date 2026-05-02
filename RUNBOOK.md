## Runbook (Local Development)

### Prerequisites
- Node.js 18+
- Java 17 (Temurin recommended)
- Maven 3.9+
- Python 3.10+
- MySQL 8+

### 1) Database
Create a DB and user (or use Docker MySQL). Schema is in `database/init.sql`.

### 2) ML Service
From `ml-service/`:
- Create venv and install:
  - `python -m venv .venv`
  - Windows PowerShell: `.venv\\Scripts\\Activate.ps1`
  - `pip install -r requirements.txt`
- Train model:
  - `python train.py`
- Run API:
  - `python app.py`
API runs at `http://localhost:5000`

### 3) Backend (Spring Boot)
From `backend/`:
- Configure DB and ML URL in `src/main/resources/application.properties`
- Run:
  - `mvn spring-boot:run`
Backend runs at `http://localhost:8080`

### 4) Frontend (React)
From `frontend/`:
- `npm install`
- `npm run dev`
Frontend runs at `http://localhost:5173`

