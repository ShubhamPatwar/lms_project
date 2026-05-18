import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getOpenAI, MODEL } from "./openai.server";
import type { Difficulty, Question } from "./quiz-engine";

const GenerateInput = z.object({
  topic: z.string().min(1).max(120),
  difficulty: z.number().int().min(1).max(5),
  recentConcepts: z.array(z.string().max(80)).max(20).default([]),
  weakConcepts: z.array(z.string().max(80)).max(10).default([]),
});

const QuestionSchema = z.object({
  concept: z.string().min(1).max(80),
  prompt: z.string().min(1).max(800),
  choices: z.array(z.string().min(1).max(240)).length(4),
  answerIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(1).max(1200),
  misconceptionTag: z.string().max(80).optional().nullable(),
});

export const generateQuestion = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => GenerateInput.parse(d))
  .handler(async ({ data }): Promise<Question> => {
    const openai = getOpenAI();
    const difficultyLabel = ["very easy", "easy", "medium", "hard", "very hard"][data.difficulty - 1];

    const sys = `You are an expert tutor authoring adaptive multiple-choice questions.
Always return STRICT JSON matching this schema:
{ "concept": string, "prompt": string, "choices": [string, string, string, string], "answerIndex": 0|1|2|3, "explanation": string, "misconceptionTag": string|null }
Rules:
- One unambiguous correct answer.
- Distractors must reflect realistic student misconceptions.
- "explanation" must teach why the answer is correct and why common wrong choices are tempting.
- "misconceptionTag" should be a short kebab-case tag identifying the misconception the wrong answers test, or null.`;

    const user = `Topic: ${data.topic}
Difficulty: ${data.difficulty}/5 (${difficultyLabel})
Avoid repeating these recent concepts: ${data.recentConcepts.join(", ") || "(none)"}
Prioritize re-teaching these weak concepts if relevant: ${data.weakConcepts.join(", ") || "(none)"}
Return JSON only.`;

    const completion = await openai.chat.completions.create({
      model: MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      temperature: 0.7,
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = QuestionSchema.parse(JSON.parse(raw));

    return {
      id: crypto.randomUUID(),
      concept: parsed.concept,
      difficulty: data.difficulty as Difficulty,
      prompt: parsed.prompt,
      choices: parsed.choices,
      answerIndex: parsed.answerIndex,
      explanation: parsed.explanation,
      misconceptionTag: parsed.misconceptionTag ?? undefined,
    };
  });

const ExplainInput = z.object({
  prompt: z.string().min(1).max(800),
  choices: z.array(z.string()).length(4),
  correctIndex: z.number().int().min(0).max(3),
  studentChoice: z.number().int().min(0).max(3),
  concept: z.string().max(80),
});

export const explainAnswer = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ExplainInput.parse(d))
  .handler(async ({ data }) => {
    const openai = getOpenAI();
    const wasCorrect = data.studentChoice === data.correctIndex;
    const completion = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: "system",
          content:
            "You are a warm, concise tutor. In 3-5 sentences, explain the concept clearly. If the student was wrong, name the misconception and correct it. Avoid restating the question.",
        },
        {
          role: "user",
          content: `Concept: ${data.concept}
Question: ${data.prompt}
Choices: ${data.choices.map((c, i) => `${i}) ${c}`).join(" | ")}
Correct answer index: ${data.correctIndex}
Student picked index: ${data.studentChoice} (${wasCorrect ? "correct" : "incorrect"})`,
        },
      ],
      temperature: 0.5,
    });

    return { explanation: completion.choices[0]?.message?.content?.trim() ?? "" };
  });
