import React, { useState } from "react";
import { Plus, ArrowRightLeft, Trash2, Wallet as WalletIcon, X } from "lucide-react";
import toast from "react-hot-toast";
import { useFinance } from "../context/FinanceContext";

export default function Wallets() {
  const { wallets, addWallet, deleteWallet, transferBetweenWallets } = useFinance();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [form, setForm] = useState({
    name: "",
    accountType: "bank",
    balance: "",
    currency: "USD",
    description: "",
  });
  const [transfer, setTransfer] = useState({
    fromWalletId: "",
    toWalletId: "",
    amount: "",
    description: "",
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addWallet({ ...form, balance: Number(form.balance || 0) });
      toast.success("Wallet created");
      setShowAddModal(false);
      setForm({ name: "", accountType: "bank", balance: "", currency: "USD", description: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create wallet");
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (transfer.fromWalletId === transfer.toWalletId) {
      toast.error("Source and destination wallets must be different");
      return;
    }
    try {
      await transferBetweenWallets({
        ...transfer,
        amount: Number(transfer.amount),
      });
      toast.success("Transfer completed");
      setShowTransferModal(false);
      setTransfer({ fromWalletId: "", toWalletId: "", amount: "", description: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Transfer failed");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1>Wallets & Accounts</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Manage your cash, bank accounts, credit cards, and savings.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-ghost" onClick={() => setShowTransferModal(true)}>
            <ArrowRightLeft size={16} /> Transfer
          </button>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} /> Add Wallet
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
        {wallets.map((w) => (
          <div key={w._id || w.id} className="card" style={{ padding: 20, background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-default)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <WalletIcon size={18} color="var(--accent-blue)" />
                <strong>{w.name}</strong>
              </div>
              <button className="icon-btn" onClick={() => deleteWallet(w._id || w.id)} title="Delete wallet">
                <Trash2 size={15} />
              </button>
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
              {w.currency || "USD"} {Number(w.balance || 0).toLocaleString()}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "capitalize" }}>
              {w.accountType} {w.description ? `• ${w.description}` : ""}
            </div>
          </div>
        ))}
        {wallets.length === 0 && (
          <p style={{ color: "var(--text-secondary)" }}>No wallets yet. Add one to start tracking balances.</p>
        )}
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Wallet</h3>
              <button className="icon-btn" onClick={() => setShowAddModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleAdd} className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input required placeholder="Wallet Name (e.g. Main Checking)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <select value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })}>
                <option value="bank">Bank Account</option>
                <option value="cash">Cash</option>
                <option value="credit card">Credit Card</option>
                <option value="savings">Savings</option>
              </select>
              <input type="number" step="0.01" placeholder="Initial Balance" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} />
              <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <button type="submit" className="btn-primary">Create Wallet</button>
            </form>
          </div>
        </div>
      )}

      {showTransferModal && (
        <div className="modal-overlay" onClick={() => setShowTransferModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Transfer Between Wallets</h3>
              <button className="icon-btn" onClick={() => setShowTransferModal(false)}><X size={16} /></button>
            </div>
            <form onSubmit={handleTransfer} className="modal-body" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <select required value={transfer.fromWalletId} onChange={(e) => setTransfer({ ...transfer, fromWalletId: e.target.value })}>
                <option value="">From Wallet</option>
                {wallets.map((w) => <option key={w._id || w.id} value={w._id || w.id}>{w.name}</option>)}
              </select>
              <select required value={transfer.toWalletId} onChange={(e) => setTransfer({ ...transfer, toWalletId: e.target.value })}>
                <option value="">To Wallet</option>
                {wallets.map((w) => <option key={w._id || w.id} value={w._id || w.id}>{w.name}</option>)}
              </select>
              <input type="number" step="0.01" required placeholder="Amount" value={transfer.amount} onChange={(e) => setTransfer({ ...transfer, amount: e.target.value })} />
              <input placeholder="Note (optional)" value={transfer.description} onChange={(e) => setTransfer({ ...transfer, description: e.target.value })} />
              <button type="submit" className="btn-primary">Complete Transfer</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
