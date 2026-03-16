import axios from "axios";

export type QuestionCreatePayload = {
  game_key: string;
  question_text: string;
  options?: string[] | null;
  correct_answer: string;
  difficulty?: string | null;
  is_public?: boolean;
};

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";

export async function createMyQuestion(token: string, payload: QuestionCreatePayload) {
  const res = await axios.post(`${API_BASE}/questions/my`, payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(res.data);
  
  return res.data;
}



export async function getMyQuestions(token: string, gameKey: string) {
  const res = await axios.get(`${API_BASE}/questions/my`, {
    params: { game_key: gameKey },
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}