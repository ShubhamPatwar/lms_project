import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Nav } from "@/components/Nav";
import { setStudent } from "@/lib/session";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Sign in — Adapta" }] }),
});

const TOPICS = [
  "Algebra fundamentals",
  "World history: 20th century",
  "Cell biology",
  "Python basics",
  "SAT vocabulary",
  "Microeconomics",
];

function LoginPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setStudent({ id: crypto.randomUUID(), name: name.trim(), topic });
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-md px-6 py-20">
        <div className="rounded-2xl border border-border bg-gradient-card p-8 shadow-card">
          <div className="mb-6 grid h-12 w-12 place-items-center rounded-xl bg-gradient-hero text-primary-foreground shadow-glow">
            <Sparkles className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a topic and we'll calibrate to your level instantly.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Your name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex"
                required
                maxLength={60}
                className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none ring-ring/30 transition focus:ring-2"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Topic</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none ring-ring/30 transition focus:ring-2"
              >
                {TOPICS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-hero py-2.5 text-sm font-semibold text-primary-foreground shadow-glow transition hover:opacity-95"
            >
              Continue
            </button>
          </form>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Demo session — swap for real auth in production.
          </p>
        </div>
      </div>
    </div>
  );
}
