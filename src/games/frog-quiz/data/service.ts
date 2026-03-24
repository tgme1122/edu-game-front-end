import { type FrogGameQuestionApi, type Question } from "../types";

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

function uniqueStrings(items: string[]) {
  const map = new Map<string, string>();

  for (const item of items) {
    const clean = collapseWhitespace(item);
    if (!clean) continue;
    const key = canonical(clean);
    if (!map.has(key)) {
      map.set(key, clean);
    }
  }

  return Array.from(map.values());
}

function normalizeQuestion(raw: FrogGameQuestionApi, index: number): Question | null {
  const text = collapseWhitespace(raw.question_text ?? "");
  const correctRaw = collapseWhitespace(raw.correct_answer ?? "");
  const optionsRaw = Array.isArray(raw.options)
    ? raw.options
        .filter((x): x is string => typeof x === "string")
        .map(collapseWhitespace)
    : [];

  let options = uniqueStrings(optionsRaw);

  if (!text || options.length < 2) return null;

  let correctValue = "";

  const exact = options.find((o) => canonical(o) === canonical(correctRaw));
  if (exact) {
    correctValue = exact;
  } else if (/^[A-E]$/i.test(correctRaw)) {
    const idx = "ABCDE".indexOf(correctRaw.toUpperCase());
    if (idx >= 0 && idx < options.length) {
      correctValue = options[idx];
    }
  } else if (/^\d+$/.test(correctRaw)) {
    const idx = Number.parseInt(correctRaw, 10) - 1;
    if (idx >= 0 && idx < options.length) {
      correctValue = options[idx];
    }
  } else if (correctRaw) {
    correctValue = correctRaw;
  }

  if (correctValue && !options.some((o) => canonical(o) === canonical(correctValue))) {
    options.push(correctValue);
  }

  options = uniqueStrings(options);

  if (options.length < 2) return null;

  const finalCorrect =
    options.find((o) => canonical(o) === canonical(correctValue)) ?? options[0];

  const shuffled = shuffleArray(options);

  return {
    id: raw.id != null ? String(raw.id) : `q-${index}`,
    text,
    options: shuffled,
    correctAnswer: finalCorrect,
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
    throw new Error(`API xato (${res.status}): ${text.slice(0, 160)}`);
  }

  const data: FrogGameQuestionApi[] = JSON.parse(text);

  const normalized = data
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