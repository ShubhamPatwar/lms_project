import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Nav } from "@/components/Nav";
import { getStudent, type Student } from "@/lib/session";
import {
  initialState,
  recordAttempt,
  weakConcepts,
  type EngineState,
  type Question,
} from "@/lib/quiz-engine";
import { generateQuestion, explainAnswer } from "@/lib/quiz.functions";
import { useServerFn } from "@tanstack/react-start";
import { Check, X, Loader2, Sparkles, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/quiz")({
  component: QuizPage,
  head: () => ({ meta: [{ title: "Quiz — Adapta" }] }),
});

const STORAGE_KEY = "ada.engine";

function loadState(): EngineState {
  if (typeof window === "undefined") return initialState;
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") ?? initialState;
  } catch {
    return initialState;
  }
}

function QuizPage() {
  const navigate = useNavigate();
  const generate = useServerFn(generateQuestion);
  const explain = useServerFn(explainAnswer);

  const [student, setStudentState] = useState<Student | null>(null);
  const [state, setState] = useState<EngineState>(initialState);
  const [question, setQuestion] = useState<Question | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const s = getStudent();
    if (!s) {
      navigate({ to: "/login" });
      return;
    }
    setStudentState(s);
    setState(loadState());
  }, [navigate]);

  const persist = (next: EngineState) => {
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const loadNext = useCallback(
    async (s: Student, current: EngineState) => {
      setLoading(true);
      setError(null);
      setPicked(null);
      setAiExplanation(null);
      try {
        const recent = current.attempts.slice(-5).map((a) => a.concept);
        const weak = weakConcepts(current.attempts)
          .filter((w) => w.wrong > 0)
          .slice(0, 3)
          .map((w) => w.concept);
        const q = await generate({
          data: {
            topic: s.topic,
            difficulty: current.difficulty,
            recentConcepts: recent,
            weakConcepts: weak,
          },
        });
        setQuestion(q);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to generate question.");
      } finally {
        setLoading(false);
      }
    },
    [generate],
  );

  useEffect(() => {
    if (student && !question && !loading && !error) {
      loadNext(student, state);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student]);

  const choose = async (idx: number) => {
    if (!question || picked !== null) return;
    setPicked(idx);
    const correct = idx === question.answerIndex;
    const next = recordAttempt(state, {
      questionId: question.id,
      concept: question.concept,
      difficulty: question.difficulty,
      correct,
      misconceptionTag: correct ? undefined : question.misconceptionTag,
    });
    persist(next);

    setExplaining(true);
    try {
      const res = await explain({
        data: {
          prompt: question.prompt,
          choices: question.choices,
          correctIndex: question.answerIndex,
          studentChoice: idx,
          concept: question.concept,
        },
      });
      setAiExplanation(res.explanation);
    } catch {
      setAiExplanation(question.explanation);
    } finally {
      setExplaining(false);
    }
  };

  const next = () => {
    if (!student) return;
    setQuestion(null);
    loadNext(student, state);
  };

  if (!student) return null;

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between text-sm">
          <div className="text-muted-foreground">
            Topic: <span className="font-medium text-foreground">{student.topic}</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs">
            <Sparkles className="h-3 w-3 text-primary" />
            Difficulty {state.difficulty}/5
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-gradient-card p-8 shadow-card">
          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
              <button onClick={() => loadNext(student, state)} className="ml-2 underline">
                Retry
              </button>
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-3 py-16 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Generating your next question…
            </div>
          )}

          {!loading && question && (
            <>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">{question.concept}</p>
              <h2 className="mt-2 font-display text-xl font-semibold leading-snug">{question.prompt}</h2>

              <div className="mt-6 space-y-2">
                {question.choices.map((c, i) => {
                  const isCorrect = i === question.answerIndex;
                  const isPicked = picked === i;
                  const showState = picked !== null;
                  return (
                    <button
                      key={i}
                      onClick={() => choose(i)}
                      disabled={picked !== null}
                      className={[
                        "group flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition",
                        showState && isCorrect
                          ? "border-success bg-success/10"
                          : showState && isPicked && !isCorrect
                            ? "border-destructive bg-destructive/10"
                            : "border-border bg-card hover:border-primary/40 hover:bg-accent",
                      ].join(" ")}
                    >
                      <span className="flex items-center gap-3">
                        <span className="grid h-6 w-6 place-items-center rounded-md border border-border bg-background text-xs font-medium">
                          {String.fromCharCode(65 + i)}
                        </span>
                        {c}
                      </span>
                      {showState && isCorrect && <Check className="h-4 w-4 text-success" />}
                      {showState && isPicked && !isCorrect && <X className="h-4 w-4 text-destructive" />}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="mt-6 rounded-xl border border-border bg-background/60 p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    AI tutor explanation
                  </p>
                  <div className="mt-2 text-sm leading-relaxed">
                    {explaining ? (
                      <span className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking…
                      </span>
                    ) : (
                      aiExplanation ?? question.explanation
                    )}
                  </div>
                  <button
                    onClick={next}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gradient-hero px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow transition hover:opacity-95"
                  >
                    Next question <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
