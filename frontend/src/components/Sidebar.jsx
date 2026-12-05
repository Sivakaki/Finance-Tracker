import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowUpDown,
  Target,
  PieChart,
  BarChart3,
  Sun,
  Moon,
  Wallet,
  CreditCard,
  Repeat,
  Tags,
  Settings,
  LogOut,
  RotateCcw,
  X,
} from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import "./Sidebar.css";

const NAV_ITEMS = [
  { path: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { path: "/transactions", label: "Transactions", icon: ArrowUpDown },
  { path: "/wallets", label: "Wallets", icon: CreditCard },
  { path: "/budgets", label: "Budgets", icon: PieChart },
  { path: "/goals", label: "Savings Goals", icon: Target },
  { path: "/recurring", label: "Recurring", icon: Repeat },
  { path: "/categories", label: "Categories", icon: Tags },
  { path: "/analytics", label: "Analytics", icon: BarChart3 },
  { path: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const { theme, toggleTheme, clearAllData } = useFinance();
  const { user, logout } = useAuth();
  const [showResetModal, setShowResetModal] = useState(false);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Wallet size={20} />
        </div>
        <div className="logo-text">
          <span className="logo-title">BalanceIQ</span>
          {user?.name && (
            <span style={{ fontSize: 11, color: "var(--text-muted)", display: "block" }}>
              {user.name}
            </span>
          )}
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title="Toggle theme"
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
        </button>
        <button
          className="reset-trigger-btn"
          onClick={() => setShowResetModal(true)}
          title="Reset Data"
        >
          <RotateCcw size={16} />
          <span>Reset Data</span>
        </button>
        <button
          className="reset-trigger-btn"
          onClick={() => logout()}
          title="Sign Out"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>

      {showResetModal && (
        <div className="modal-overlay" onClick={() => setShowResetModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Clear Dashboard Data</h3>
              <button
                className="icon-btn"
                onClick={() => setShowResetModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p
                style={{
                  fontSize: 13.5,
                  color: "var(--text-secondary)",
                  lineHeight: 1.6,
                }}
              >
                Are you sure you want to clear all of your financial dashboard data?
                This action is permanent and cannot be undone.
              </p>
            </div>
            <div className="modal-footer" style={{ gap: 8 }}>
              <button
                className="btn-ghost"
                onClick={() => setShowResetModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-danger"
                onClick={() => {
                  clearAllData();
                  setShowResetModal(false);
                }}
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
