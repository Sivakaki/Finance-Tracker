import React, { useState, useMemo } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  Filter,
  X,
  Check,
  Download,
} from "lucide-react";
import { useFinance } from "../context/FinanceContext";
import {
  formatCurrency,
  formatDate,
  getTodayISODate,
  exportToCSV,
} from "../utils/formatters";
import "./Transactions.css";

const EMPTY_FORM = {
  type: "expense",
  category: "",
  amount: "",
  description: "",
  date: getTodayISODate(),
  notes: "",
};

function TransactionModal({ transaction, onSave, onClose }) {
  const { CATEGORIES } = useFinance();
  const [form, setForm] = useState(transaction || EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.category) e.category = "Required";
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0)
      e.amount = "Enter a valid amount";
    if (!form.description.trim()) e.description = "Required";
    if (!form.date) e.date = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({ ...form, amount: Number(form.amount) });
  };

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{transaction ? "Edit Transaction" : "Add Transaction"}</h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div className="field-row">
            <label>Type</label>
            <div className="type-toggle">
              <button
                className={`type-btn ${form.type === "income" ? "active income" : ""}`}
                onClick={() => {
                  set("type", "income");
                  set("category", "");
                }}
              >
                Income
              </button>
              <button
                className={`type-btn ${form.type === "expense" ? "active expense" : ""}`}
                onClick={() => {
                  set("type", "expense");
                  set("category", "");
                }}
              >
                Expense
              </button>
            </div>
          </div>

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
              <option value="">Select category</option>
              {CATEGORIES[form.type].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="field-row">
            <label>
              Amount (₹){" "}
              {errors.amount && <span className="err">{errors.amount}</span>}
            </label>
            <input
              className={`field-input mono ${errors.amount ? "error" : ""}`}
              type="number"
              placeholder="0"
              min="1"
              value={form.amount}
              onChange={(e) => set("amount", e.target.value)}
            />
          </div>

          <div className="field-row">
            <label>
              Description{" "}
              {errors.description && (
                <span className="err">{errors.description}</span>
              )}
            </label>
            <input
              className={`field-input ${errors.description ? "error" : ""}`}
              type="text"
              placeholder="What was this for?"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>

          <div className="field-row">
            <label>
              Date {errors.date && <span className="err">{errors.date}</span>}
            </label>
            <input
              className={`field-input ${errors.date ? "error" : ""}`}
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
            />
          </div>

          <div className="field-row">
            <label>Notes (optional)</label>
            <textarea
              className="field-input"
              rows={2}
              placeholder="Any extra details..."
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={handleSubmit}>
            <Check size={14} />{" "}
            {transaction ? "Save Changes" : "Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Transactions() {
  const {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    CATEGORIES,
    CATEGORY_COLORS,
  } = useFinance();
  const [modal, setModal] = useState(null); // null | 'add' | transaction object
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [sortBy, setSortBy] = useState("date_desc");

  const allCategories = useMemo(
    () => [...CATEGORIES.income, ...CATEGORIES.expense],
    [CATEGORIES],
  );

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q),
      );
    }
    if (filterType !== "all") list = list.filter((t) => t.type === filterType);
    if (filterCat !== "all")
      list = list.filter((t) => t.category === filterCat);

    switch (sortBy) {
      case "date_desc":
        list.sort((a, b) => b.date.localeCompare(a.date));
        break;
      case "date_asc":
        list.sort((a, b) => a.date.localeCompare(b.date));
        break;
      case "amount_desc":
        list.sort((a, b) => b.amount - a.amount);
        break;
      case "amount_asc":
        list.sort((a, b) => a.amount - b.amount);
        break;
      default:
        break;
    }
    return list;
  }, [transactions, search, filterType, filterCat, sortBy]);

  const totalIncome = filtered
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const totalExpenses = filtered
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  const handleSave = (data) => {
    if (modal && modal !== "add") updateTransaction(data);
    else addTransaction(data);
    setModal(null);
  };

  return (
    <div className="transactions-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Transactions</h2>
          <p className="page-sub">{filtered.length} records</p>
        </div>
        <div className="header-actions">
          <button
            className="btn-secondary"
            onClick={() =>
              exportToCSV(
                filtered.map(({ id, ...rest }) => rest),
                `fintrack_transactions_${getTodayISODate()}.csv`,
              )
            }
          >
            <Download size={14} /> Export CSV
          </button>
          <button className="btn-primary" onClick={() => setModal("add")}>
            <Plus size={14} /> New Record
          </button>
        </div>
      </div>

      {/* Summary bar */}
      <div className="txn-summary glass-panel">
        <div className="summary-chip income">
          ↑ Income: <span className="mono">{formatCurrency(totalIncome)}</span>
        </div>
        <div className="summary-chip expense">
          ↓ Expenses:{" "}
          <span className="mono">{formatCurrency(totalExpenses)}</span>
        </div>
        <div className="summary-chip net">
          = Net:{" "}
          <span className="mono">
            {formatCurrency(totalIncome - totalExpenses)}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-row">
        <div className="search-box">
          <Search size={14} className="search-icon" />
          <input
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="clear-btn" onClick={() => setSearch("")}>
              <X size={12} />
            </button>
          )}
        </div>

        <select
          className="filter-select"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select
          className="filter-select"
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
        >
          <option value="all">All Categories</option>
          {allCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="date_desc">Newest First</option>
          <option value="date_asc">Oldest First</option>
          <option value="amount_desc">Highest Amount</option>
          <option value="amount_asc">Lowest Amount</option>
        </select>
      </div>

      {/* Table */}
      <div className="txn-table-wrap glass-panel">
        <table className="txn-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Type</th>
              <th className="right">Amount</th>
              <th className="right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="table-empty">
                  No transactions match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((t) => (
                <tr key={t.id}>
                  <td className="mono date-cell">{formatDate(t.date)}</td>
                  <td>
                    <span className="txn-desc-cell">{t.description}</span>
                    {t.notes && <span className="txn-note">{t.notes}</span>}
                  </td>
                  <td>
                    <span
                      className="cat-badge"
                      style={{
                        background: CATEGORY_COLORS[t.category] + "18",
                        color: CATEGORY_COLORS[t.category],
                      }}
                    >
                      {t.category}
                    </span>
                  </td>
                  <td>
                    <span className={`type-badge ${t.type}`}>{t.type}</span>
                  </td>
                  <td className={`amount-cell mono right ${t.type}`}>
                    {t.type === "income" ? "+" : "-"}
                    {formatCurrency(t.amount)}
                  </td>
                  <td className="right">
                    <div className="action-btns">
                      <button
                        className="icon-btn sm"
                        onClick={() => setModal(t)}
                        title="Edit"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        className="icon-btn sm danger"
                        onClick={() => deleteTransaction(t.id)}
                        title="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <TransactionModal
          transaction={modal === "add" ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
