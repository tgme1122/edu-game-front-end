import { useFrogQuizStore } from "../store/useFrogQuizStore";

export function QuestionBanner() {
  const question = useFrogQuizStore((s) => s.questions[s.questionIndex]);
  const index = useFrogQuizStore((s) => s.questionIndex);
  const total = useFrogQuizStore((s) => s.questions.length);

  if (!question) return null;

  return (
    <div className="relative z-20 px-4 pt-3 md:px-6">
      <div className="mx-auto flex max-w-[1640px] items-center overflow-hidden rounded-[18px] border-[3px] border-[#98d55e] bg-[#f5f5f2] shadow-[0_8px_24px_rgba(0,0,0,0.15)]">
        <div className="flex h-[108px] w-[170px] shrink-0 flex-col justify-between border-r border-black/10 bg-white/70 px-4 py-3">
          <div className="inline-flex w-fit rounded-full bg-[#6aaa12] px-3 py-1 text-[12px] font-extrabold text-white shadow">
            Question: {index + 1} / {total}
          </div>

          <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            Choose for the active team
          </div>
        </div>

        <div className="flex min-h-[108px] flex-1 items-center px-6">
          <h2 className="w-full text-center text-[28px] font-black leading-tight text-[#262626] md:text-[34px]">
            {question.text}
          </h2>
        </div>
      </div>
    </div>
  );
}