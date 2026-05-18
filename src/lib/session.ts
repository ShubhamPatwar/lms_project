// Lightweight client-side "session" for the demo. Swap for Lovable Cloud auth or NextAuth in prod.
export type Student = { id: string; name: string; topic: string };

const KEY = "ada.student";

export function getStudent(): Student | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

export function setStudent(s: Student) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearStudent() {
  localStorage.removeItem(KEY);
}
