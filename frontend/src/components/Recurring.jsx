import React, { useState } from "react";
import { Plus, Pause, Play, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { useFinance } from "../context/FinanceContext";

export default function Recurring() {
  const { recurring, wallets, categories, addRecurring, toggleRecurring, deleteRecurring } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    walletId: "",
    type: "expense",
    amount: "",
    categoryId: "",
    frequency: "monthly",
    startDate: new Date().toISOString().split("T")[0],
    description: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addRecurring({ ...form, amount: Number(form.amount) });
      toast.success("Recurring rule created");
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create recurring rule");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1>Recurring Transactions</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Automate daily, weekly, monthly, or yearly income and bills.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Recurring Rule
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {recurring.map((r) => (
          <div key={r._id || r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16, background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-default)" }}>
            <div>
              <strong>{r.description || r.type}</strong>
              <div style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                {r.frequency} • {r.type} • Next run: {r.nextRunDate ? new Date(r.nextRunDate).toLocaleDateString() : "Scheduled"}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontWeight: 700, color: r.type === "income" ? "var(--green)" : "var(--red)" }}>
                {r.type === "income" ? "+" : "-"}${Number(r.amount).toLocaleString()}
              </span>
              <button className="icon-btn" onClick={() => toggleRecurring(r._id || r.id, !r.isActive)} title={r.isActive ? "Pause" : "Resume"}>
                {r.isActive ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <button className="icon-btn" onClick={() => deleteRecurring(r._id || r.id)} title="Delete">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
        {recurring.length === 0 && (
          <p style={{ color: "var(--text-secondary)" }}>No recurring transactions configured yet.</p>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Recurring Transaction</h3>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <select required value={form.walletId} onChange={(e) => setForm({ ...form, walletId: e.target.value })}>
                <option value="">Select Wallet</option>
                {wallets.map((w) => <option key={w._id || w.id} value={w._id || w.id}>{w.name}</option>)}
              </select>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Select Category</option>
                {(Array.isArray(categories) ? categories : []).map((c) => (
                  <option key={c._id || c.id || c.name} value={c._id || c.id || c.name}>{c.name}</option>
                ))}
              </select>
              <input type="number" step="0.01" required placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <button type="submit" className="btn-primary">Save Rule</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
