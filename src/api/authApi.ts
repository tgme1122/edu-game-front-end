import { http } from "../utils/http"; 


export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export type RegisterResponse = {
  id?: string;
  name?: string;
  email?: string;
  message?: string;
};

export async function registerUser(payload: RegisterPayload) {
  const res = await http.post<RegisterResponse>("/auth/register", payload);
  return res.data;
}