import { motion, AnimatePresence } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useFrogQuizStore } from "../store/useFrogQuizStore";

export function TopQuestionHUD() {
  const question = useFrogQuizStore((s) => s.questions[s.questionIndex]);
  const questionIndex = useFrogQuizStore((s) => s.questionIndex);
  const total = useFrogQuizStore((s) => s.questions.length);
  const phase = useFrogQuizStore((s) => s.phase);

  if (!question) return null;

  return (
    <div className="pointer-events-none absolute left-1/2 top-6 z-30 w-[min(960px,68vw)] -translate-x-1/2">
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: -14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ duration: 0.28 }}
        >
          <Card className="border-white/15 bg-slate-950/60 px-6 py-5 shadow-2xl backdrop-blur-xl">
            <div className="mb-3 flex items-center justify-between gap-4">
              <Badge className="bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/20">
                Question {questionIndex + 1} / {total}
              </Badge>
              <Badge className="bg-sky-500/20 text-sky-100 hover:bg-sky-500/20">
                {phase}
              </Badge>
            </div>

            <h1 className="text-center text-2xl font-bold leading-tight text-white md:text-3xl">
              {question.text}
            </h1>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}