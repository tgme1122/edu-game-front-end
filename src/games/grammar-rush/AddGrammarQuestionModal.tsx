import React, { useMemo, useState } from "react";
import { createMyQuestion } from "../../api/questionApi";
import { renderSentenceWithBlank } from "../../utils/renderSentenceWithBlank";
import "./AddGrammarQuestionModal.css";

type Props = {
  open: boolean;
  onClose: () => void;
  token: string;
  gameKey: string; // "grammar-rush"
};

const DEFAULT_OPTIONS = ["go", "goes", "going", "gone"];

export default function AddGrammarQuestionModal({ open, onClose, token, gameKey }: Props) {
  const [sentence, setSentence] = useState<string>("She ____ to school every day.");
  const [options, setOptions] = useState<string[]>(DEFAULT_OPTIONS);
  const [answer, setAnswer] = useState<string>(""); // ✅ dropdown tanlaydi
  const [isPublic, setIsPublic] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<string>("");

  // ✅ "____" emas, 3+ underscore bo'lsa ham qabul
  const hasBlank = useMemo(() => /_{3,}/.test(sentence), [sentence]);

  const cleanedOptions = useMemo(() => {
    // trim + duplicate olib tashlash
    const normalized = options
      .map((x) => x.trim())
      .filter(Boolean);

    const unique: string[] = [];
    const seen = new Set<string>();
    for (const item of normalized) {
      const key = item.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    }
    return unique;
  }, [options]);

  const canSubmit = useMemo(() => {
    if (!token) return false;
    if (!sentence.trim()) return false;
    if (!hasBlank) return false;
    if (cleanedOptions.length < 2) return false;
    if (!answer.trim()) return false;
    if (!cleanedOptions.includes(answer.trim())) return false;
    return true;
  }, [token, sentence, hasBlank, cleanedOptions, answer]);

  if (!open) return null;

  const onChangeOption = (idx: number, val: string) => {
    setOptions((prev) => prev.map((x, i) => (i === idx ? val : x)));
  };

  const close = () => {
    if (loading) return;
    setErr("");
    onClose();
  };

  const submit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setErr("");
    setLoading(true);
    try {
      await createMyQuestion(token, {
        game_key: gameKey,
        question_text: sentence.trim(),
        options: cleanedOptions,
        correct_answer: answer.trim(),
        is_public: isPublic,
      });

      close();
    } catch (error: any) {
      setErr(error?.response?.data?.detail ?? "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  const blankHint = hasBlank ? null : (
    <div className="agm-hint agm-hint--danger">
      Sentence ichida bo‘sh joy uchun <b>____</b> (yoki kamida <b>___</b>) bo‘lishi shart.
    </div>
  );

  const answerHint =
    cleanedOptions.length >= 2 ? null : (
      <div className="agm-hint agm-hint--danger">
        Kamida 2 ta option kiriting.
      </div>
    );

  return (
    <div className="agm-backdrop" role="dialog" aria-modal="true" aria-label="Add Question">
      <div className="agm-modal">
        <div className="agm-header">
          <div>
            <div className="agm-title">Savol qo‘shish</div>
            <div className="agm-subtitle">Grammar Rush • {gameKey}</div>
          </div>

          <button type="button" className="agm-close" onClick={close} aria-label="Close">
            ✕
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="agm-body">
            {err && <div className="agm-alert">{err}</div>}

            <div className="agm-info">
              Jumla ichida bo‘sh joyni <b>____</b> bilan belgilang. Answer — shu joyga qo‘yiladigan variant.
            </div>

            <div className="agm-grid">
              {/* LEFT */}
              <div className="agm-card">
                <label className="agm-label">Sentence (____ bilan)</label>
                <input
                  className="agm-input"
                  value={sentence}
                  onChange={(e) => setSentence(e.target.value)}
                  placeholder="She ____ to school every day."
                />
                {blankHint}

                <label className="agm-label" style={{ marginTop: 14 }}>
                  Options
                </label>

                <div className="agm-options">
                  {options.map((op, idx) => (
                    <div key={idx} className="agm-optionRow">
                      <span className="agm-badge">{String.fromCharCode(65 + idx)}</span>
                      <input
                        className="agm-input"
                        value={op}
                        onChange={(e) => onChangeOption(idx, e.target.value)}
                        placeholder={`Option ${idx + 1}`}
                      />
                    </div>
                  ))}
                </div>

                {answerHint}

                <div className="agm-row" style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="agm-btn agm-btn--ghost"
                    onClick={() => setOptions((prev) => [...prev, ""])}
                    disabled={loading || options.length >= 8}
                    title="Yana option qo'shish"
                  >
                    + Option
                  </button>

                  <button
                    type="button"
                    className="agm-btn agm-btn--ghost"
                    onClick={() => {
                      setOptions(DEFAULT_OPTIONS);
                      setSentence("She ____ to school every day.");
                      setAnswer("");
                      setIsPublic(false);
                      setErr("");
                    }}
                    disabled={loading}
                  >
                    Tozalash
                  </button>
                </div>
              </div>

              {/* RIGHT */}
              <div className="agm-card">
                <label className="agm-label">Answer (to‘g‘ri variant)</label>
                <select
                  className="agm-input"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                >
                  <option value="">To‘g‘ri javobni tanlang</option>
                  {cleanedOptions.map((op, idx) => (
                    <option key={`${op}-${idx}`} value={op}>
                      {op}
                    </option>
                  ))}
                </select>

                <div className="agm-preview">
                  <div className="agm-previewTitle">Preview</div>
                  <div className="agm-previewSentence">
                    {renderSentenceWithBlank(sentence)}
                  </div>
                </div>

                <div className="agm-toggle">
                  <input
                    id="agmPublic"
                    type="checkbox"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                  />
                  <label htmlFor="agmPublic">Public (hamma ko‘rsin)</label>
                </div>

                <div className="agm-mini">
                  <div className="agm-miniRow">
                    <span>Options:</span>
                    <b>{cleanedOptions.length}</b>
                  </div>
                  <div className="agm-miniRow">
                    <span>Blank:</span>
                    <b>{hasBlank ? "✅" : "❌"}</b>
                  </div>
                </div>

                {!canSubmit && (
                  <div className="agm-hint">
                    Saqlash uchun: blank + kamida 2 option + answer tanlangan bo‘lsin.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="agm-footer">
            <button type="button" className="agm-btn agm-btn--ghost" onClick={close} disabled={loading}>
              Bekor
            </button>

            <button type="submit" className="agm-btn agm-btn--primary" disabled={!canSubmit || loading}>
              {loading ? "Saqlanmoqda..." : "Saqlash"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}