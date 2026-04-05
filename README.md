# Ad Agency Full Stack Developer Assessment

## Overview

This project is a complete full-stack implementation of a **Campaign Performance Dashboard system** for an advertising agency.

It includes:

* A responsive frontend dashboard with analytics and charts
* A backend REST API with authentication and campaign management
* An AI microservice for generating ad copy
* A real-time notification system using WebSockets
* Solutions to timed technical challenges (Section 3)

The goal of this project is to demonstrate strong skills in **full-stack development, system design, performance optimization, and real-time data handling**.

---

## Tech Stack

### Frontend

* React 18 (Hooks)
* Tailwind CSS
* Recharts
* jsPDF

### Backend

* Node.js
* Express
* PostgreSQL
* JWT Authentication
* Socket.io

### AI Microservice

* Node.js + Express
* OpenAI API
* Server-Sent Events (SSE)
* Docker-ready setup

---

## Project Structure

```
ad-agency-assessment/
├── backend/
├── frontend/
├── ai-microservice/
├── section-3/
└── README.md
```

---

## Features

### 1. Campaign Dashboard (Frontend)

* Responsive UI (desktop, tablet, mobile)
* Sidebar navigation with client filtering
* KPI cards (Spend, Clicks, Conversions, CTR, ROAS)
* Recharts line chart for performance trends
* Campaign table with sorting and filtering
* Search functionality
* Dark mode with localStorage persistence
* Real-time notifications panel

---

### 2. AI Brief Builder

* Multi-step form (4 steps)
* Form validation
* Structured brief generation
* Export to PDF functionality

---

### 3. Backend API (Campaign Management)

* Express REST API
* JWT authentication system
* Protected routes
* CRUD operations for campaigns
* Soft delete using `deleted_at`
* Pagination, filtering, sorting
* Input validation

---

### 4. AI Microservice (Task 2.2)

* Independent Express service
* OpenAI integration for ad copy generation
* SSE streaming support for real-time text generation
* Endpoints:

    * `POST /generate/copy` (streaming)
    * `POST /generate/social`
    * `POST /generate/hashtags`
    * `GET /health`
* Environment-based configuration

---

### 5. Real-Time Notifications (Task 2.3)

* Socket.io WebSocket implementation
* Alerts triggered when:

    * CTR drops below threshold
    * Spend exceeds budget threshold
* Notifications:

    * Appear instantly in frontend
    * Update unread count badge
    * Persist in PostgreSQL database

---

## Setup Instructions

### 1. PostgreSQL Setup

Create database:

```sql
CREATE DATABASE ad_agency;
```

Run schema:

```powershell
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -d ad_agency -f ".\backend\sql\schema.sql"
```

Run seed:

```powershell
& "C:\Program Files\PostgreSQL\15\bin\psql.exe" -U postgres -d ad_agency -f ".\backend\seed\seed.sql"
```

---

### 2. Backend Setup

```powershell
cd backend
npm install
npm run dev
```

Backend runs at:

```
http://localhost:5000
```

#### `.env`

```
PORT=5000
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/ad_agency
JWT_SECRET=your_secret_key
```

---

### 3. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

---

### 4. AI Microservice Setup

```powershell
cd ai-microservice
npm install
npm run dev
```

Runs at:

```
http://localhost:5001
```

#### `.env`

```
PORT=5001
OPENAI_API_KEY=your_api_key
MODEL_NAME=gpt-4.1-mini
```

---

## Testing the System

### Authentication

```powershell
$login = Invoke-RestMethod -Uri http://localhost:5000/auth/login -Method POST -Body (@{
    email = "admin@agency.com"
    password = "admin123"
} | ConvertTo-Json) -ContentType "application/json"

$token = $login.token
```

---

### Trigger Real-Time Alert

```powershell
$campaigns = Invoke-RestMethod -Uri http://localhost:5000/campaigns -Method GET -Headers @{ Authorization = "Bearer $token" }
$campaignId = $campaigns[0].id

Invoke-RestMethod -Uri "http://localhost:5000/campaigns/$campaignId" -Method PUT -Headers @{ Authorization = "Bearer $token" } -Body (@{
    spend = 49000
    clicks = 100
    impressions = 100000
    conversions = 5
} | ConvertTo-Json) -ContentType "application/json"
```

Expected:

* Notification appears instantly in UI
* Unread count increases
* Entry saved in database

Check DB:

```sql
SELECT * FROM notifications ORDER BY created_at DESC;
```

---

## Section 3 — Speed Tasks

All solutions are located in:

```
/section-3
```

### Q1 — Express Debugging

* Fixed SQL injection vulnerability
* Added parameterized queries
* Implemented proper error handling

File:

```
section-3/q1-express-debug-notes.md
```

---

### Q2 — useDebounce Hook

* Custom React hook to delay updates by 300ms
* Prevents unnecessary API calls
* Also integrated into frontend

Files:

```
section-3/q2-useDebounce.js
frontend/src/hooks/useDebounce.js
```

---

### Q3 — SQL Query (ROAS)

* Calculates top 5 campaigns per client
* Uses window functions and aggregation
* Filters last 30 days

File:

```
section-3/q3-top5-roas.sql
```

---

### Q4 — React Optimization

* Eliminated unnecessary re-renders
* Used `useMemo`, `useCallback`, `React.memo`

File:

```
section-3/q4-react-optimization.md
```

---

### Q5 — CRUD Scaffold

* Full Express CRUD example
* Includes soft delete and validation patterns

File:

```
section-3/q5-crud-scaffold-example.js
```

---

## Notes

* Dashboard uses mock JSON data as required
* Backend implements production-level patterns
* Real-time system is fully functional and persistent
* AI service supports streaming responses
* Section 3 answers are included as code files for evaluation

---

## Final Status

* Frontend: Complete
* Backend API: Complete
* AI Microservice: Complete
* Real-Time Notifications: Complete
* Section 3 Tasks: Complete

---
