import React, { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const FinanceContext = createContext();

export const CATEGORIES = {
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

export const CATEGORY_COLORS = {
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
  wallets: [],
  recurring: [],
  customCategories: [],
  theme: localStorage.getItem("balanceiq_theme") || "light",
  selectedMonth: new Date().getMonth(),
  selectedYear: new Date().getFullYear(),
  loadingData: false,
};

function reducer(state, action) {
  switch (action.type) {
    case "HYDRATE":
      return { ...state, ...action.payload };
    case "SET_LOADING":
      return { ...state, loadingData: action.payload };
    case "SET_THEME":
      return { ...state, theme: action.payload };
    case "SET_MONTH":
      return {
        ...state,
        selectedMonth: action.payload.month,
        selectedYear: action.payload.year,
      };
    case "ADD_TRANSACTION":
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case "UPDATE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          (t._id || t.id) === (action.payload._id || action.payload.id) ? action.payload : t
        ),
      };
    case "DELETE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.filter((t) => (t._id || t.id) !== action.payload),
      };
    case "ADD_BUDGET":
      return { ...state, budgets: [...state.budgets, action.payload] };
    case "UPDATE_BUDGET":
      return {
        ...state,
        budgets: state.budgets.map((b) =>
          (b._id || b.id) === (action.payload._id || action.payload.id) ? action.payload : b
        ),
      };
    case "DELETE_BUDGET":
      return {
        ...state,
        budgets: state.budgets.filter((b) => (b._id || b.id) !== action.payload),
      };
    case "ADD_GOAL":
      return { ...state, goals: [...state.goals, action.payload] };
    case "UPDATE_GOAL":
      return {
        ...state,
        goals: state.goals.map((g) =>
          (g._id || g.id) === (action.payload._id || action.payload.id) ? action.payload : g
        ),
      };
    case "DELETE_GOAL":
      return {
        ...state,
        goals: state.goals.filter((g) => (g._id || g.id) !== action.payload),
      };
    case "ADD_WALLET":
      return { ...state, wallets: [...state.wallets, action.payload] };
    case "DELETE_WALLET":
      return {
        ...state,
        wallets: state.wallets.filter((w) => (w._id || w.id) !== action.payload),
      };
    case "ADD_RECURRING":
      return { ...state, recurring: [...state.recurring, action.payload] };
    case "UPDATE_RECURRING":
      return {
        ...state,
        recurring: state.recurring.map((r) =>
          (r._id || r.id) === (action.payload._id || action.payload.id) ? action.payload : r
        ),
      };
    case "DELETE_RECURRING":
      return {
        ...state,
        recurring: state.recurring.filter((r) => (r._id || r.id) !== action.payload),
      };
    case "ADD_CATEGORY":
      return { ...state, customCategories: [...state.customCategories, action.payload] };
    case "DELETE_CATEGORY":
      return {
        ...state,
        customCategories: state.customCategories.filter((c) => (c._id || c.id) !== action.payload),
      };
    case "CLEAR_ALL_DATA":
      return { ...initialState, theme: state.theme };
    default:
      return state;
  }
}

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem("balanceiq_theme", state.theme);
  }, [state.theme]);

  const fetchAllData = useCallback(async () => {
    if (!isAuthenticated) return;
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const [txRes, budRes, goalRes, walRes, recRes, catRes] = await Promise.allSettled([
        api.get("/transactions"),
        api.get("/budgets"),
        api.get("/goals"),
        api.get("/wallets"),
        api.get("/recurring"),
        api.get("/categories"),
      ]);
      dispatch({
        type: "HYDRATE",
        payload: {
          transactions: txRes.status === "fulfilled" ? txRes.value.data.transactions || txRes.value.data : [],
          budgets: budRes.status === "fulfilled" ? budRes.value.data.budgets || budRes.value.data : [],
          goals: goalRes.status === "fulfilled" ? goalRes.value.data.goals || goalRes.value.data : [],
          wallets: walRes.status === "fulfilled" ? walRes.value.data.wallets || walRes.value.data : [],
          recurring: recRes.status === "fulfilled" ? recRes.value.data.recurring || recRes.value.data : [],
          customCategories: catRes.status === "fulfilled" ? catRes.value.data.categories || catRes.value.data : [],
        },
      });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const toggleTheme = () =>
    dispatch({ type: "SET_THEME", payload: state.theme === "light" ? "dark" : "light" });

  const setMonth = (month, year) =>
    dispatch({ type: "SET_MONTH", payload: { month, year } });

  const addTransaction = async (tx) => {
    const { data } = await api.post("/transactions", tx);
    dispatch({ type: "ADD_TRANSACTION", payload: data.transaction || data });
    fetchAllData();
  };

  const updateTransaction = async (tx) => {
    const id = tx._id || tx.id;
    const { data } = await api.put(`/transactions/${id}`, tx);
    dispatch({ type: "UPDATE_TRANSACTION", payload: data.transaction || data });
    fetchAllData();
  };

  const deleteTransaction = async (id) => {
    await api.delete(`/transactions/${id}`);
    dispatch({ type: "DELETE_TRANSACTION", payload: id });
    fetchAllData();
  };

  const addBudget = async (budget) => {
    const { data } = await api.post("/budgets", budget);
    dispatch({ type: "ADD_BUDGET", payload: data.budget || data });
  };

  const updateBudget = async (budget) => {
    const id = budget._id || budget.id;
    const { data } = await api.put(`/budgets/${id}`, budget);
    dispatch({ type: "UPDATE_BUDGET", payload: data.budget || data });
  };

  const deleteBudget = async (id) => {
    await api.delete(`/budgets/${id}`);
    dispatch({ type: "DELETE_BUDGET", payload: id });
  };

  const addGoal = async (goal) => {
    const { data } = await api.post("/goals", goal);
    dispatch({ type: "ADD_GOAL", payload: data.goal || data });
  };

  const updateGoal = async (goal) => {
    const id = goal._id || goal.id;
    const { data } = await api.put(`/goals/${id}`, goal);
    dispatch({ type: "UPDATE_GOAL", payload: data.goal || data });
  };

  const deleteGoal = async (id) => {
    await api.delete(`/goals/${id}`);
    dispatch({ type: "DELETE_GOAL", payload: id });
  };

  const addWallet = async (wallet) => {
    const { data } = await api.post("/wallets", wallet);
    dispatch({ type: "ADD_WALLET", payload: data.wallet || data });
  };

  const deleteWallet = async (id) => {
    await api.delete(`/wallets/${id}`);
    dispatch({ type: "DELETE_WALLET", payload: id });
  };

  const transferBetweenWallets = async (payload) => {
    await api.post("/wallets/transfer", payload);
    fetchAllData();
  };

  const addRecurring = async (payload) => {
    const { data } = await api.post("/recurring", payload);
    dispatch({ type: "ADD_RECURRING", payload: data.recurring || data });
  };

  const toggleRecurring = async (id, isActive) => {
    const { data } = await api.patch(`/recurring/${id}`, { isActive });
    dispatch({ type: "UPDATE_RECURRING", payload: data.recurring || data });
  };

  const deleteRecurring = async (id) => {
    await api.delete(`/recurring/${id}`);
    dispatch({ type: "DELETE_RECURRING", payload: id });
  };

  const addCategory = async (payload) => {
    const { data } = await api.post("/categories", payload);
    dispatch({ type: "ADD_CATEGORY", payload: data.category || data });
  };

  const deleteCategory = async (id) => {
    await api.delete(`/categories/${id}`);
    dispatch({ type: "DELETE_CATEGORY", payload: id });
  };

  const clearAllData = () => dispatch({ type: "CLEAR_ALL_DATA" });

  const getMonthSummary = useCallback(
    (month, year) => {
      let income = 0;
      let expenses = 0;
      for (const t of state.transactions) {
        const d = new Date(t.date);
        if (d.getMonth() === month && d.getFullYear() === year) {
          const amt = Number(t.amount) || 0;
          if (t.type === "income") income += amt;
          else if (t.type === "expense") expenses += amt;
        }
      }
      return { income, expenses, net: income - expenses };
    },
    [state.transactions]
  );

  const getLast6MonthsData = useCallback(() => {
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(state.selectedYear, state.selectedMonth - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const { income, expenses } = getMonthSummary(m, y);
      result.push({
        month: d.toLocaleString("en-US", { month: "short" }),
        income,
        expenses,
      });
    }
    return result;
  }, [state.selectedMonth, state.selectedYear, getMonthSummary]);

  const getCategoryBreakdown = useCallback(
    (month, year) => {
      const totals = {};
      for (const t of state.transactions) {
        if (t.type !== "expense") continue;
        const d = new Date(t.date);
        if (d.getMonth() === month && d.getFullYear() === year) {
          const cat = t.category || "Other";
          totals[cat] = (totals[cat] || 0) + (Number(t.amount) || 0);
        }
      }
      return Object.entries(totals)
        .map(([category, amount]) => ({
          category,
          amount,
          color: CATEGORY_COLORS[category] || "#9CA3AF",
        }))
        .sort((a, b) => b.amount - a.amount);
    },
    [state.transactions]
  );

  const getBudgetStatus = useCallback(
    (month, year) => {
      const spentByCat = {};
      for (const t of state.transactions) {
        if (t.type !== "expense") continue;
        const d = new Date(t.date);
        if (d.getMonth() === month && d.getFullYear() === year) {
          const cat = t.category || "Other";
          spentByCat[cat] = (spentByCat[cat] || 0) + (Number(t.amount) || 0);
        }
      }
      return state.budgets.map((b) => ({
        ...b,
        spent: spentByCat[b.category] || 0,
      }));
    },
    [state.transactions, state.budgets]
  );

  return (
    <FinanceContext.Provider
      value={{
        ...state,
        categories: state.customCategories,
        CATEGORIES,
        CATEGORY_COLORS,
        toggleTheme,
        setMonth,
        fetchAllData,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        updateGoal,
        deleteGoal,
        addWallet,
        deleteWallet,
        transferBetweenWallets,
        addRecurring,
        toggleRecurring,
        deleteRecurring,
        addCategory,
        deleteCategory,
        clearAllData,
        getMonthSummary,
        getLast6MonthsData,
        getCategoryBreakdown,
        getBudgetStatus,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error("useFinance must be used within a FinanceProvider");
  }
  return ctx;
}
