import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  PanelsTopLeft,
  SquareCode,
  History,
  Github,
  BookOpen,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  ChevronsUpDown,
  FlaskConical,
  ArrowRight,
} from "lucide-react";
import Logo from "./Logo.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
const items = [
  ["/dashboard", "Dashboard", PanelsTopLeft],
  ["/review", "Code review", SquareCode],
  ["/history", "History", History],
  ["/github", "GitHub", Github],
  ["/learning", "Learning hub", BookOpen],
  ["/demo", "Playground", FlaskConical],
];
export default function Navbar({ workspace }) {
  const { user, logout } = useAuth(),
    toast = useToast(),
    navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const esc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  const home = (
    <Link to={user ? "/dashboard" : "/"} aria-label="MergeMind home">
      <Logo />
    </Link>
  );
  if (!workspace)
    return (
      <header className="public-nav">
        <div>
          {home}
          <nav>
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">
                Dashboard <ArrowUpRight size={16} />
              </Link>
            ) : (
              <>
                <Link className="quiet-demo" to="/demo">
                  Try demo
                </Link>
                <Link to="/login">Log in</Link>
                <Link className="btn btn-primary" to="/register">
                  Sign up <ArrowRight size={16} />
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
    );
  async function signOut() {
    await logout();
    toast.success("Signed out");
    navigate("/");
  }
  return (
    <>
      <header className="mobile-nav">
        {home}
        <button
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      {open && <button className="shade" aria-label="Dismiss menu" onClick={() => setOpen(false)} />}
      <aside className={"rail" + (open ? " expanded" : "")}>
        {home}
        <nav aria-label="Workspace">
          {items.map(([path, name, Icon], i) => (
            <div key={path}>
              {i === 0 && <p>Workspace</p>}
              {i === 4 && <p>Resources</p>}
              <NavLink
                to={path}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  isActive || (path === "/history" && pathname.startsWith("/reviews/")) ? "selected" : ""
                }
              >
                <Icon size={18} />
                {name}
              </NavLink>
            </div>
          ))}
        </nav>
        <div className="bottom-rail">
          <button onClick={signOut}>
            <LogOut size={17} />
            Log out
          </button>
          <Link
            to="/profile"
            className="profile-link"
            aria-label="Profile and settings"
            onClick={() => setOpen(false)}
          >
            <b>
              {user.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </b>
            <span>
              <strong>{user.name}</strong>
              <small>Personal workspace</small>
            </span>
            <ChevronsUpDown size={15} />
          </Link>
        </div>
      </aside>
    </>
  );
}
