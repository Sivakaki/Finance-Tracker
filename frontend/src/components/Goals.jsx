import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  X,
  Check,
  Target,
  PlusCircle,
} from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import { formatCurrency, getDaysUntil } from "../utils/formatters";
import "./Goals.css";

const ICONS = [
  "🎯",
  "💻",
  "🌴",
  "📈",
  "🏠",
  "🚗",
  "✈️",
  "🛡️",
  "💍",
  "📚",
  "🎓",
  "💰",
  "🏥",
  "🎮",
  "🎨",
];
const COLORS = [
  "#2563EB",
  "#7C3AED",
  "#059669",
  "#D97706",
  "#DC2626",
  "#0891B2",
  "#EC4899",
  "#14B8A6",
  "#F97316",
  "#84CC16",
];
const EMPTY_GOAL = {
  name: "",
  target: "",
  saved: "",
  deadline: "",
  color: "#2563EB",
  icon: "🎯",
};

function GoalModal({ goal, onSave, onClose }) {
  const [form, setForm] = useState(
    goal
      ? {
          name: goal.name,
          target: goal.target,
          saved: goal.saved,
          deadline: goal.deadline,
          color: goal.color,
          icon: goal.icon,
        }
      : EMPTY_GOAL,
  );
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.target || isNaN(form.target) || Number(form.target) <= 0)
      e.target = "Enter valid target";
    if (!form.deadline) e.deadline = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({
      ...goal,
      ...form,
      target: Number(form.target),
      saved: Number(form.saved) || 0,
    });
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{goal ? "Edit Goal" : "New Savings Goal"}</h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div className="field-row">
            <label>Icon</label>
            <div className="icon-picker">
              {ICONS.map((ic) => (
                <button
                  key={ic}
                  className={`icon-opt ${form.icon === ic ? "selected" : ""}`}
                  onClick={() => set("icon", ic)}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>
          <div className="field-row">
            <label>Color</label>
            <div className="color-picker">
              {COLORS.map((c) => (
                <button
                  key={c}
                  className={`color-opt ${form.color === c ? "selected" : ""}`}
                  style={{ background: c }}
                  onClick={() => set("color", c)}
                />
              ))}
            </div>
          </div>
          <div className="field-row">
            <label>
              Goal Name{" "}
              {errors.name && <span className="err">{errors.name}</span>}
            </label>
            <input
              className={`field-input ${errors.name ? "error" : ""}`}
              placeholder="e.g. Emergency Fund"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>
          <div className="field-row-2col">
            <div className="field-row">
              <label>
                Target Amount (₹){" "}
                {errors.target && <span className="err">{errors.target}</span>}
              </label>
              <input
                className={`field-input mono ${errors.target ? "error" : ""}`}
                type="number"
                placeholder="0"
                min="1"
                value={form.target}
                onChange={(e) => set("target", e.target.value)}
              />
            </div>
            <div className="field-row">
              <label>Already Saved (₹)</label>
              <input
                className="field-input mono"
                type="number"
                placeholder="0"
                min="0"
                value={form.saved}
                onChange={(e) => set("saved", e.target.value)}
              />
            </div>
          </div>
          <div className="field-row">
            <label>
              Target Deadline{" "}
              {errors.deadline && (
                <span className="err">{errors.deadline}</span>
              )}
            </label>
            <input
              className={`field-input ${errors.deadline ? "error" : ""}`}
              type="date"
              value={form.deadline}
              onChange={(e) => set("deadline", e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSubmit}>
            <Check size={14} /> {goal ? "Save Changes" : "Create Goal"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ContributeModal({ goal, onContribute, onClose }) {
  const [amount, setAmount] = useState("");
  const remaining = goal.target - goal.saved;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add to "{goal.name}"</h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <div
            style={{ textAlign: "center", padding: "8px 0 12px", fontSize: 40 }}
          >
            {goal.icon}
          </div>
          <div className="contribute-info">
            <span>Remaining</span>
            <span className="mono">{formatCurrency(remaining)}</span>
          </div>
          <div className="field-row">
            <label>Amount to Add (₹)</label>
            <input
              className="field-input mono"
              type="number"
              placeholder="0"
              min="1"
              max={remaining}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
            />
          </div>
          <div className="quick-amounts">
            {[1000, 5000, 10000, 25000]
              .filter((a) => a <= remaining)
              .map((a) => (
                <button
                  key={a}
                  className="quick-btn"
                  onClick={() => setAmount(a)}
                >
                  {formatCurrency(a)}
                </button>
              ))}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={!amount || Number(amount) <= 0}
            onClick={() => {
              onContribute(Number(amount));
              onClose();
            }}
          >
            <Check size={14} /> Add Savings
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal, contributeToGoal } =
    useFinance();
  const [modal, setModal] = useState(null);
  const [contributeGoal, setContributeGoal] = useState(null);

  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);

  const handleSave = (data) => {
    if (data.id) updateGoal(data);
    else addGoal(data);
    setModal(null);
  };

  return (
    <div className="goals-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Savings Goals</h2>
          <p className="page-sub">{goals.length} active goals</p>
        </div>
        <button className="btn-primary" onClick={() => setModal("add")}>
          <Plus size={15} /> New Goal
        </button>
      </div>

      {/* Summary */}
      <div className="goal-summary-bar">
        <div className="gsb-item">
          <span className="gsb-label">Total Saved</span>
          <span className="gsb-val mono green">
            {formatCurrency(totalSaved)}
          </span>
        </div>
        <div className="gsb-divider" />
        <div className="gsb-item">
          <span className="gsb-label">Total Target</span>
          <span className="gsb-val mono">{formatCurrency(totalTarget)}</span>
        </div>
        <div className="gsb-divider" />
        <div className="gsb-item">
          <span className="gsb-label">Overall Progress</span>
          <span className="gsb-val mono accent">
            {totalTarget > 0
              ? ((totalSaved / totalTarget) * 100).toFixed(1)
              : 0}
            %
          </span>
        </div>
        <div className="gsb-progress-wrap">
          <div className="progress-track" style={{ height: 10 }}>
            <div
              className="progress-fill"
              style={{
                width: `${totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0}%`,
                background: "var(--accent-blue)",
                transition: "width 0.6s ease",
              }}
            />
          </div>
        </div>
      </div>

      {/* Goals Grid */}
      <div className="goals-grid">
        {goals.length === 0 ? (
          <div className="empty-goals">
            <Target size={40} className="empty-icon" />
            <p>No goals yet. Create your first savings goal!</p>
          </div>
        ) : (
          goals.map((g) => {
            const pct =
              g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
            const daysLeft = getDaysUntil(g.deadline);
            const isDone = pct >= 100;
            const isUrgent = daysLeft < 30 && !isDone;

            return (
              <div key={g.id} className={`goal-card ${isDone ? "done" : ""}`}>
                <div className="gc-top">
                  <div
                    className="gc-icon-wrap"
                    style={{ background: g.color + "20" }}
                  >
                    <span className="gc-icon">{g.icon}</span>
                  </div>
                  <div className="gc-actions">
                    {!isDone && (
                      <button
                        className="icon-btn sm contribute"
                        onClick={() => setContributeGoal(g)}
                        title="Add savings"
                      >
                        <PlusCircle size={14} />
                      </button>
                    )}
                    <button
                      className="icon-btn sm"
                      onClick={() => setModal(g)}
                      title="Edit"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      className="icon-btn sm danger"
                      onClick={() => deleteGoal(g.id)}
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                <div className="gc-name">{g.name}</div>
                {isDone && <div className="gc-done-badge">✓ Goal Reached!</div>}

                <div className="gc-amounts">
                  <span className="gc-saved mono">
                    {formatCurrency(g.saved)}
                  </span>
                  <span className="gc-target">
                    / {formatCurrency(g.target)}
                  </span>
                </div>

                <div className="progress-track" style={{ marginTop: 4 }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${pct}%`,
                      background: isDone ? "var(--green)" : g.color,
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>

                <div className="gc-footer">
                  <span
                    className="gc-pct"
                    style={{ color: isDone ? "var(--green)" : g.color }}
                  >
                    {pct.toFixed(1)}%
                  </span>
                  <span className={`gc-deadline ${isUrgent ? "urgent" : ""}`}>
                    {isDone
                      ? "🎉 Complete"
                      : daysLeft < 0
                        ? "⚠️ Overdue"
                        : `${daysLeft}d left`}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {modal && (
        <GoalModal
          goal={modal === "add" ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
      {contributeGoal && (
        <ContributeModal
          goal={contributeGoal}
          onContribute={(amt) => contributeToGoal(contributeGoal.id, amt)}
          onClose={() => setContributeGoal(null)}
        />
      )}
    </div>
  );
}
