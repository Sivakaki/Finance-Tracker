import React, { useState } from "react";
import {
  LayoutDashboard,
  ArrowUpDown,
  Target,
  PieChart,
  BarChart3,
  Sun,
  Moon,
  Wallet,
  RotateCcw,
  X,
} from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import "./Sidebar.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", icon: ArrowUpDown },
  { id: "budgets", label: "Budgets", icon: PieChart },
  { id: "goals", label: "Savings Goals", icon: Target },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

export default function Sidebar() {
  const { activeTab, setTab, theme, toggleTheme, resetData, clearAllData } =
    useFinance();
  const [showResetModal, setShowResetModal] = useState(false);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Wallet size={20} />
        </div>
        <div className="logo-text">
          <span className="logo-title">BalanceIQ</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${activeTab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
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
                className="btn-primary"
                style={{ background: "var(--red)", borderColor: "var(--red)" }}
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
