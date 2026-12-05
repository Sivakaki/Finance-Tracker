# 📊 FinTrack: Personal Finance Dashboard

FinTrack is a modern, responsive, and feature-rich **Personal Finance Dashboard** built with React. It helps users manage their income, track expenses, set budget limits, monitor savings goals, and gain actionable insights into their financial health. 

The application utilizes local storage for persistent data, supports both light and dark modes, and displays key trends using beautiful interactive charts.

---

## ✨ Features

### 1. 📈 Comprehensive Dashboard & KPIs
- **Key Metrics**: Track Total Income, Total Expenses, Net Savings, and Savings Rate at a glance.
- **Dynamic Month Navigation**: Easily browse financial data month-by-month with standard forward/backward controls.
- **Smart Financial Health Score**: A dynamic 0–100 score calculated based on:
  - Savings rate performance (40% weight)
  - Budget compliance and over-spend monitoring (40% weight)
  - Savings goals progress (20% weight)
- **AI-Style Actionable Insights**: Automatically generates alerts, warnings, and positive reinforcement depending on your spending habits, budget limits, and financial milestones.

### 2. 💸 Detailed Transaction Management
- Log transactions as either **Income** or **Expense**.
- Categorize transactions under predefined fields (e.g., Housing, Food & Dining, Travel, Freelance, Investments).
- Quick actions to add, update, or delete transactions.
- **Export to CSV**: Download your monthly transactions as a CSV spreadsheet with a single click.

### 3. 🛡️ Budget Planner
- Establish monthly limits for individual expense categories.
- Real-time progress bars showing budget utilization percentages.
- Visual alerts (red warning indicators) when a category exceeds its allocated budget.

### 4. 🎯 Savings Goals Tracker
- Define savings goals with target amounts and deadlines.
- Track days remaining until the goal deadline.
- Log contributions directly to specific goals with automated progress tracking.

### 5. 📊 Visual Analytics (Interactive Charts)
- **6-Month Trend Chart**: A smooth Area Chart (via Recharts) tracking Income vs. Expenses over the last six months.
- **Spending Split**: An interactive Pie Chart visualizing the percentage distribution of expenses across categories.

### 6. 🌗 Theme Engine & UX
- Native **Light Mode** and **Dark Mode** toggle.
- Glassmorphic UI design panels with smooth hover effects, micro-animations, and full responsiveness across devices.
- Local storage sync to persist all user transaction history, settings, and theme preferences.

---

## 🛠️ Tech Stack

- **Frontend Framework**: [React 18](https://react.dev/)
- **Visualizations / Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Styling**: Vanilla CSS (utilizing custom variables, CSS grids, and flex layouts)
- **Utilities**: `uuid` (for unique transaction & goal identifiers)
- **Build System**: Create React App (react-scripts)

---

## 📁 Directory Structure

```text
finance-dashboard/
├── index.html              # HTML entry point
├── vite.config.js          # Vite config
├── src/
│   ├── components/         # React UI Components
│   │   ├── Analytics.jsx   # Visual charts and summaries page
│   │   ├── Budgets.jsx     # Budget limits builder and progress bars
│   │   ├── Dashboard.jsx   # Main overview, health score, and insights
│   │   ├── Goals.jsx       # Savings goal logger
│   │   ├── Sidebar.jsx     # Primary navigation and theme/data settings
│   │   └── Transactions.jsx# Detailed list & creation of records
│   ├── context/
│   │   └── FinanceContext.jsx # Global state manager (Reducers, actions, computed helpers)
│   ├── utils/
│   │   └── formatters.js   # Indian Rupee formatting, CSV exporter, date utilities
│   ├── App.jsx             # Root layout and tab router
│   ├── App.css             # Main layout styles
│   ├── index.jsx           # React mounting file
│   └── index.css           # Global theme variables, reset styles, and scrollbars
├── package.json            # Node dependencies and scripts
└── README.md               # Documentation (this file)
```

---

## 🚀 Getting Started

Follow these steps to set up and run the project locally on your machine.

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v16+ recommended).

### Installation
1. Clone or navigate to the project directory:
   ```bash
   cd finance-dashboard
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

### Running the App
Start the local development server:
```bash
npm run dev
```
The app will run at [http://localhost:3000](http://localhost:3000) in your web browser.

### Building for Production
Create an optimized production build of the project:
```bash
npm run build
```
This builds the app for production to the `dist` folder. It correctly bundles React in production mode and optimizes the build for the best performance.

---

## 🌐 Localization & Customization

- **Indian Rupee Formatting**: FinTrack is preset to use Indian Standard currency formatting (`en-IN` / `₹`). Large figures are formatted to Lakhs (`L`) and Thousands (`K`) where appropriate. You can change the currency settings under [src/utils/formatters.js](file:///c:/Users/sivak/OneDrive/Documents/WEB%20DEV/projects/React%20Projects/finance-dashboard/src/utils/formatters.js).
- **Categories & Colors**: Custom categories and their corresponding colors can be easily updated in [src/context/FinanceContext.jsx](file:///c:/Users/sivak/OneDrive/Documents/WEB%20DEV/projects/React%20Projects/finance-dashboard/src/context/FinanceContext.jsx).
