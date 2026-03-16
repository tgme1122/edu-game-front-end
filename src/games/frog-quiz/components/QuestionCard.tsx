import { type Question } from "../types";

const LETTERS = ["A", "B", "C", "D", "E"];

function pointStyle(point: { x: number; y: number }) {
  return {
    ["--leaf-x" as string]: point.x,
    ["--leaf-y" as string]: point.y,
  } as React.CSSProperties;
}

export default function QuestionCard({
  question,
  qNo,
  total,
  onPick,
  selectedOpt,
  sinkingOpt,
  locked,
  phase,
  positions,
  registerPadRef,
}: {
  question: Question;
  qNo: number;
  total: number;
  onPick: (i: number) => void;
  selectedOpt: number | null;
  sinkingOpt: number | null;
  locked: boolean;
  phase: string;
  positions: Array<{ x: number; y: number }>;
  registerPadRef?: (index: number, el: HTMLButtonElement | null) => void;
}) {
  const opts = question.options;

  return (
    <div className="fq-question-wrap">
      <div className="fq-qcount">
        {qNo} / {total}
      </div>

      <div className="fq-question-card">
        <div className="fq-question-text">{question.question}</div>
      </div>

      <div className="fq-pads">
        {opts.map((opt, i) => {
          const isSelected = selectedOpt === i;
          const isSinking = sinkingOpt === i;
          const pos = positions[i] ?? { x: 50, y: 50 };

          return (
            <button
              key={i}
              ref={(el) => registerPadRef?.(i, el)}
              type="button"
              disabled={locked}
              className={[
                "fq-pad",
                phase === "round-enter" ? "is-entering" : "",
                phase === "round-exit" ? "is-exiting" : "",
                isSelected ? "is-selected" : "",
                isSinking ? "is-sinking" : "",
              ].join(" ")}
              style={pointStyle(pos)}
              onClick={() => onPick(i)}
            >
              <span className="fq-pad-letter">{LETTERS[i] ?? String(i + 1)}</span>
              <span className="fq-pad-text">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}