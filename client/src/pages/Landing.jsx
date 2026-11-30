import { Link } from "react-router-dom";
import { Bug, ShieldCheck, Gauge, GitCompare, GraduationCap, Github } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const features = [
  { icon: Bug, tone: "bg-rose-soft text-rose-ink", title: "Finds real bugs", text: "Off-by-one loops, wrong comparisons, silent errors, and risky edge cases." },
  { icon: ShieldCheck, tone: "bg-sky-soft text-sky-ink", title: "Spots security risks", text: "Hard-coded secrets, SQL injection, eval(), and unsafe memory functions." },
  { icon: Gauge, tone: "bg-butter-soft text-butter-ink", title: "Checks performance", text: "Flags slow patterns and gives a time and space complexity estimate." },
  { icon: GitCompare, tone: "bg-mint-soft text-mint-ink", title: "Shows the fix", text: "See your code and the suggested fix side by side, then copy it." },
  { icon: Github, tone: "bg-peach-soft text-peach-ink", title: "Reviews GitHub files", text: "Paste a public repository link and review any supported file." },
  { icon: GraduationCap, tone: "bg-sky-soft text-sky-ink", title: "Helps you learn", text: "Practice questions come from the mistakes in your own reviews." },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 pt-4 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight text-ink sm:text-5xl">
            Better Code. Smarter Reviews.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-body">
            MergeMind reviews your code before you merge it. It finds bugs, security problems, and slow code,
            explains each one in simple words, and shows you the fix.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={user ? "/review" : "/register"} className="btn btn-primary px-6 py-3 text-base">Start Reviewing</Link>
            <Link to="/demo" className="btn btn-ghost px-6 py-3 text-base">Explore Demo</Link>
          </div>
          <p className="mt-4 text-sm text-muted">AI findings are suggestions. Please check them before you merge.</p>
        </div>

        {/* A picture of what a result looks like (not real data) */}
        <div className="card overflow-hidden p-0" aria-label="Example of a review result">
          <div className="flex items-center gap-1.5 border-b border-line bg-soft px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-edge" />
            <span className="h-2.5 w-2.5 rounded-full bg-butter-edge" />
            <span className="h-2.5 w-2.5 rounded-full bg-mint-edge" />
            <span className="ml-3 text-xs text-muted">UserService.java (example)</span>
          </div>
          <div className="grid sm:grid-cols-5">
            <pre className="col-span-3 overflow-hidden p-4 font-mono text-xs leading-6 text-ink">
{`1  public boolean isAdmin(String role) {
2    `}<span className="rounded bg-rose-soft px-1">{`if (role == "admin") {`}</span>{`
3      return true;
4    }
5    return false;
6  }`}
            </pre>
            <div className="col-span-2 space-y-2 border-t border-line p-4 sm:border-l sm:border-t-0">
              <span className="inline-block rounded-full border border-peach-edge bg-peach-soft px-2.5 py-0.5 text-xs font-bold text-peach-ink">high</span>
              <p className="text-sm font-bold text-ink">Strings compared with ==</p>
              <p className="text-xs text-muted">== checks the object, not the text. Use equals().</p>
              <pre className="rounded-lg bg-mint-soft p-2 font-mono text-[11px] text-mint-ink">{`"admin".equals(role)`}</pre>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-ink">What it does</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card">
              <div className={`inline-flex rounded-lg p-2.5 ${f.tone}`}><f.icon size={20} /></div>
              <h3 className="mt-3 font-bold text-ink">{f.title}</h3>
              <p className="mt-1 text-sm text-body">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card flex flex-col items-start gap-4 bg-sky-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-bold text-ink">Not sure yet? Try it without an account.</h2>
          <p className="text-sm text-body">The demo reviews a sample file with intentional bugs.</p>
        </div>
        <Link to="/demo" className="btn btn-primary shrink-0">Open the demo</Link>
      </section>

      <footer className="border-t border-line pt-6 text-center text-xs text-muted">
        MergeMind is a portfolio project. Never paste secrets or private code you cannot share.
      </footer>
    </div>
  );
}
