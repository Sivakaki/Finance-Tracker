# BalanceIQ — Personal Finance Dashboard

A full-stack personal finance management application built with React, Vite, Express, and MongoDB. BalanceIQ helps users track income and expenses, manage multiple wallets, set budgets and financial goals, automate recurring transactions, and visualize spending patterns through interactive analytics.

---

## Features

- **Authentication & Security**
  - JWT-based authentication with access & refresh tokens (`httpOnly` cookies)
  - User registration, login, forgot password, and reset password flows
  - Rate limiting and protected routes
- **Dashboard & Analytics**
  - Overview of total balance, income, expenses, and savings
  - Interactive charts powered by Recharts
- **Transactions**
  - Create, edit, delete, and filter income/expense transactions
  - Bulk CSV transaction import
- **Wallets**
  - Manage multiple accounts/wallets with automatic balance adjustments
- **Budgets**
  - Set category-based spending limits and track budget utilization
- **Financial Goals**
  - Create and track progress toward savings and financial targets
- **Recurring Transactions**
  - Schedule automated recurring income/expenses via background cron jobs (`node-cron`)
- **Categories & Households**
  - Custom transaction categories
  - Household sharing support
- **Settings**
  - User profile and preference management

---

## Tech Stack

### Frontend
- **Framework:** React 18 + Vite
- **Routing:** React Router DOM v7
- **Charts:** Recharts
- **Icons:** Lucide React
- **HTTP Client:** Axios
- **Notifications:** React Hot Toast

### Backend
- **Runtime & Framework:** Node.js + Express (ES Modules)
- **Database:** MongoDB + Mongoose
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` + `cookie-parser`
- **File Uploads & CSV:** `multer` + `csv-parser`
- **Scheduling:** `node-cron`
- **Security:** `cors`, `express-rate-limit`

---

## Project Structure

```text
finance-dashboard/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection (db.js)
│   │   ├── controllers/     # Route handlers (auth, transactions, budgets, wallets, goals, etc.)
│   │   ├── jobs/            # Scheduled cron jobs (recurringJob.js)
│   │   ├── middleware/      # Auth, error handling, rate limiting, file upload
│   │   ├── models/          # Mongoose schemas (User, Transaction, Wallet, Budget, etc.)
│   │   ├── routes/          # Express API routes
│   │   ├── utils/           # Helpers (ApiError, ApiResponse, asyncHandler, wallet balance)
│   │   ├── app.js           # Express app configuration
│   │   ├── constants.js     # App constants
│   │   └── server.js        # Server entry point
│   ├── .env.example         # Environment variable template
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/             # Axios instance & API configuration
    │   ├── components/      # UI components (Dashboard, Analytics, Transactions, Budgets, etc.)
    │   │   └── auth/        # Login, Register, ForgotPassword, ResetPassword
    │   ├── context/         # AuthContext & FinanceContext
    │   ├── utils/           # Formatting helpers
    │   ├── App.jsx
    │   └── index.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas cluster)

### 1. Clone the repository

```bash
git clone <repository-url>
cd finance-dashboard
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` based on `.env.example`:

```env
PORT=5000
JWT_ACCESS_SECRET=change_this_access_secret_in_production
JWT_REFRESH_SECRET=change_this_refresh_secret_in_production
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development

MONGODB_USERNAME="<username>"
MONGODB_PASSWORD="<password>"
MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.cryhiqo.mongodb.net"
```

Start the backend server:

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

### 3. Frontend Setup

Open a new terminal in the `frontend/` directory:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend API at `http://localhost:5000`.

---

## Available Scripts

### Backend (`backend/`)
- `npm run dev` — Start the Express server with `nodemon` for development
- `npm start` — Start the Express server with `node`

### Frontend (`frontend/`)
- `npm run dev` — Start the Vite development server
- `npm run build` — Build the production bundle
- `npm run preview` — Preview the production build locally
