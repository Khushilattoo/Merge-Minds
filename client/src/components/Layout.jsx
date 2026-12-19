import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "./Navbar.jsx";
export default function Layout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const auth = ["/login", "/register"].includes(pathname);
  const app = user && !auth && pathname !== "/";
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className={app ? "shell" : auth ? "auth-shell" : pathname === "/" ? "home-shell" : "public-shell"}>
      {!auth && <Navbar workspace={app} />}
      <main id="main" className={app || pathname === "/demo" ? "page-wrap" : ""}>
        <Outlet />
      </main>
    </div>
  );
}
