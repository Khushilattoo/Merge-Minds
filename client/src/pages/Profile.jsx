import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import api, { errorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate } from "../constants.js";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await api.put("/auth/me", { name });
      setUser(res.data.user);
      toast.success("Profile updated");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    toast.success("You are logged out");
    navigate("/");
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="text-2xl font-bold text-ink">Profile and settings</h1>

      <form onSubmit={save} className="card space-y-4">
        {error && <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">{error}</p>}
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={60} required />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" className="input opacity-60" value={user.email} disabled />
        </div>
        <p className="text-xs text-muted">Member since {formatDate(user.createdAt)}</p>
        <button className="btn btn-primary" disabled={saving || name.trim() === user.name}>{saving ? "Saving..." : "Save changes"}</button>
      </form>

      <div className="card space-y-3">
        <h2 className="font-semibold text-ink">Session</h2>
        <p className="text-sm text-muted">Log out on this device.</p>
        <button className="btn btn-ghost" onClick={handleLogout}><LogOut size={16} /> Log out</button>
      </div>
    </div>
  );
}
