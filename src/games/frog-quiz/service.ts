import { type FrogGameQuestionApi, type Question } from "./types";

const API_BASE =
  import.meta.env.VITE_API_URL ??
  import.meta.env.VITE_API_BASE ??
  "http://127.0.0.1:8000";

function collapseWhitespace(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function canonical(value: string) {
  return collapseWhitespace(value).toLowerCase();
}

function shuffleArray<T>(items: T[]) {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeQuestion(raw: FrogGameQuestionApi, index: number): Question | null {
  const question = collapseWhitespace(raw.question_text ?? "");
  const correctRaw = collapseWhitespace(raw.correct_answer ?? "");
  const optionsRaw = Array.isArray(raw.options)
    ? raw.options.filter((x): x is string => typeof x === "string").map(collapseWhitespace)
    : [];

  const options = optionsRaw.filter(Boolean);

  if (!question || options.length < 2) return null;

  const optionCanon = options.map(canonical);
  let correctIndex = correctRaw ? optionCanon.findIndex((o) => o === canonical(correctRaw)) : -1;

  if (correctIndex < 0 && /^[A-E]$/i.test(correctRaw)) {
    const letterIdx = "ABCDE".indexOf(correctRaw.toUpperCase());
    if (letterIdx >= 0 && letterIdx < options.length) correctIndex = letterIdx;
  }

  if (correctIndex < 0 && /^\d+$/.test(correctRaw)) {
    const n = Number.parseInt(correctRaw, 10);
    if (Number.isFinite(n) && n >= 1 && n <= options.length) correctIndex = n - 1;
  }

  if (correctIndex < 0 && correctRaw && options.length < 5) {
    options.push(correctRaw);
    correctIndex = options.length - 1;
  }

  if (correctIndex < 0) correctIndex = 0;

  const correctValueCanon = canonical(options[correctIndex] ?? "");
  const shuffled = shuffleArray(options);
  let shuffledCorrectIndex = shuffled.map(canonical).findIndex((o) => o === correctValueCanon);
  if (shuffledCorrectIndex < 0) shuffledCorrectIndex = 0;

  return {
    id: raw.id != null ? String(raw.id) : `q-${index}`,
    question,
    options: shuffled,
    correctIndex: shuffledCorrectIndex,
  };
}

export async function fetchFrogQuizQuestions(subject?: string): Promise<Question[]> {
  const trimmedSubject = subject?.trim();
  const url = new URL(`${API_BASE}/frog-game-questions/`);

  if (trimmedSubject) {
    url.searchParams.set("subject", trimmedSubject);
  }
  const token = localStorage.getItem("access_token");

  const res = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(`API xato (${res.status}): ${text.slice(0, 120)}`);
  }

  const data: FrogGameQuestionApi[] = JSON.parse(text);

  const filteredBySubject = trimmedSubject
    ? data.filter((q) => canonical(String(q.subject ?? "")) === canonical(trimmedSubject))
    : data;

  const normalized = filteredBySubject
    .map((q, i) => normalizeQuestion(q, i))
    .filter((x): x is Question => Boolean(x));

  if (normalized.length === 0) {
    throw new Error(
      trimmedSubject
        ? `Tanlangan fan bo‘yicha savollar topilmadi: ${trimmedSubject}`
        : "Savollar topilmadi."
    );
  }

  return normalized;
}

export type FrogQuizQuestionCreatePayload = {
  game_key: "frog-quiz";
  question_text: string;
  options: string[];
  correct_answer: string;
  difficulty?: string | null;
  subject?: string;
  is_public: boolean;
};

export async function createFrogQuizQuestion(payload: FrogQuizQuestionCreatePayload) {
  const url = `${API_BASE}/frog-game-questions/`;
  const token = localStorage.getItem("access_token");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`API error (${res.status}): ${text.slice(0, 200)}`);
  }

  return JSON.parse(text);
}

export type FrogQuizGenerateParams = {
  limit: number;
  topic: string;
  question_type: "mcq-3" | "mcq-5";
  difficulty: "easy" | "medium" | "hard";
  language?: "uz" | "en";
  game_key?: "frog-quiz";
  is_public?: boolean;
  subject?: string;
};

export type FrogQuizGenerateResponse = {
  message: string;
  count: number;
  questions: FrogGameQuestionApi[];
};

export async function generateFrogQuizQuestions(params: FrogQuizGenerateParams) {
  const url = `${API_BASE}/frog-game-questions/generate`;
  const token = localStorage.getItem("access_token");

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      ...params,
      game_key: params.game_key ?? "frog-quiz",
      is_public: params.is_public ?? true,
    }),
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(`AI generate failed (${res.status}): ${text.slice(0, 200)}`);
  }

  return JSON.parse(text) as FrogQuizGenerateResponse;
}
