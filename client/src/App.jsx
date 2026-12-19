import { Routes, Route, Link } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Landing from "./pages/Landing.jsx";
import Demo from "./pages/Demo.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import { lazy, Suspense } from "react";
import { PageSkeleton } from "./components/Skeleton.jsx";
import Workspace from "./pages/Workspace.jsx";
import History from "./pages/History.jsx";
import ReviewDetails from "./pages/ReviewDetails.jsx";
import GitHubPage from "./pages/GitHubPage.jsx";
import Learning from "./pages/Learning.jsx";
import Profile from "./pages/Profile.jsx";

const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));

function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-bold text-ink">Page not found</h1>
      <p className="mt-2 text-muted">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary mt-5">
        Go to home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Pages below need a logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={<PageSkeleton />}>
                <Dashboard />
              </Suspense>
            }
          />
          <Route path="/review" element={<Workspace />} />
          <Route path="/history" element={<History />} />
          <Route path="/reviews/:id" element={<ReviewDetails />} />
          <Route path="/github" element={<GitHubPage />} />
          <Route path="/learning" element={<Learning />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
