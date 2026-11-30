import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { ClipboardList, Gauge, Bug, Plus, LayoutDashboard } from "lucide-react";
import api, { errorMessage } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import { PageSkeleton } from "../components/Skeleton.jsx";
import { CATEGORY_LABELS, formatDate, languageLabel } from "../constants.js";
import { useAuth } from "../context/AuthContext.jsx";

const SEVERITY_COLORS = { critical: "#ee9ca4", high: "#f4b88f", medium: "#ecd36f", low: "#8fc3e3" };
const tooltipStyle = { background: "#ffffff", border: "1px solid #dde6e3", borderRadius: 10, color: "#26343b" };

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`rounded-xl p-3 ${tone}`}><Icon size={22} /></div>
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-bold text-ink">{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [mistakes, setMistakes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/dashboard/stats"), api.get("/dashboard/trends"), api.get("/dashboard/common-mistakes")])
      .then(([s, t, m]) => {
        setStats(s.data);
        setTrends(t.data.trends);
        setMistakes(m.data.mistakes);
      })
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">{error}</p>;
  if (!stats) return <PageSkeleton />;

  if (stats.totalReviews === 0) {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-bold text-ink">Welcome, {user.name.split(" ")[0]}</h1>
        <EmptyState icon={LayoutDashboard} title="No reviews yet" text="Your dashboard fills up with real numbers after your first review: scores, issues, and your most repeated mistakes.">
          <Link to="/review" className="btn btn-primary"><Plus size={16} /> Start your first review</Link>
        </EmptyState>
      </div>
    );
  }

  const severityData = Object.entries(stats.severityCounts).map(([name, count]) => ({ name, count }));
  const categoryData = Object.entries(stats.categoryCounts)
    .map(([key, count]) => ({ name: CATEGORY_LABELS[key] || key, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
        <Link to="/review" className="btn btn-primary"><Plus size={16} /> New review</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={ClipboardList} tone="bg-sky-soft text-sky-ink" label="Total reviews" value={stats.totalReviews} />
        <StatCard icon={Gauge} tone="bg-mint-soft text-mint-ink" label="Average quality score" value={stats.averageScore} />
        <StatCard icon={Bug} tone="bg-butter-soft text-butter-ink" label="Issues found" value={stats.totalIssues} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-semibold text-ink">Score over time</h2>
          {trends.length < 2 ? (
            <p className="py-10 text-center text-sm text-muted">Do at least two reviews to see your trend.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trends}>
                <CartesianGrid stroke="#e6ecea" />
                <XAxis dataKey="date" stroke="#8a9aa1" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#8a9aa1" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="score" stroke="#4f9bbd" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold text-ink">Issues by severity</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={severityData}>
              <CartesianGrid stroke="#e6ecea" />
              <XAxis dataKey="name" stroke="#8a9aa1" fontSize={11} />
              <YAxis allowDecimals={false} stroke="#8a9aa1" fontSize={11} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {severityData.map((d) => <Cell key={d.name} fill={SEVERITY_COLORS[d.name]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-semibold text-ink">Most common issue categories</h2>
          {categoryData.length === 0 ? (
            <p className="text-sm text-muted">No issues found yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(160, categoryData.length * 44)}>
              <BarChart data={categoryData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" allowDecimals={false} stroke="#8a9aa1" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="#6b7b83" fontSize={12} width={100} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
                <Bar dataKey="count" fill="#8fc3e3" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="mb-3 font-semibold text-ink">Frequently repeated mistakes</h2>
          {mistakes.length === 0 ? (
            <p className="text-sm text-muted">Nothing repeated yet. That is a good sign.</p>
          ) : (
            <ul className="space-y-2">
              {mistakes.map((m) => (
                <li key={m.title} className="flex items-center justify-between gap-3 rounded-xl bg-soft px-3 py-2 text-sm">
                  <span className="text-body">{m.title}</span>
                  <span className="shrink-0 rounded-full bg-peach-soft px-2.5 py-0.5 text-xs font-semibold text-peach-ink">{m.count}x</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-ink">Recent reviews</h2>
          <Link to="/history" className="text-sm text-link hover:underline">View all</Link>
        </div>
        <ul className="divide-y divide-line">
          {stats.recent.map((r) => (
            <li key={r.id}>
              <Link to={`/reviews/${r.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-soft">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{r.title}</p>
                  <p className="text-xs text-muted">{languageLabel(r.language)} · {formatDate(r.createdAt)} · {r.issueCount} issues</p>
                </div>
                <span className="rounded-full bg-soft px-3 py-1 text-sm font-bold text-ink">{r.score}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
