import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import Logo from "./Logo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const appLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/review", label: "Review" },
  { to: "/history", label: "History" },
  { to: "/github", label: "GitHub" },
  { to: "/learning", label: "Learning" },
];

function linkClass({ isActive }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-soft text-ink" : "text-muted hover:bg-soft hover:text-ink"
  }`;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await logout();
    toast.success("You are logged out");
    setOpen(false);
    navigate("/");
  }

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to={user ? "/dashboard" : "/"} aria-label="MergeMind home"><Logo /></Link>

        <nav className="hidden items-center gap-1 md:flex">
          {user ? (
            <>
              {appLinks.map((l) => <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>)}
              <NavLink to="/profile" className={linkClass}>{user.name.split(" ")[0]}</NavLink>
              <button onClick={handleLogout} className="btn btn-ghost ml-2"><LogOut size={16} /> Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/demo" className={linkClass}>Demo</NavLink>
              <NavLink to="/login" className={linkClass}>Log in</NavLink>
              <Link to="/register" className="btn btn-primary ml-2">Sign up</Link>
            </>
          )}
        </nav>

        <button className="rounded-lg p-2 text-body md:hidden" onClick={() => setOpen(!open)} aria-label="Open menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden">
          {user ? (
            <>
              {appLinks.map((l) => <NavLink key={l.to} to={l.to} className={linkClass} onClick={close}>{l.label}</NavLink>)}
              <NavLink to="/profile" className={linkClass} onClick={close}>Profile</NavLink>
              <button onClick={handleLogout} className="btn btn-ghost mt-2"><LogOut size={16} /> Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/demo" className={linkClass} onClick={close}>Demo</NavLink>
              <NavLink to="/login" className={linkClass} onClick={close}>Log in</NavLink>
              <Link to="/register" className="btn btn-primary mt-2" onClick={close}>Sign up</Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
