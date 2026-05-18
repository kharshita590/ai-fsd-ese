# EmpAI — Employee Performance Analytics & Recommendation System

A full-stack MERN application with AI-powered HR analytics.

## Tech Stack
- **Frontend**: React 18, React Router v6, Axios, react-hot-toast
- **Backend**: Node.js, Express.js, express-validator
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs
- **AI**: OpenRouter API (Mistral-7B)
- **Deployment**: Render (backend), Render Static Site (frontend)

---

## Project Structure
```
employee-ai-app/
├── backend/
│   ├── config/        db.js
│   ├── controllers/   authController.js  employeeController.js  aiController.js
│   ├── middleware/    auth.js (JWT protect)  errorHandler.js
│   ├── models/        Employee.js  User.js
│   ├── routes/        auth.js  employees.js  ai.js
│   ├── .env.example
│   └── server.js
├── frontend/
│   ├── public/        index.html
│   └── src/
│       ├── api/       index.js (Axios + all API calls)
│       ├── context/   AuthContext.js
│       ├── components/ Navbar.js
│       ├── pages/     Login  Signup  Dashboard  EmployeeList
│       │              AddEmployee  EmployeeDetail  AIRecommendations
│       ├── App.js
│       └── App.css    (design system + global styles)
├── render.yaml
└── package.json
```

---

## Setup & Run Locally

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd employee-ai-app
npm run install-all
```

### 2. Configure Backend `.env`
```bash
cd backend
cp .env.example .env
```
Fill in:
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/employeeDB
JWT_SECRET=your_secret_key
OPENROUTER_API_KEY=sk-or-...
```
Get a free OpenRouter key at https://openrouter.ai

### 3. Run Both Servers
```bash
# From root
npm install          # installs concurrently
npm run dev          # starts backend :5000 + frontend :3000
```

---

## API Endpoints

### Auth
| Method | Endpoint         | Auth | Description      |
|--------|-----------------|------|------------------|
| POST   | /api/auth/signup | ❌   | Register user    |
| POST   | /api/auth/login  | ❌   | Login, get JWT   |
| GET    | /api/auth/me     | ✅   | Get current user |

### Employees
| Method | Endpoint                          | Auth | Description         |
|--------|----------------------------------|------|---------------------|
| POST   | /api/employees                   | ✅   | Add employee        |
| GET    | /api/employees                   | ✅   | All employees       |
| GET    | /api/employees/:id               | ✅   | Single employee     |
| PUT    | /api/employees/:id               | ✅   | Update employee     |
| DELETE | /api/employees/:id               | ✅   | Delete employee     |
| GET    | /api/employees/search?department=X | ✅ | Search/filter      |

### AI
| Method | Endpoint       | Auth | Description                    |
|--------|---------------|------|--------------------------------|
| POST   | /api/ai/recommend | ✅ | Individual AI recommendation |
| GET    | /api/ai/rank   | ✅   | Rank all + team AI analysis   |

### Sample Request — Add Employee
```json
POST /api/employees
Authorization: Bearer <token>
{
  "name": "Aman Verma",
  "email": "aman@gmail.com",
  "department": "Development",
  "skills": ["React", "Node.js", "MongoDB"],
  "performanceScore": 85,
  "experience": 3
}
```

---

## Deployment on Render

### Backend
1. New **Web Service** → connect GitHub repo
2. Root dir: `backend`, Build: `npm install`, Start: `node server.js`
3. Add environment variables (MONGO_URI, JWT_SECRET, OPENROUTER_API_KEY)

### Frontend
1. New **Static Site** → same repo
2. Root dir: `frontend`, Build: `npm run build`, Publish: `build`
3. Add env var: `REACT_APP_API_URL=https://your-backend.onrender.com/api`

---

## Features
- 🔐 JWT Authentication with bcrypt password hashing
- 👥 Full CRUD for employee management
- 🔍 Search & filter by department / name / score range
- 🤖 AI promotion/training recommendations per employee
- 📊 Team-wide AI ranking and analysis
- 📱 Responsive dark-themed UI
- ✅ Input validation (frontend + backend)
- 🛡 Protected routes on both frontend and backend

---

## Git Commit Strategy
```
feat: initial project setup with MERN stack
feat: add JWT authentication (signup/login)
feat: implement Employee CRUD APIs
feat: add AI recommendation integration
feat: build React frontend with all pages
feat: add search and filter functionality
chore: add deployment config (render.yaml)
docs: update README
```
# ai-fsd-ese
