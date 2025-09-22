# Issue Tracker

A simple issue tracking system with Python backend and Angular frontend.

## What it does

**Backend API:**
- `GET /health` - health check
- `GET /issues` - list issues with search, filters, sorting, pagination
- `GET /issues/:id` - get single issue
- `POST /issues` - create new issue
- `PUT /issues/:id` - update issue

**Frontend:**
- Issues table with filtering and search
- Create and edit issues
- View issue details
- Responsive design

## Tech Stack

- Python FastAPI backend
- Angular frontend with Material UI
- In-memory data storage

## Setup

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend  
```bash
cd frontend
npm install
npm start
```

The API runs on http://localhost:8000 and frontend on http://localhost:4200

## Usage

Open http://localhost:4200 to use the app. You can:
- Browse issues in the table
- Search and filter issues  
- Create new issues
- Edit existing issues
- Click rows to see details

