import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { getStudent, type Student } from "@/lib/session";
import { initialState, type EngineState, weakConcepts, accuracy } from "@/lib/quiz-engine";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { Flame, Target, Trophy, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
  head: () => ({ meta: [{ title: "Dashboard — Adapta" }] }),
});

function loadState(): EngineState {
  if (typeof window === "undefined") return initialState;
  try {
    return JSON.parse(localStorage.getItem("ada.engine") || "null") ?? initialState;
  } catch {
    return initialState;
  }
}

function DashboardPage() {
  const navigate = useNavigate();
  const [student, setStudentState] = useState<Student | null>(null);
  const [state, setState] = useState<EngineState>(initialState);

  useEffect(() => {
    const s = getStudent();
    if (!s) {
      navigate({ to: "/login" });
      return;
    }
    setStudentState(s);
    setState(loadState());
  }, [navigate]);

  if (!student) return null;

  const weak = weakConcepts(state.attempts).slice(0, 5);
  const acc = accuracy(state.attempts);

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Welcome back</p>
            <h1 className="font-display text-3xl font-bold">{student.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Topic: {student.topic}</p>
          </div>
          <Link
            to="/quiz"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-hero px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition hover:opacity-95"
          >
            Continue learning <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat icon={Trophy} label="Accuracy" value={`${acc}%`} hint={`${state.attempts.length} attempts`} />
          <Stat icon={Flame} label="Current level" value={`${state.difficulty} / 5`} hint="adaptive difficulty" />
          <Stat
            icon={Target}
            label="Streak"
            value={
              state.streakCorrect > 0
                ? `${state.streakCorrect} right`
                : state.streakWrong > 0
                  ? `${state.streakWrong} wrong`
                  : "—"
            }
            hint="recent answers"
          />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          <div className="rounded-2xl border border-border bg-gradient-card p-6 shadow-card lg:col-span-3">
            <h2 className="font-display text-lg font-semibold">Concept performance</h2>
            <p className="text-xs text-muted-foreground">Wrong vs total attempts by concept</p>
            <div className="mt-4 h-64">
              {weak.length === 0 ? (
                <Empty />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weak}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="concept" stroke="var(--muted-foreground)" fontSize={11} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        background: "var(--popover)",
                        border: "1px solid var(--border)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="total" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="wrong" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-gradient-card p-6 shadow-card lg:col-span-2">
            <h2 className="font-display text-lg font-semibold">Weak concepts</h2>
            <p className="text-xs text-muted-foreground">Where to focus next</p>
            <ul className="mt-4 space-y-3">
              {weak.length === 0 && <li className="text-sm text-muted-foreground">No attempts yet.</li>}
              {weak.map((w) => {
                const pct = Math.round((w.wrong / w.total) * 100);
                return (
                  <li key={w.concept}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{w.concept}</span>
                      <span className="text-xs text-muted-foreground">
                        {w.wrong}/{w.total}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-accent">
                      <div
                        className="h-full rounded-full bg-gradient-hero transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-gradient-card p-5 shadow-card">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-accent text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="font-display text-2xl font-bold">{value}</p>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function Empty() {
  return (
    <div className="grid h-full place-items-center text-center text-sm text-muted-foreground">
      <div>
        <p>No data yet.</p>
        <p className="mt-1 text-xs">Take a quiz to populate your analytics.</p>
      </div>
    </div>
  );
}
