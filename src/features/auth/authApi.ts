import { http, tokenStore } from "../../utils/http";

export type UserOut = {
  id: string;
  name: string;
  email: string;
  roles: string[];
};

export type LoginBody = { email: string; password: string };

export type LoginResponse = {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  user: UserOut;
};

// ✅ SIGNUP types
export type SignUpBody = {
  name: string;
  email: string;
  password: string;
};

// backend qaytargani turlicha bo‘lishi mumkin, shuning uchun flexible
export type SignUpResponse =
  | { message?: string; user?: UserOut }
  | LoginResponse;

export async function login(body: LoginBody) {
  const res = await http.post<LoginResponse>("/auth/login", body);
  tokenStore.setTokens(res.data.access_token, res.data.refresh_token);
  return res.data;
}

// ✅ SIGNUP (register)
export async function signup(body: SignUpBody) {
  // ⚠️ agar endpoint boshqa bo‘lsa shu yerini almashtirasiz
  const res = await http.post<SignUpResponse>("/auth/register", body);

  // Ba’zi backendlar register qilganda token ham qaytaradi.
  const anyRes: any = res.data;
  if (anyRes?.access_token && anyRes?.refresh_token) {
    tokenStore.setTokens(anyRes.access_token, anyRes.refresh_token);
  }

  return res.data;
}

export async function me() {
  const res = await http.get<UserOut>("/users/me");
  return res.data;
}

export async function logout() {
  await http.post("/auth/logout");
  tokenStore.clear();
}