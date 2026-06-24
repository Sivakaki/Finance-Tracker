import React, { createContext, useContext, useReducer, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

const FinanceContext = createContext();

const CATEGORIES = {
  income: [
    "Salary",
    "Freelance",
    "Investments",
    "Rental",
    "Side Business",
    "Other Income",
  ],
  expense: [
    "Housing",
    "Food & Dining",
    "Transportation",
    "Healthcare",
    "Entertainment",
    "Shopping",
    "Utilities",
    "Education",
    "Insurance",
    "Subscriptions",
    "Travel",
    "Personal Care",
    "Other",
  ],
};

const CATEGORY_COLORS = {
  Salary: "#2563EB",
  Freelance: "#7C3AED",
  Investments: "#059669",
  Rental: "#D97706",
  "Side Business": "#DC2626",
  "Other Income": "#0891B2",
  Housing: "#DC2626",
  "Food & Dining": "#D97706",
  Transportation: "#2563EB",
  Healthcare: "#059669",
  Entertainment: "#7C3AED",
  Shopping: "#F59E0B",
  Utilities: "#6366F1",
  Education: "#0891B2",
  Insurance: "#84CC16",
  Subscriptions: "#EC4899",
  Travel: "#14B8A6",
  "Personal Care": "#F97316",
  Other: "#9CA3AF",
};

const initialState = {
  transactions: [],
  budgets: [],
  goals: [],
  theme: "light",
  activeTab: "dashboard",
  selectedMonth: new Date().getMonth(),
  selectedYear: new Date().getFullYear(),
};

function reducer(state, action) {
  switch (action.type) {
    case "HYDRATE":
      return { ...state, ...action.payload };
    case "SET_THEME":
      return { ...state, theme: action.payload };
    case "SET_TAB":
      return { ...state, activeTab: action.payload };
    case "SET_MONTH":
      return {
        ...state,
        selectedMonth: action.payload.month,
        selectedYear: action.payload.year,
      };
    case "ADD_TRANSACTION":
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };
    case "DELETE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    case "UPDATE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t,
        ),
      };
    case "ADD_BUDGET":
      return { ...state, budgets: [...state.budgets, action.payload] };
    case "UPDATE_BUDGET":
      return {
        ...state,
        budgets: state.budgets.map((b) =>
          b.id === action.payload.id ? action.payload : b,
        ),
      };
    case "DELETE_BUDGET":
      return {
        ...state,
        budgets: state.budgets.filter((b) => b.id !== action.payload),
      };
    case "ADD_GOAL":
      return { ...state, goals: [...state.goals, action.payload] };
    case "UPDATE_GOAL":
      return {
        ...state,
        goals: state.goals.map((g) =>
          g.id === action.payload.id ? action.payload : g,
        ),
      };
    case "DELETE_GOAL":
      return {
        ...state,
        goals: state.goals.filter((g) => g.id !== action.payload),
      };
    case "RESET_DATA":
      return { ...initialState, theme: state.theme };
    case "CLEAR_ALL_DATA":
      return {
        ...initialState,
        theme: state.theme,
        transactions: [],
        budgets: [],
        goals: [],
      };
    default:
      return state;
  }
}

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("finance_dashboard_v1");
      if (saved) {
        dispatch({ type: "HYDRATE", payload: JSON.parse(saved) });
      }
    } catch (e) {
      /* first run */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("finance_dashboard_v1", JSON.stringify(state));
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state]);

  const addTransaction = (data) =>
    dispatch({ type: "ADD_TRANSACTION", payload: { id: uuidv4(), ...data } });
  const deleteTransaction = (id) =>
    dispatch({ type: "DELETE_TRANSACTION", payload: id });
  const updateTransaction = (data) =>
    dispatch({ type: "UPDATE_TRANSACTION", payload: data });

  const addBudget = (data) =>
    dispatch({ type: "ADD_BUDGET", payload: { id: uuidv4(), ...data } });
  const updateBudget = (data) =>
    dispatch({ type: "UPDATE_BUDGET", payload: data });
  const deleteBudget = (id) => dispatch({ type: "DELETE_BUDGET", payload: id });

  const addGoal = (data) =>
    dispatch({ type: "ADD_GOAL", payload: { id: uuidv4(), ...data } });
  const updateGoal = (data) => dispatch({ type: "UPDATE_GOAL", payload: data });
  const deleteGoal = (id) => dispatch({ type: "DELETE_GOAL", payload: id });
  const contributeToGoal = (id, amount) => {
    const goal = state.goals.find((g) => g.id === id);
    if (goal)
      updateGoal({
        ...goal,
        saved: Math.min(goal.target, goal.saved + amount),
      });
  };

  const toggleTheme = () =>
    dispatch({
      type: "SET_THEME",
      payload: state.theme === "light" ? "dark" : "light",
    });
  const setTab = (tab) => dispatch({ type: "SET_TAB", payload: tab });
  const setMonth = (month, year) =>
    dispatch({ type: "SET_MONTH", payload: { month, year } });

  const resetData = () => dispatch({ type: "RESET_DATA" });
  const clearAllData = () => dispatch({ type: "CLEAR_ALL_DATA" });

  // Computed values
  const getMonthTransactions = (month, year) =>
    state.transactions.filter((t) => {
      const [y, m] = t.date.split("-").map(Number);
      return m - 1 === month && y === year;
    });

  const getMonthSummary = (month, year) => {
    const txns = getMonthTransactions(month, year);
    const income = txns
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expenses = txns
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    return { income, expenses, net: income - expenses, txns };
  };

  const getLast6MonthsData = () => {
    const data = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const summary = getMonthSummary(d.getMonth(), d.getFullYear());
      data.push({
        month: d.toLocaleString("default", { month: "short" }),
        year: d.getFullYear(),
        income: summary.income,
        expenses: summary.expenses,
        net: summary.net,
      });
    }
    return data;
  };

  const getCategoryBreakdown = (month, year) => {
    const txns = getMonthTransactions(month, year).filter(
      (t) => t.type === "expense",
    );
    const map = {};
    txns.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return Object.entries(map)
      .map(([category, amount]) => ({
        category,
        amount,
        color: CATEGORY_COLORS[category] || "#9CA3AF",
      }))
      .sort((a, b) => b.amount - a.amount);
  };

  const getBudgetStatus = (month, year) => {
    const txns = getMonthTransactions(month, year).filter(
      (t) => t.type === "expense",
    );
    return state.budgets.map((budget) => {
      const spent = txns
        .filter((t) => t.category === budget.category)
        .reduce((s, t) => s + t.amount, 0);
      return {
        ...budget,
        spent,
        remaining: budget.limit - spent,
        pct: Math.min(100, (spent / budget.limit) * 100),
      };
    });
  };

  return (
    <FinanceContext.Provider
      value={{
        ...state,
        CATEGORIES,
        CATEGORY_COLORS,
        addTransaction,
        deleteTransaction,
        updateTransaction,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        updateGoal,
        deleteGoal,
        contributeToGoal,
        toggleTheme,
        setTab,
        setMonth,
        getMonthTransactions,
        getMonthSummary,
        getLast6MonthsData,
        getCategoryBreakdown,
        getBudgetStatus,
        resetData,
        clearAllData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export const useFinance = () => useContext(FinanceContext);
export { CATEGORY_COLORS };
