import React, { useState } from "react";
import { Plus, Trash2, Edit2, X, Check, AlertTriangle } from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import { formatCurrency } from "../utils/formatters";
import { getMonthName } from "../utils/formatters";
import "./Budgets.css";

const EMPTY_FORM = { category: "", limit: "", period: "monthly" };

function BudgetModal({ budget, onSave, onClose }) {
  const { CATEGORIES, budgets } = useFinance();
  const [form, setForm] = useState(
    budget
      ? {
          category: budget.category,
          limit: budget.limit,
          period: budget.period,
        }
      : EMPTY_FORM,
  );
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.category) {
      e.category = "Required";
    } else if (
      budgets.some((b) => b.category === form.category && b.id !== budget?.id)
    ) {
      e.category = "Budget already exists for this category";
    }
    if (!form.limit || isNaN(form.limit) || Number(form.limit) <= 0) {
      e.limit = "Enter a valid amount";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({ ...budget, ...form, limit: Number(form.limit) });
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{budget ? "Edit Budget" : "New Budget"}</h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div className="field-row">
            <label>
              Category{" "}
              {errors.category && (
                <span className="err">{errors.category}</span>
              )}
            </label>
            <select
              className={`field-input ${errors.category ? "error" : ""}`}
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              <option value="">Select expense category</option>
              {CATEGORIES.expense.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field-row">
            <label>
              Monthly Limit (₹){" "}
              {errors.limit && <span className="err">{errors.limit}</span>}
            </label>
            <input
              className={`field-input mono ${errors.limit ? "error" : ""}`}
              type="number"
              placeholder="0"
              min="1"
              value={form.limit}
              onChange={(e) => set("limit", e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSubmit}>
            <Check size={14} /> {budget ? "Save" : "Add Budget"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Budgets() {
  const {
    selectedMonth,
    selectedYear,
    budgets,
    addBudget,
    updateBudget,
    deleteBudget,
    getBudgetStatus,
    CATEGORY_COLORS,
  } = useFinance();
  const [modal, setModal] = useState(null);

  const budgetStatus = getBudgetStatus(selectedMonth, selectedYear);
  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgetStatus.reduce((s, b) => s + b.spent, 0);
  const overBudget = budgetStatus.filter((b) => b.spent > b.limit).length;

  const handleSave = (data) => {
    if (data.id) updateBudget(data);
    else addBudget(data);
    setModal(null);
  };

  return (
    <div className="budgets-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Budgets</h2>
          <p className="page-sub">
            {getMonthName(selectedMonth, selectedYear)}
          </p>
        </div>
        <button className="btn-primary" onClick={() => setModal("add")}>
          <Plus size={15} /> New Budget
        </button>
      </div>

      {/* Summary */}
      <div className="budget-summary">
        <div className="bsummary-card">
          <span className="bsummary-label">Total Budget</span>
          <span className="bsummary-val mono">
            {formatCurrency(totalBudget)}
          </span>
        </div>
        <div className="bsummary-card">
          <span className="bsummary-label">Total Spent</span>
          <span className="bsummary-val mono">
            {formatCurrency(totalSpent)}
          </span>
        </div>
        <div className="bsummary-card">
          <span className="bsummary-label">Remaining</span>
          <span
            className={`bsummary-val mono ${totalBudget - totalSpent < 0 ? "red" : "green"}`}
          >
            {formatCurrency(totalBudget - totalSpent)}
          </span>
        </div>
        <div className="bsummary-card">
          <span className="bsummary-label">Over Budget</span>
          <span
            className={`bsummary-val mono ${overBudget > 0 ? "red" : "green"}`}
          >
            {overBudget} {overBudget === 1 ? "category" : "categories"}
          </span>
        </div>
      </div>

      {/* Overall progress */}
      <div className="overall-progress-card">
        <div className="op-header">
          <span>Overall Budget Usage</span>
          <span className="mono">
            {formatCurrency(totalSpent)} / {formatCurrency(totalBudget)}
          </span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill overall"
            style={{
              width: `${Math.min(100, totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0)}%`,
              background:
                totalSpent > totalBudget ? "var(--red)" : "var(--accent-blue)",
            }}
          />
        </div>
        <div className="op-pct">
          {totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : 0}%
          used
        </div>
      </div>

      {/* Budget cards */}
      <div className="budget-grid">
        {budgetStatus.length === 0 ? (
          <div className="empty-budgets">
            <p>No budgets set yet.</p>
            <p>Add a budget to start tracking your spending limits.</p>
          </div>
        ) : (
          budgetStatus.map((b) => {
            const color = CATEGORY_COLORS[b.category] || "#9CA3AF";
            const isOver = b.spent > b.limit;
            const pct = Math.min(
              100,
              b.limit > 0 ? (b.spent / b.limit) * 100 : 0,
            );
            const barColor =
              pct >= 100 ? "var(--red)" : pct >= 80 ? "var(--amber)" : color;

            return (
              <div key={b.id} className={`budget-card ${isOver ? "over" : ""}`}>
                <div className="bc-header">
                  <div className="bc-cat">
                    <span className="bc-dot" style={{ background: color }} />
                    <span className="bc-name">{b.category}</span>
                    {isOver && (
                      <AlertTriangle size={13} className="over-icon" />
                    )}
                  </div>
                  <div className="bc-actions">
                    <button
                      className="icon-btn sm"
                      onClick={() => setModal(b)}
                      title="Edit"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      className="icon-btn sm danger"
                      onClick={() => deleteBudget(b.id)}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                <div className="bc-amounts">
                  <span className="bc-spent mono">
                    {formatCurrency(b.spent)}
                  </span>
                  <span className="bc-limit">of {formatCurrency(b.limit)}</span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${pct}%`,
                      background: barColor,
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>

                <div className="bc-footer">
                  <span
                    className={`bc-pct ${pct >= 100 ? "red" : pct >= 80 ? "amber" : ""}`}
                  >
                    {pct.toFixed(0)}% used
                  </span>
                  <span className={`bc-rem ${b.remaining < 0 ? "red" : ""}`}>
                    {b.remaining >= 0
                      ? `${formatCurrency(b.remaining)} left`
                      : `${formatCurrency(Math.abs(b.remaining))} over`}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {modal && (
        <BudgetModal
          budget={modal === "add" ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
