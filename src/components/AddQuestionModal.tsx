import React, { useMemo, useState } from "react";
import { createMyQuestion } from "../api/questionApi";

export type GameType = {
  id: string;
  title: string;
  slug: string;
  description: string;
  subject: string;
  grade: string;
  level: string;
  players: number;
  status: string;
  gameKey: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  game: GameType;
  token: string;
  mode?: "mcq" | "simple";
};

export default function AddQuestionModal({
  open,
  onClose,
  game,
  token,
  mode = "mcq",
}: Props) {
  const [questionText, setQuestionText] = useState<string>("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState<string>("");
  const [isPublic, setIsPublic] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<string>("");

  const canSubmit = useMemo(() => {
    if (!questionText.trim()) return false;
    if (!correctAnswer.trim()) return false;

    if (mode === "mcq") {
      const filled = options.map((x) => x.trim()).filter(Boolean);
      if (filled.length < 2) return false;
    }
    return true;
  }, [questionText, correctAnswer, options, mode]);

  if (!open) return null;

  const onChangeOption = (idx: number, val: string) => {
    setOptions((prev) => prev.map((x, i) => (i === idx ? val : x)));
  };

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      await createMyQuestion(token, {
        game_key: game.gameKey, // ✅ typedan keladi
        question_text: questionText.trim(),
        options: mode === "mcq" ? options.map((x) => x.trim()).filter(Boolean) : null,
        correct_answer: correctAnswer.trim(),
        is_public: isPublic,
      });

      // reset
      setQuestionText("");
      setOptions(["", "", "", ""]);
      setCorrectAnswer("");
      setIsPublic(false);

      onClose();
    } catch (error: any) {
      setErr(error?.response?.data?.detail ?? "Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal d-block" tabIndex={-1} style={{ background: "rgba(0,0,0,.5)" }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              Savol qo‘shish — {game.title} ({game.gameKey})
            </h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {err && <div className="alert alert-danger">{err}</div>}

              <div className="mb-3">
                <label className="form-label">Savol</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Savol matnini yozing..."
                />
              </div>

              {mode === "mcq" && (
                <div className="mb-3">
                  <label className="form-label">Variantlar (kamida 2 ta)</label>
                  <div className="row g-2">
                    {options.map((opt, idx) => (
                      <div className="col-12 col-md-6" key={idx}>
                        <input
                          className="form-control"
                          value={opt}
                          onChange={(e) => onChangeOption(idx, e.target.value)}
                          placeholder={`Variant ${idx + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">To‘g‘ri javob</label>
                <input
                  className="form-control"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="Masalan: 4 yoki 'Toshkent'..."
                />
              </div>

              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  id="isPublicCheck"
                />
                <label className="form-check-label" htmlFor="isPublicCheck">
                  Public (hamma ko‘rsin)
                </label>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
                Bekor
              </button>
              <button type="submit" className="btn btn-primary" disabled={!canSubmit || loading}>
                {loading ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}