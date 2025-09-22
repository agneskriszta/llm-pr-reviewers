# Product Management Frontend

React + Vite + TypeScript + Tailwind CSS frontend for the FastAPI backend in `../03_python_fastapi_project`.

## Features

- List products (GET /products/)
- Create product (POST /products/)
- Edit product (PUT /products/{id})
- Delete product (DELETE /products/{id})
- Modal forms, validation, optimistic refresh

## Prerequisites

- Node.js 18+ (ensure npm available)
- Running backend API (FastAPI) on http://localhost:8000 (default). Start it first.

## Backend Quick Start (from repo root)

```
cd 03_python_fastapi_project
uv run uvicorn main:app --reload --port 8000
```

## Configure API URL (optional)

Create `.env` in this folder:

```
VITE_API_BASE_URL=http://localhost:8000
```

## Install & Run Frontend

```
cd 05_design
npm install
npm run dev
```

Open the displayed local URL (usually http://localhost:5173 ).

## Build for Production

```
npm run build
npm run preview
```

## Project Structure

- `src/api.ts` – Fetch helpers for backend endpoints
- `src/types.ts` – Shared TypeScript interfaces
- `src/components/Modal.tsx` – Accessible modal component
- `src/App.tsx` – Main product management UI
- `tailwind.config.js` – Tailwind configuration

## Notes

The UI aims to follow the referenced Figma design using Tailwind utility classes. Adjust colors or spacing in `tailwind.config.js` as needed to refine the visual match.
