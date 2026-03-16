import { useEffect, useRef, useState } from "react";
import "./Baraban.css";

const BarabanPage = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [spinCount, setSpinCount] = useState(0);

  const [students, setStudents] = useState<string[]>([
    "Ahror",
    "Birgit",
    "Doniyor",
    "Faruza",
    "Gaybulla",
    "Husna",
    "Ikrom",
    "Jaloliddin",
  ]);

  const [newStudent, setNewStudent] = useState("");

  const colors = [
    "#ff6b6b",
    "#4ecdc4",
    "#45b7d1",
    "#f7b731",
    "#bb8fce",
    "#26de81",
    "#fd9644",
    "#778beb",
  ];

  const pointerAngle = 270;

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = 150;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotation * Math.PI) / 180);

    const angle = 360 / students.length;

    students.forEach((s, i) => {
      const start = (i * angle * Math.PI) / 180;
      const end = ((i + 1) * angle * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, start, end);
      ctx.closePath();

      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();

      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.stroke();

      const textAngle = (start + end) / 2;
      ctx.save();
      ctx.rotate(textAngle);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "right";
      ctx.fillText(s, r - 10, 5);
      ctx.restore();
    });

    ctx.restore();

    // center
    ctx.beginPath();
    ctx.arc(cx, cy, 25, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.stroke();

    // 🔥 TO‘G‘RI POINTER (YUQORIDA)
    ctx.beginPath();
    ctx.moveTo(cx, cy - r - 5);
    ctx.lineTo(cx - 15, cy - r - 35);
    ctx.lineTo(cx + 15, cy - r - 35);
    ctx.closePath();
    ctx.fillStyle = "#333";
    ctx.fill();
  };

  useEffect(() => {
    drawWheel();
  }, [rotation, students]);

  const spin = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setSelected(null);

    const total = 360 * (5 + Math.random() * 3) + Math.random() * 360;
    const start = rotation;
    const duration = 3000;
    const startTime = Date.now();

    const animate = () => {
      const p = Math.min((Date.now() - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);

      const newRot = start + total * ease;
      setRotation(newRot % 360);

      if (p < 1) requestAnimationFrame(animate);
      else {
        setIsSpinning(false);

        const final = (start + total) % 360;
        const seg = 360 / students.length;
        const local = (pointerAngle - final + 360) % 360;
        const index = Math.floor(local / seg);

        setSelected(students[index]);
        setSpinCount((c) => c + 1);
      }
    };

    animate();
  };

  const addStudent = () => {
    if (newStudent.trim() && students.length < 8) {
      setStudents([...students, newStudent.trim()]);
      setNewStudent("");
    }
  };

  const removeStudent = (i: number) => {
    setStudents(students.filter((_, idx) => idx !== i));
  };

  return (
    <div className="wrapper">

      {/* LEFT — WHEEL */}
      <div className="wheelCard">
        <canvas ref={canvasRef} width={400} height={400} />

        {selected && (
          <div className="winner">
            Tanlandi: <b>{selected}</b>
          </div>
        )}

        <p className="count">Jami aylantirilgan: {spinCount}</p>

        <button className="spinBtn" onClick={spin}>
          {isSpinning ? "Aylanyapti..." : "Barabanni aylantir"}
        </button>
      </div>

      {/* RIGHT — STUDENTS */}
      <div className="listCard">
        <h3>O‘quvchilar ({students.length}/8)</h3>

        <div className="addBox">
          <input
            value={newStudent}
            onChange={(e) => setNewStudent(e.target.value)}
            placeholder="Ism yoz..."
          />
          <button onClick={addStudent}>+</button>
        </div>

        <div className="studentList">
          {students.map((s, i) => (
            <div key={s} className="student">
              <span>{s}</span>
              <button onClick={() => removeStudent(i)}>✕</button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default BarabanPage;
