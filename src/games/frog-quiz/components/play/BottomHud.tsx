export default function BottomHud({ timeLeft }: { timeLeft: number }) {
  return (
    <footer className="fq2-bottomHud" aria-label="Round status">
      <div className="fq2-timerPill" aria-label={`Time left: ${timeLeft} seconds`}>
        <span className="fq2-timerLabel">Time</span>
        <span className="fq2-timerValue">
          {String(Math.max(0, timeLeft)).padStart(2, "0")}
        </span>
      </div>
    </footer>
  );
}

