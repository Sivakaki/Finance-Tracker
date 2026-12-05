import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { useFinance } from "../context/FinanceContext";

export default function Categories() {
  const { customCategories, addCategory, deleteCategory } = useFinance();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "expense",
    color: "#4F46E5",
    icon: "tag",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addCategory(form);
      toast.success("Category created");
      setShowModal(false);
      setForm({ name: "", type: "expense", color: "#4F46E5", icon: "tag" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create category");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1>Categories</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Customize income and expense categories with colors.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
        {customCategories.map((cat) => (
          <div key={cat._id || cat.id || cat.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 14, background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-default)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: cat.color || "#4F46E5" }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{cat.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "capitalize" }}>{cat.type}</div>
              </div>
            </div>
            {!cat.isDefault && (
              <button className="icon-btn" onClick={() => deleteCategory(cat._id || cat.id)} title="Delete category">
                <Trash2 size={15} />
              </button>
            )}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Category</h3>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input required placeholder="Category Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
              <label style={{ fontSize: 13 }}>
                Color: <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              </label>
              <button type="submit" className="btn-primary">Create Category</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
