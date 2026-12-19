import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Plus, CheckCircle2, XCircle } from "lucide-react";
import api, { errorMessage } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import { PageSkeleton } from "../components/Skeleton.jsx";
import { useToast } from "../context/ToastContext.jsx";

// One multiple-choice question
function Question({ question, number, alreadyDone, onAnswer }) {
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const correct = selected === question.answerIndex;

  function check() {
    setChecked(true);
    onAnswer(question, correct);
  }

  return (
    <div className="card space-y-3">
      <div className="flex items-start justify-between gap-3">
        <p className="font-medium text-ink">
          {number}. {question.question}
        </p>
        {alreadyDone && (
          <span className="shrink-0 rounded-full bg-mint-soft px-2 py-0.5 text-xs text-mint-ink">Done</span>
        )}
      </div>
      <div className="space-y-2" role="radiogroup" aria-label={question.question}>
        {question.options.map((option, index) => (
          <label
            key={index}
            className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
              checked && index === question.answerIndex
                ? "border-mint-edge bg-mint-soft text-mint-ink"
                : checked && index === selected
                  ? "border-rose-edge bg-rose-soft text-rose-ink"
                  : "border-line text-body hover:bg-soft"
            }`}
          >
            <input
              type="radio"
              className="accent-sky-700"
              name={question.id}
              disabled={checked}
              checked={selected === index}
              onChange={() => setSelected(index)}
            />
            {option}
          </label>
        ))}
      </div>
      {!checked ? (
        <button className="btn btn-primary" disabled={selected === null} onClick={check}>
          Check answer
        </button>
      ) : (
        <p className={`flex items-start gap-2 text-sm ${correct ? "text-mint-ink" : "text-rose-ink"}`}>
          {correct ? (
            <CheckCircle2 size={18} className="shrink-0" />
          ) : (
            <XCircle size={18} className="shrink-0" />
          )}
          <span>
            {correct ? "Correct. " : "Not quite. "}
            <span className="text-body">{question.explanation}</span>
          </span>
        </p>
      )}
    </div>
  );
}

export default function Learning() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null); // category being practised
  const [questions, setQuestions] = useState([]);
  const [tracked, setTracked] = useState(true); // AI questions are not counted in progress
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api
      .get("/learning/recommendations")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  function startPractice(topic) {
    setActive(topic.category);
    setQuestions(topic.questions);
    setTracked(true);
  }

  async function handleAnswer(question, correct) {
    if (!tracked) return;
    try {
      const res = await api.post("/learning/progress", { topic: active, questionId: question.id, correct });
      setData((d) => ({
        ...d,
        topics: d.topics.map((t) =>
          t.category === active
            ? {
                ...t,
                completed: res.data.completed,
                correct: res.data.correct,
                completedIds: res.data.completedIds,
              }
            : t,
        ),
      }));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function generate() {
    setGenerating(true);
    try {
      const res = await api.post("/ai/generate-practice", { category: active });
      if (res.data.demo) {
        toast.error("AI is not configured (demo mode), so new questions cannot be generated");
      } else {
        setQuestions(res.data.questions);
        setTracked(false);
        toast.success("New questions ready. They are not counted in your progress");
      }
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setGenerating(false);
    }
  }

  if (error)
    return (
      <p role="alert" className="rounded-xl bg-rose-soft p-3 text-sm text-rose-ink">
        {error}
      </p>
    );
  if (!data) return <PageSkeleton />;

  if (!data.hasData || data.topics.length === 0) {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-bold text-ink">Learning hub</h1>
        <EmptyState
          icon={GraduationCap}
          title={data.hasData ? "No mistakes to practise" : "No recommendations yet"}
          text={
            data.hasData
              ? "Your reviews had no issues. Nice work! Keep reviewing code to get new practice topics."
              : "Practice topics are built from the issues found in your own reviews. Do your first review to get started."
          }
        >
          <Link to="/review" className="btn btn-primary">
            Review some code
          </Link>
        </EmptyState>
      </div>
    );
  }

  const activeTopic = data.topics.find((t) => t.category === active);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Learning hub</h1>
        <p className="mt-1 text-sm text-muted">
          Topics are ranked by how often each kind of issue appeared in your saved reviews.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data.topics.map((t) => (
          <div key={t.category} className={`card space-y-3 ${active === t.category ? "border-link" : ""}`}>
            <h2 className="font-semibold text-ink">{t.title}</h2>
            <p className="text-sm text-muted">
              Found {t.mistakeCount} time{t.mistakeCount === 1 ? "" : "s"} in your reviews
            </p>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span>Progress</span>
                <span>
                  {t.completed}/{t.totalQuestions} done · {t.correct} correct
                </span>
              </div>
              <div className="h-2 rounded-full bg-soft">
                <div
                  className="bar-fill h-2 rounded-full"
                  style={{ width: `${(t.completed / t.totalQuestions) * 100}%` }}
                />
              </div>
            </div>
            <button className="btn btn-primary w-full" onClick={() => startPractice(t)}>
              {t.completed ? "Practise again" : "Start practice"}
            </button>
          </div>
        ))}
      </div>

      {activeTopic && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-ink">Practice: {activeTopic.title}</h2>
            <button className="btn btn-ghost" onClick={generate} disabled={generating}>
              <Plus size={15} /> {generating ? "Generating..." : "Generate new questions with AI"}
            </button>
          </div>
          {!tracked && (
            <p className="text-xs text-muted">
              These AI questions are for practice only and are not counted in your progress.
            </p>
          )}
          {/* The key makes the questions reset when we switch topic or question set */}
          {questions.map((q, i) => (
            <Question
              key={`${active}-${q.id}`}
              question={q}
              number={i + 1}
              alreadyDone={tracked && activeTopic.completedIds.includes(q.id)}
              onAnswer={handleAnswer}
            />
          ))}
        </section>
      )}
    </div>
  );
}
