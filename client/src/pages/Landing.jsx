import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  FileCode2,
  GitCompare,
  Github,
  BookOpen,
  CircleAlert,
  Check,
  Play,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

const features = [
  [
    Github,
    "Supported languages",
    "Review HTML, CSS, JavaScript, TypeScript, Python, Java and C++ from your editor or a public repository.",
  ],
  [
    GitCompare,
    "Compare the fix",
    "See the original and suggested code together, with the reasoning behind each change.",
  ],
  [BookOpen, "Learn from each review", "Practice the topics that appear most often in your review history."],
];
export default function Landing() {
  const { user } = useAuth();
  return (
    <>
      <div className="hero">
        <div className="hero-inner">
          <section>
            <h1>
              Review code
              <br />
              before you merge.
            </h1>
            <p>
              Paste a snippet or open a GitHub file. See which lines need attention, why they matter, and how
              to fix them.
            </p>
            <div className="actions">
              <Link to={user ? "/review" : "/register"} className="btn btn-primary">
                Start reviewing <ArrowRight size={17} />
              </Link>
              <Link to="/demo" className="btn btn-ghost">
                <Play size={15} />
                Try the demo
              </Link>
            </div>
          </section>
          <div className="specimen" aria-label="Example code review">
            <div>
              <FileCode2 size={17} />
              UserService.java <small>Example review</small>
            </div>
            <pre>
              <span>1</span> <i>boolean</i> <b>isAdmin</b>(String role) {"{"}
              {"\n"}
              <strong>
                <span>2</span> <i>return</i> role == <u>"admin"</u>;
              </strong>
              <span>3</span> {"}"}
            </pre>
            <section>
              <h3>
                <CircleAlert size={17} /> String comparison <small>Line 2</small>
              </h3>
              <p>
                In Java, <code>==</code> checks whether two references point to the same object. Use{" "}
                <code>equals()</code> to compare the text.
              </p>
              <code>
                <Check size={16} /> return "admin".equals(role);
              </code>
            </section>
          </div>
        </div>
      </div>
      <section className="features">
        {features.map(([Icon, title, text]) => (
          <div key={title}>
            <Icon size={23} />
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
        ))}
      </section>
      <footer className="site-footer">
        <span>MergeMind Â· AI code review</span>
        <Link to="/demo">
          Open playground <ArrowUpRight size={15} />
        </Link>
      </footer>
    </>
  );
}
