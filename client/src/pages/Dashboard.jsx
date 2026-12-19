import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Plus, ArrowRight, ChevronRight, SquareCode, Github, ChevronDown, ChartSpline } from "lucide-react";
import api, { errorMessage } from "../api.js";
import { PageSkeleton } from "../components/Skeleton.jsx";
import { CATEGORY_LABELS, formatDate, languageLabel } from "../constants.js";

const colors = { critical: "#264880", high: "#4979cd", medium: "#8fb2f1", low: "#cedffb" };
const shortDate = (value) =>
  new Date(value + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
function Trend({ data }) {
  const [limit, setLimit] = useState(15);
  const rows = data.slice(-limit);
  return (
    <section className="card trend">
      <div className="row-head">
        <h2>Quality score</h2>
        <label className="picker">
          <select
            value={limit}
            onChange={(e) => setLimit(+e.target.value)}
            aria-label="Reviews shown in trend"
          >
            {[7, 15, 30].map((n) => (
              <option key={n} value={n}>
                Last {n} reviews
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      {rows.length < 2 ? (
        <div className="await-trend">
          <ChartSpline size={24} />
          Run a second review to see your trend.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={210}>
          <AreaChart data={rows} margin={{ top: 12, right: 22, bottom: 0, left: -24 }}>
            <defs>
              <linearGradient id="score-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a2c1fc" stopOpacity=".52" />
                <stop offset="100%" stopColor="#e7f0ff" stopOpacity=".03" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#e6ecf3" strokeDasharray="4 4" />
            <XAxis
              dataKey="date"
              tickFormatter={shortDate}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              minTickGap={22}
              tick={{ fontSize: 11, fill: "#67758c" }}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fontSize: 11, fill: "#67758c" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              labelFormatter={shortDate}
              contentStyle={{ border: "1px solid #e0e7f1", borderRadius: 10, fontSize: 13 }}
            />
            <Area
              name="Score"
              type="monotone"
              dataKey="score"
              stroke="#477bda"
              strokeWidth={2.5}
              fill="url(#score-area)"
              isAnimationActive={false}
              activeDot={{ r: 5 }}
              dot={{ r: 3, fill: "#fff", strokeWidth: 1.8 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
function Severity({ stats }) {
  const data = Object.entries(stats.severityCounts).map(([name, value]) => ({ name, value }));
  return (
    <section className="card severity">
      <h2>Issues by severity</h2>
      <div className="distribution">
        <div className="wheel">
          <PieChart width={160} height={160}>
            <Pie
              data={stats.totalIssues ? data : [{ name: "none", value: 1 }]}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
              outerRadius={77}
              innerRadius={60}
              cornerRadius={3}
              strokeWidth={3}
              isAnimationActive={false}
            >
              {stats.totalIssues ? (
                data.map((d) => <Cell key={d.name} fill={colors[d.name]} />)
              ) : (
                <Cell fill="#edf1f8" />
              )}
            </Pie>
          </PieChart>
          <div>
            <strong>{stats.totalIssues}</strong>
            <small>Total issues</small>
          </div>
        </div>
        <ul>
          {data.map(({ name, value }) => (
            <li key={name}>
              <span style={{ background: colors[name] }} />
              {name}
              <b>{value}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
function Recent({ reviews }) {
  return (
    <section className="card recent">
      <div className="row-head">
        <h2>Recent reviews</h2>
        <Link to="/history">
          View all <ArrowRight size={15} />
        </Link>
      </div>
      <div className="review-row columns">
        <span>File or review</span>
        <span>Language</span>
        <span>Issues</span>
        <span>Score</span>
        <span>Date</span>
      </div>
      {reviews.map((r) => (
        <Link className="review-row" to={"/reviews/" + r.id} key={r.id}>
          <span>
            <SquareCode size={17} />
            <b>{r.title}</b>
          </span>
          <span>{languageLabel(r.language)}</span>
          <span>
            {r.issueCount} {r.issueCount === 1 ? "issue" : "issues"}
          </span>
          <span>
            <strong>
              {r.score}
              <small>/100</small>
            </strong>
          </span>
          <span>{formatDate(r.createdAt)}</span>
          <ChevronRight size={16} />
        </Link>
      ))}
    </section>
  );
}
export default function Dashboard() {
  const [data, setData] = useState(),
    [error, setError] = useState("");
  useEffect(() => {
    Promise.all(["stats", "trends", "common-mistakes"].map((k) => api.get("/dashboard/" + k)))
      .then(([s, t, m]) => setData({ stats: s.data, trends: t.data.trends, mistakes: m.data.mistakes }))
      .catch((e) => setError(errorMessage(e)));
  }, []);
  if (error)
    return (
      <p className="alert" role="alert">
        {error}
      </p>
    );
  if (!data) return <PageSkeleton />;
  const { stats, trends, mistakes } = data;
  const categories = Object.entries(stats.categoryCounts).sort((a, b) => b[1] - a[1]);
  const metrics = [
    [stats.totalReviews === 200 ? "Reviews (latest 200)" : "Total reviews", stats.totalReviews],
    [
      "Average score",
      stats.totalReviews ? (
        <>
          {stats.averageScore}
          <small> / 100</small>
        </>
      ) : (
        "—"
      ),
    ],
    ["Issues found", stats.totalIssues],
    ["Critical issues", stats.severityCounts.critical],
  ];
  return (
    <div className="dash">
      <div className="row-head dash-head">
        <h1>Dashboard</h1>
        <Link className="btn btn-primary" to="/review">
          <Plus size={17} />
          New review
        </Link>
      </div>
      <dl className="card metrics">
        {metrics.map(([label, value]) => (
          <div className="metric" key={label}>
            <dt>
              <span>{label}</span>
            </dt>
            <dd>
              <strong>{value}</strong>
            </dd>
          </div>
        ))}
      </dl>
      {stats.totalReviews === 0 ? (
        <section className="first-run card">
          <SquareCode size={32} />
          <h2>Review your first file</h2>
          <p>Paste code or select a file from a public repository to start tracking quality and issues.</p>
          <div className="actions">
            <Link className="btn btn-primary" to="/review">
              Paste code
            </Link>
            <Link className="btn btn-ghost" to="/github">
              <Github size={16} />
              Import from GitHub
            </Link>
          </div>
        </section>
      ) : (
        <>
          <div className="visuals">
            <Trend data={trends} />
            <Severity stats={stats} />
          </div>
          <Recent reviews={stats.recent} />
          <div className="insights">
            <section className="card">
              <h2>Issue categories</h2>
              {categories.length ? (
                categories.map(([key, n]) => (
                  <div className="bar-row" key={key}>
                    <span>{CATEGORY_LABELS[key] || key}</span>
                    <div>
                      <i style={{ width: (100 * n) / categories[0][1] + "%" }} />
                    </div>
                    <b>{n}</b>
                  </div>
                ))
              ) : (
                <p>No issues found.</p>
              )}
            </section>
            <section className="card">
              <h2>Common findings</h2>
              {mistakes.length ? (
                mistakes.map((m) => (
                  <div className="finding" key={m.title}>
                    <span>{m.title}</span>
                    <b>{m.count}×</b>
                  </div>
                ))
              ) : (
                <p>No findings yet.</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
