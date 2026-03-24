import { useMemo, useState } from "react";
import { Sparkles, X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { generateFrogQuizQuestions } from "../data/service";

type Difficulty = "easy" | "medium" | "hard";
type QuestionType = "mcq-3" | "mcq-5";
type Language = "uz" | "en";

type SavedQuestion = {
  id?: string;
  question_text: string;
  options: string[];
  correct_answer: string;
  difficulty?: string | null;
  is_public?: boolean;
  subject?: string;
};

type FrogGameQuestionApi = {
  id?: string;
  question_text: string;
  options: string[] | null;
  correct_answer: string;
  difficulty?: string | null;
  is_public?: boolean;
  subject?: string | null;
};

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function normalizeSaved(
  items: FrogGameQuestionApi[],
  fallbackDifficulty: Difficulty
): SavedQuestion[] {
  return items
    .map((q) => ({
      id: q.id,
      question_text: String(q.question_text ?? "").trim(),
      options: Array.isArray(q.options)
        ? q.options.map((x) => String(x ?? "").trim()).filter(Boolean)
        : [],
      correct_answer: String(q.correct_answer ?? "").trim(),
      difficulty: (q.difficulty ?? fallbackDifficulty) as string,
      is_public: q.is_public,
      subject: q.subject || undefined,
    }))
    .filter(
      (q) =>
        q.question_text.length > 0 &&
        q.options.length >= 2 &&
        q.correct_answer.length > 0 &&
        q.options.includes(q.correct_answer)
    );
}

export default function GenerateQuestionsModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [limit, setLimit] = useState(5);
  const [topic, setTopic] = useState("");
  const [questionType, setQuestionType] = useState<QuestionType>("mcq-3");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [language, setLanguage] = useState<Language>("uz");
  const [isPublic, setIsPublic] = useState(true);
  const [subject, setSubject] = useState("");

  const [savedQuestions, setSavedQuestions] = useState<SavedQuestion[]>([]);
  const [loadingGen, setLoadingGen] = useState(false);
  const [err, setErr] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const safeLimit = clamp(Number.isFinite(limit) ? limit : 5, 1, 20);

  const canGenerate = useMemo(() => {
    return topic.trim().length >= 2 && subject.trim().length >= 1 && safeLimit >= 1;
  }, [topic, subject, safeLimit]);

  if (!open) return null;

  const onGenerate = async () => {
    if (!canGenerate || loadingGen) return;

    setErr("");
    setSuccessMessage("");
    setSavedQuestions([]);
    setLoadingGen(true);

    try {
      const res = await generateFrogQuizQuestions({
        limit: safeLimit,
        topic: topic.trim(),
        question_type: questionType,
        difficulty,
        language,
        game_key: "frog-quiz",
        is_public: isPublic,
        subject: subject.trim() || undefined,
      });

      const normalized = normalizeSaved(res.questions ? res.questions : [], difficulty);

      if (normalized.length === 0) {
        throw new Error("AI savollar yaratdi, lekin valid savollar kelmadi.");
      }

      setSavedQuestions(normalized);
      setSuccessMessage(
        res.message || `${normalized.length} ta savol yaratildi va saqlandi.`
      );
    } catch (e) {
      setSavedQuestions([]);
      setErr(e instanceof Error ? e.message : "AI orqali yaratishda xatolik yuz berdi.");
    } finally {
      setLoadingGen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-5xl overflow-hidden rounded-[28px] border border-white/10 bg-[#0f172a] text-white shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.16),transparent_35%),radial-gradient(circle_at_right,rgba(132,204,22,0.14),transparent_30%)]" />

        <div className="relative z-10 flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-400/15 text-lime-300 ring-1 ring-lime-300/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-wide text-white md:text-2xl">
                AI orqali savol yaratish
              </h2>
              <p className="text-sm text-white/60">
                Parametrlarni kiriting va savollarni avtomatik yarating
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative z-10 grid max-h-[calc(92vh-84px)] grid-cols-1 overflow-y-auto md:grid-cols-[380px_minmax(0,1fr)]">
          <div className="border-b border-white/10 p-6 md:border-b-0 md:border-r">
            {err ? (
              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-red-200">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="text-sm">{err}</div>
              </div>
            ) : null}

            {successMessage ? (
              <div className="mb-4 flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="text-sm">{successMessage}</div>
              </div>
            ) : null}

            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-white/80">Mavzu</span>
                <input
                  className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none transition placeholder:text-white/35 focus:border-lime-300/40 focus:bg-white/10"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Masalan: Hayvonlar, Tabiat..."
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-bold text-white/80">Fan</span>
                <input
                  className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none transition placeholder:text-white/35 focus:border-lime-300/40 focus:bg-white/10"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Geografiya, Tarix, Biologiya..."
                  list="fq-ai-subjects"
                />
              </label>

              <datalist id="fq-ai-subjects">
                <option value="Ona tili" />
                <option value="Matematika" />
                <option value="Ingliz tili" />
                <option value="Biologiya" />
                <option value="Mantiq" />
              </datalist>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-white/80">
                    Savollar soni
                  </span>
                  <input
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none transition focus:border-lime-300/40 focus:bg-white/10"
                    type="number"
                    min={1}
                    max={20}
                    value={safeLimit}
                    onChange={(e) => setLimit(parseInt(e.target.value || "5", 10))}
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-white/80">
                    Savol turi
                  </span>
                  <select
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none transition focus:border-lime-300/40 focus:bg-white/10"
                    value={questionType}
                    onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                  >
                    <option className="bg-slate-900" value="mcq-3">
                      MCQ (3 variant)
                    </option>
                    <option className="bg-slate-900" value="mcq-5">
                      MCQ (5 variant)
                    </option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-white/80">
                    Qiyinlik
                  </span>
                  <select
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none transition focus:border-lime-300/40 focus:bg-white/10"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  >
                    <option className="bg-slate-900" value="easy">
                      Oson
                    </option>
                    <option className="bg-slate-900" value="medium">
                      O‘rtacha
                    </option>
                    <option className="bg-slate-900" value="hard">
                      Qiyin
                    </option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-white/80">Til</span>
                  <select
                    className="h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-white outline-none transition focus:border-lime-300/40 focus:bg-white/10"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                  >
                    <option className="bg-slate-900" value="uz">
                      Uzbek
                    </option>
                    <option className="bg-slate-900" value="en">
                      English
                    </option>
                  </select>
                </label>
              </div>

              <label className="mt-2 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                <input
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-transparent text-lime-400 focus:ring-lime-400"
                />
                <span className="text-sm font-medium text-white/80">
                  Public (hamma ko‘rsin)
                </span>
              </label>

              <button
                type="button"
                onClick={onGenerate}
                disabled={!canGenerate || loadingGen}
                className="mt-2 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-lime-300 px-5 py-3 text-base font-black text-[#173300] shadow-[0_12px_26px_rgba(0,0,0,0.22)] transition hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingGen ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Yaratilib DB ga saqlanmoqda...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Savollarni yaratish va saqlash
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-white">Saqlangan savollar</h3>
                <p className="text-sm text-white/55">
                  {savedQuestions.length
                    ? `${savedQuestions.length} ta savol yaratildi`
                    : "Hali savol yo‘q"}
                </p>
              </div>
            </div>

            {savedQuestions.length ? (
              <div className="space-y-4">
                {savedQuestions.map((q, idx) => (
                  <div
                    key={q.id ?? idx}
                    className="rounded-[24px] border border-white/10 bg-white/5 p-5 shadow-[0_16px_30px_rgba(0,0,0,0.18)]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lime-300 text-sm font-black text-[#173300]">
                        {idx + 1}
                      </div>
                      <div className="pt-0.5 text-base font-bold leading-6 text-white">
                        {q.question_text}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-2">
                      {q.options.map((o, i) => {
                        const correct = o === q.correct_answer;

                        return (
                          <div
                            key={i}
                            className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
                              correct
                                ? "border-emerald-300/30 bg-emerald-500/15 text-emerald-100"
                                : "border-white/10 bg-black/15 text-white/80"
                            }`}
                          >
                            {o}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                      <span className="rounded-full bg-lime-300/15 px-3 py-1 text-lime-200 ring-1 ring-lime-300/20">
                        Correct: {q.correct_answer}
                      </span>
                      <span className="rounded-full bg-sky-400/15 px-3 py-1 text-sky-200 ring-1 ring-sky-300/20">
                        Difficulty: {q.difficulty ?? difficulty}
                      </span>
                      <span className="rounded-full bg-fuchsia-400/15 px-3 py-1 text-fuchsia-200 ring-1 ring-fuchsia-300/20">
                        Fan: {q.subject ?? subject}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[320px] items-center justify-center rounded-[28px] border border-dashed border-white/10 bg-white/[0.03] px-6 text-center">
                <div>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-white/35">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div className="mt-4 text-lg font-bold text-white/70">
                    Hozircha preview yo‘q
                  </div>
                  <p className="mt-2 max-w-md text-sm leading-6 text-white/45">
                    Parametrlarni to‘ldiring va “Savollarni yaratish va saqlash”
                    tugmasini bosing.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}