# TaskFlow — Team Task Manager

A production-ready full-stack **MERN** application for managing team projects and tasks with role-based access control.

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Backend Setup
```bash
cd backend
npm install
# Edit .env — set your MONGO_URI and JWT_SECRET
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

The app will be available at **http://localhost:3000**

---

## 🏗️ Architecture

```
TeamTaskManager/
├── backend/
│   ├── config/          # DB connection
│   ├── controllers/     # Business logic
│   ├── middleware/       # Auth, error handling, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   └── server.js        # Express entry point
│
└── frontend/
    └── src/
        ├── components/  # Reusable UI components
        ├── pages/       # Route-level page components
        ├── redux/       # Redux Toolkit slices + store
        ├── services/    # Axios API instance
        └── utils/       # Helper functions
```

## 🔐 Roles

| Feature | Admin | Member |
|---|---|---|
| Create projects | ✅ | ❌ |
| Add/remove members | ✅ | ❌ |
| Create/assign/delete tasks | ✅ | ❌ |
| Update task status | ✅ | ✅ |
| View assigned projects | ✅ | ✅ |
| Manage team roles | ✅ | ❌ |

## 📡 API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Private |
| GET | /api/users | Admin |
| GET | /api/users/dashboard | Private |
| POST | /api/projects | Admin |
| GET | /api/projects | Private |
| GET | /api/projects/:id | Private |
| PUT | /api/projects/:id | Admin |
| DELETE | /api/projects/:id | Admin |
| POST | /api/tasks | Admin |
| GET | /api/tasks | Private |
| GET | /api/tasks/project/:id | Private |
| PUT | /api/tasks/:id | Private |
| DELETE | /api/tasks/:id | Admin |

## 🎨 Tech Stack

- **Frontend**: React 18, Redux Toolkit, React Router v6, Tailwind CSS v3, Recharts
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs
- **Security**: Helmet, CORS, Rate Limiting, Input validation

## ⚙️ Environment Variables

### Backend (`.env`)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/team_task_manager
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

### Frontend (`.env`)
```
VITE_API_URL=http://localhost:5000/api
```
