import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Brain, Sparkles, Target, TrendingUp, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "Adapta — Adaptive learning that gets smarter as you do" },
      {
        name: "description",
        content:
          "AI-generated questions that adapt to your level in real time. Weak-concept tracking, instant explanations, beautiful dashboards.",
      },
    ],
  }),
});

function Landing() {
  return (
    <div className="min-h-screen">
      <Nav />
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-hero opacity-20 blur-3xl" />
        <div className="mx-auto max-w-5xl px-6 pt-24 pb-20 text-center">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Powered by OpenAI
          </div>
          <h1 className="font-display text-5xl font-bold tracking-tight md:text-7xl">
            Learn at the speed of
            <span className="block bg-gradient-hero bg-clip-text text-transparent">your own brain.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Adapta authors fresh questions in real time, ramps difficulty as you nail concepts, and slows down
            on the ones you don't — with a tutor's explanation after every answer.
          </p>
          <div className="mt-10 flex items-center justify-center gap-3">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 rounded-lg bg-gradient-hero px-6 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition hover:opacity-95"
            >
              Start learning
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/quiz"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-6 py-3 text-sm font-semibold transition hover:bg-accent"
            >
              Try a quiz
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Brain,
              title: "Truly adaptive",
              body: "Two right answers? We push harder. Two stumbles? We ease off and re-teach.",
            },
            {
              icon: Target,
              title: "Tracks what's weak",
              body: "Every wrong answer gets tagged with the misconception behind it.",
            },
            {
              icon: TrendingUp,
              title: "Explains, then advances",
              body: "An AI tutor explains why — in plain English — after every question.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="group rounded-2xl border border-border bg-gradient-card p-6 shadow-card transition hover:-translate-y-0.5"
            >
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-accent text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
