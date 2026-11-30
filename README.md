# Divinity Pictures VFX — Full Stack Application

Divinity Pictures VFX is an award-winning visual effects studio website and production portfolio featuring an interactive admin management CMS, modern dark-mode cinematic styling, and a Python FastAPI backend with SQLite persistence.

---

## Project Structure

```
Divinity Pictures/
├── backend/                       # Python FastAPI Backend & SQLite Database
│   ├── divinity.db               # SQLite database (auto-created & seeded)
│   ├── main.py                   # FastAPI app entry point & CORS
│   ├── config.py                 # Backend configuration & JWT settings
│   ├── database.py               # SQLAlchemy SQLite engine & session
│   ├── models.py                 # SQLAlchemy relational ORM models
│   ├── schemas.py                # Pydantic v2 validation schemas
│   ├── auth.py                   # Password hashing, JWT & OAuth2
│   ├── seed.py                   # Automated database seeder
│   ├── requirements.txt          # Python dependencies
│   ├── routers/                  # Modular REST routers
│   │   ├── auth.py               # /api/auth (Login, Signup, OAuth2)
│   │   ├── services.py           # /api/services (CRUD)
│   │   ├── projects.py           # /api/projects (CRUD)
│   │   ├── recommendations.py    # /api/recommendations (CRUD)
│   │   ├── showreels.py          # /api/showreels (CRUD)
│   │   ├── contact.py            # /api/contact (Client inquiries)
│   │   ├── uploads.py            # /api/upload (Poster & thumbnail uploads)
│   │   └── system.py             # /api/system (Health & database reset)
│   └── tests/
│       └── test_api.py           # Automated test suite (11/11 tests)
│
├── frontend/                      # React (Vite) Application
│   ├── public/                   # Static assets & icons
│   ├── src/                      # React components, styles, data, and context
│   │   ├── admin/                # Admin CMS portal & dashboard
│   │   ├── components/           # Public portfolio components (Hero, Projects, Services...)
│   │   ├── context/              # Global DataContext (synced with FastAPI)
│   │   ├── data/                 # Initial seed records & fallbacks
│   │   ├── services/api.js       # Typed API client interfacing with FastAPI
│   │   └── App.jsx               # Application routing
│   ├── package.json              # Frontend scripts & dependencies
│   ├── vite.config.js            # Vite build & reverse-proxy config
│   └── index.html                # Single-page application entry HTML
│
├── start.bat                      # Unified 1-click startup script (Backend + Frontend + DB)
├── stop.bat                       # 1-click script to stop all running servers
└── README.md
```

---

## Quick Start (1-Click)

Double click or run `start.bat` from the root directory:

```cmd
start.bat
```

This single command:
1. Detects your Python and Node environments.
2. Initializes and seeds the SQLite database (`backend/divinity.db`).
3. Starts the **FastAPI Backend** on `http://127.0.0.1:8000`.
4. Starts the **React Frontend** on `http://localhost:5173`.
5. Automatically opens the application in your browser.

To stop both servers at any time, run:
```cmd
stop.bat
```

---

## Manual Launch (Alternative)

### 1. Backend (FastAPI + SQLite)
```cmd
cd backend
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
- **API Docs (Swagger)**: http://127.0.0.1:8000/docs
- **Health Check**: http://127.0.0.1:8000/api/system/health

### 2. Frontend (React + Vite)
```cmd
cd frontend
npm install
npm run dev
```
- **Public Website**: http://localhost:5173/
- **Admin Dashboard**: http://localhost:5173/admin

---

## Default Admin Credentials

- **Email**: `admin@divinitypictures.com`
- **Password**: `admin`
- **Role**: `Super Admin`
- **OAuth 2.0**: Click *"Continue with Google (OAuth 2.0)"* on the Admin Sign-in screen.
