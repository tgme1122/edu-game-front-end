import { useMemo, useState } from "react";
import { generateFrogQuizQuestions } from "../service";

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
      subject: q.subject||undefined,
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
  const canGenerate = useMemo(
    () => topic.trim().length >= 2 && subject.trim().length >= 1 && safeLimit >= 1,
    [topic, subject, safeLimit]
  );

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

      const normalized = normalizeSaved(res.questions ? res.questions:[], difficulty);

      if (normalized.length === 0) {
        throw new Error("AI savollar yaratdi, lekin valid savollar kelmadi.");
      }

      setSavedQuestions(normalized);
      setSuccessMessage(res.message || `${normalized.length} ta savol yaratildi va saqlandi.`);
    } catch (e) {
      setSavedQuestions([]);
      setErr(e instanceof Error ? e.message : "AI orqali yaratishda xatolik yuz berdi.");
    } finally {
      setLoadingGen(false);
    }
  };

  return (
    <div className="fq-ai-overlay" role="dialog" aria-modal="true" aria-label="AI savol qo‘shish">
      <div className="fq-ai-modal">
        <div className="fq-ai-header">
          <div className="fq-ai-title">AI orqali savol yaratish</div>
          <button type="button" className="fq-ai-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="fq-ai-body">
          {err ? <div className="fq-ai-error">{err}</div> : null}
          {successMessage ? <div className="fq-ai-success">{successMessage}</div> : null}

          <div className="fq-ai-grid">
            <label className="fq-ai-field">
              <span className="fq-ai-label">Mavzu</span>
              <input
                className="fq-ai-input"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Masalan: Hayvonlar, Tabiat, Oziq-ovqat..."
              />
            </label>

            <label className="fq-ai-field">
              <span className="fq-ai-label">Fan</span>
              <input
                className="fq-ai-input"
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

            <label className="fq-ai-field">
              <span className="fq-ai-label">Savollar soni</span>
              <input
                className="fq-ai-input"
                type="number"
                min={1}
                max={20}
                value={safeLimit}
                onChange={(e) => setLimit(parseInt(e.target.value || "5", 10))}
              />
            </label>

            <label className="fq-ai-field">
              <span className="fq-ai-label">Savol turi</span>
              <select
                className="fq-ai-input"
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value as QuestionType)}
              >
                <option value="mcq-3">MCQ (3 variant)</option>
                <option value="mcq-5">MCQ (5 variant)</option>
              </select>
            </label>

            <label className="fq-ai-field">
              <span className="fq-ai-label">Qiyinlik</span>
              <select
                className="fq-ai-input"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                <option value="easy">Oson</option>
                <option value="medium">O‘rtacha</option>
                <option value="hard">Qiyin</option>
              </select>
            </label>

            <label className="fq-ai-field">
              <span className="fq-ai-label">Til</span>
              <select
                className="fq-ai-input"
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
              >
                <option value="uz">Uzbek</option>
                <option value="en">English</option>
              </select>
            </label>

            <label className="fq-ai-field fq-ai-fieldRow">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              <span className="fq-ai-labelInline">Public (hamma ko‘rsin)</span>
            </label>
          </div>

          <div className="fq-ai-actions">
            <button
              type="button"
              className="fq-ai-btn fq-ai-btnPrimary"
              onClick={onGenerate}
              disabled={!canGenerate || loadingGen}
            >
              {loadingGen ? "Yaratilib DB ga saqlanmoqda..." : "Savollarni yaratish va saqlash"}
            </button>
          </div>

          <div className="fq-ai-preview">
            <div className="fq-ai-previewTop">
              <div className="fq-ai-previewTitle">Saqlangan savollar</div>
              <div className="fq-ai-previewMeta">
                {savedQuestions.length ? `${savedQuestions.length} ta savol` : "Hali savol yo‘q"}
              </div>
            </div>

            {savedQuestions.length ? (
              <div className="fq-ai-list">
                {savedQuestions.map((q, idx) => (
                  <div key={q.id ?? idx} className="fq-ai-item">
                    <div className="fq-ai-q">
                      <span className="fq-ai-qNo">{idx + 1}.</span> {q.question_text}
                    </div>

                    <div className="fq-ai-opts">
                      {q.options.map((o, i) => (
                        <div
                          key={i}
                          className={[
                            "fq-ai-opt",
                            o === q.correct_answer ? "is-correct" : "",
                          ].join(" ")}
                        >
                          {o}
                        </div>
                      ))}
                    </div>

                    <div className="fq-ai-foot">
                      <span>Correct: {q.correct_answer}</span>
                      <span>Difficulty: {q.difficulty ?? difficulty}</span>
                      <span>Fan: {q.subject ?? subject}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="fq-ai-empty">
                Parametrlarni to‘ldiring va “Savollarni yaratish va saqlash” ni bosing.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
