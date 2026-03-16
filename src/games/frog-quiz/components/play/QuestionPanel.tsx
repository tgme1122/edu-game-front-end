import type { Question } from "../../types";

export default function QuestionPanel({
  question,
  qNo,
  total,
}: {
  question: Question | null;
  qNo: number;
  total: number;
}) {
  return (
    <section className="fq2-question" aria-label="Question">
      <div className="fq2-questionCount" aria-label={`Question ${qNo} of ${total}`}>
        {qNo} / {total}
      </div>
      <div className="fq2-questionCard">
        <div className="fq2-questionText">
          {question?.question ?? "Loading question…"}
        </div>
      </div>
    </section>
  );
}

