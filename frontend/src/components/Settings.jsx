import React, { useState } from "react";
import toast from "react-hot-toast";
import { User, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Settings.css";

export default function Settings() {
  const { user, updateProfile, changePassword } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || "",
    currency: user?.currency || "USD",
    timezone: user?.timezone || "UTC",
  });
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profile);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    try {
      await changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1 className="settings-title">Profile & Settings</h1>
        <p className="settings-subtitle">
          Manage your account preferences and security.
        </p>
      </div>

      <form onSubmit={handleProfileSubmit} className="settings-card glass-panel">
        <div className="settings-card-header">
          <div className="settings-card-icon">
            <User size={18} />
          </div>
          <div>
            <h3 className="settings-card-title">Profile Information</h3>
            <p className="settings-card-desc">Update your display name, currency, and timezone.</p>
          </div>
        </div>

        <div className="settings-form-grid">
          <div className="settings-field full-width">
            <label className="settings-label">Full Name</label>
            <input
              className="settings-input"
              required
              placeholder="Full Name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </div>

          <div className="settings-field">
            <label className="settings-label">Preferred Currency</label>
            <select
              className="settings-select"
              value={profile.currency}
              onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
              <option value="CAD">CAD ($)</option>
              <option value="AUD">AUD ($)</option>
            </select>
          </div>

          <div className="settings-field">
            <label className="settings-label">Timezone</label>
            <input
              className="settings-input"
              placeholder="Timezone"
              value={profile.timezone}
              onChange={(e) => setProfile({ ...profile, timezone: e.target.value })}
            />
          </div>
        </div>

        <div className="settings-actions">
          <button type="submit" className="btn-primary">
            Save Profile
          </button>
        </div>
      </form>

      <form onSubmit={handlePasswordSubmit} className="settings-card glass-panel">
        <div className="settings-card-header">
          <div className="settings-card-icon">
            <Lock size={18} />
          </div>
          <div>
            <h3 className="settings-card-title">Change Password</h3>
            <p className="settings-card-desc">Ensure your account stays secure with a strong password.</p>
          </div>
        </div>

        <div className="settings-form-grid">
          <div className="settings-field full-width">
            <label className="settings-label">Current Password</label>
            <input
              className="settings-input"
              type="password"
              required
              placeholder="Current Password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, currentPassword: e.target.value })
              }
            />
          </div>

          <div className="settings-field">
            <label className="settings-label">New Password</label>
            <input
              className="settings-input"
              type="password"
              required
              minLength={8}
              placeholder="New Password"
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, newPassword: e.target.value })
              }
            />
          </div>

          <div className="settings-field">
            <label className="settings-label">Confirm New Password</label>
            <input
              className="settings-input"
              type="password"
              required
              placeholder="Confirm New Password"
              value={passwords.confirmPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, confirmPassword: e.target.value })
              }
            />
          </div>
        </div>

        <div className="settings-actions">
          <button type="submit" className="btn-primary">
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
