// Server-only OpenAI client. NEVER import from client code.
import OpenAI from "openai";

export function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured on the server.");
  return new OpenAI({ apiKey });
}

export const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
