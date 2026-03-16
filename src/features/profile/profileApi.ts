import { http } from "../../utils/http";
import type { UserOut } from "../auth/authApi";

// 1) userni qayta olish
export async function getMe() {
  const res = await http.get<UserOut>("/users/me");
  return res.data;
}

// 2) profil update (name, email va h.k.)
export async function updateMe(data: Partial<Pick<UserOut, "name" | "email">>) {
  // Backendda qaysi endpoint bo'lsa shunga moslang:
  // variant A: PATCH /users/me
  const res = await http.patch<UserOut>("/users/me", data);
  return res.data;
}

// 3) avatar upload
export async function uploadAvatar(file: File) {
  // Backendda qaysi endpoint bo'lsa shunga moslang:
  // variant A: POST /users/me/avatar (multipart/form-data)
  const form = new FormData();
  form.append("file", file);

  const res = await http.post<UserOut>("/users/me/avatar", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
}