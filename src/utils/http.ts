import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

const API_URL = import.meta.env.VITE_API_URL ;

export const http = axios.create({
  baseURL: API_URL,
});

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";

export const tokenStore = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  setAccess: (access: string) => localStorage.setItem(ACCESS_KEY, access),
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

// Har requestga Bearer token qo‘yish
http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 bo‘lsa refresh qilib qayta yuborish
let isRefreshing = false;
let queue: Array<(token: string | null) => void> = [];

function resolveQueue(token: string | null) {
  queue.forEach((cb) => cb(token));
  queue = [];
}

async function refreshAccessToken() {
  const refresh = tokenStore.getRefresh();
  if (!refresh) return null;

  // refresh endpoint token talab qilmaydi (sizdagi backend shunday)
  const res = await axios.post(
    `${API_URL}/auth/refresh`,
    { refresh_token: refresh },
    { headers: { "Content-Type": "application/json" } }
  );

  const newAccess = res.data?.access_token as string | undefined;
  if (!newAccess) return null;

  tokenStore.setAccess(newAccess);
  return newAccess;
}

http.interceptors.response.use(
  (r) => r,
  async (err: AxiosError) => {
    const status = err.response?.status;
    const original = err.config as any;

    if (status !== 401 || original?._retry) return Promise.reject(err);
    original._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queue.push((token) => {
          if (!token) return reject(err);
          original.headers.Authorization = `Bearer ${token}`;
          resolve(http(original));
        });
      });
    }

    isRefreshing = true;
    try {
      const token = await refreshAccessToken();
      resolveQueue(token);
      if (!token) {
        tokenStore.clear();
        return Promise.reject(err);
      }
      original.headers.Authorization = `Bearer ${token}`;
      return http(original);
    } finally {
      isRefreshing = false;
    }
  }
);