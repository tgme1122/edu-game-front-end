const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function toAbsoluteUrl(path?: string | null) {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/")) return `${API}${path}`;
  return `${API}/${path}`;
}