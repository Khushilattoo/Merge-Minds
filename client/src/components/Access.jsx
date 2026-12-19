import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { errorMessage } from "../api.js";

import Logo from "./Logo.jsx";

export default function Access({ signup = false }) {
  const { user, login, register } = useAuth(),
    toast = useToast(),
    navigate = useNavigate();
  const [visible, setVisible] = useState(false),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const data = new FormData(e.currentTarget);
    try {
      const email = data.get("email").trim(),
        password = data.get("password");
      if (signup) await register(data.get("name").trim(), email, password);
      else await login(email, password);
      toast.success(signup ? "Account created" : "Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="access">
      <header>
        <Link to="/" aria-label="MergeMind home">
          <Logo />
        </Link>
        <Link className="demo-shortcut" to="/demo">
          Try the demo <ArrowUpRight size={16} />
        </Link>
      </header>
      <section>
        <form onSubmit={submit}>
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <p>{signup ? "Get your first code review in minutes." : "Log in to your MergeMind workspace."}</p>
          {error && (
            <div className="alert" role="alert">
              {error}
            </div>
          )}
          {signup && (
            <>
              <label className="label" htmlFor="name">
                Full name
              </label>
              <input
                className="input"
                name="name"
                id="name"
                placeholder="Your name"
                minLength={2}
                maxLength={60}
                autoComplete="name"
                required
              />
            </>
          )}
          <label className="label" htmlFor="email">
            Email address
          </label>
          <input
            className="input"
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <label className="label" htmlFor="password">
            Password
          </label>
          <div className="pass">
            <input
              className="input"
              name="password"
              id="password"
              type={visible ? "text" : "password"}
              placeholder={signup ? "At least 8 characters" : "Enter your password"}
              required
              minLength={signup ? 8 : undefined}
              autoComplete={signup ? "new-password" : "current-password"}
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Log in"}
            <ArrowRight size={17} />
          </button>
          <div className="switch-access">
            {signup ? "Already have an account?" : "New to MergeMind?"}{" "}
            <Link to={signup ? "/login" : "/register"}>{signup ? "Log in" : "Create an account"}</Link>
          </div>
        </form>
      </section>
    </div>
  );
}
