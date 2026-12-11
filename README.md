# PulseWorks AI

Full-stack workspace and task intelligence application with a React + Vite frontend, an Express backend, Jest + Supertest API tests, and a GitHub Actions CI pipeline.

## Project Structure

```text
├── .github/
│   └── workflows/
│       └── ci.yml          # GitHub Actions CI workflow (backend tests + frontend build)
├── backend/                # Express API server & Jest + Supertest API test suite
│   ├── index.js
│   ├── package.json
│   └── test/
│       └── api.test.js
└── frontend/               # React + TypeScript + Vite web application
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    └── src/
```

## Getting Started

### 1. Backend (`backend/`)
```bash
cd backend
npm install
npm run dev        # Starts Express server on http://localhost:3001
```

Run API tests (Register, Login, Dashboard tasks, and Analytics task-data):
```bash
cd backend
npm test
```

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev        # Starts Vite dev server on http://localhost:5173
```

Build for production:
```bash
cd frontend
npm run build
```

For production deployments where the frontend is hosted separately from the backend, set `VITE_API_URL` to your backend base URL.

## CI/CD

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs automatically on `push` and `pull_request` to `main`:
- **`backend-test`**: Installs dependencies (`npm ci`) and runs `npm test` in `backend/`.
- **`frontend-build`**: Installs dependencies (`npm ci`) and runs `npm run build` in `frontend/`.
