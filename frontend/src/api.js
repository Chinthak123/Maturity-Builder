import i18n from "./i18n";
import { getUser } from "./auth";

// In dev, Vite proxies /api to the backend (see vite.config.js).
// In production, set VITE_API_URL to your deployed backend URL.
const API = import.meta.env.VITE_API_URL || "";

async function handleResponse(res) {
  if (res.status === 429) throw new Error("rate_limited");
  if (!res.ok) {
    let detail = "request_failed";
    try {
      const errData = await res.json();
      if (errData?.detail) detail = errData.detail;
    } catch {
      // Ignore parse error
    }
    throw new Error(detail);
  }
  return res.json();
}

// Every request sends the current language so the AI replies in the same one.
export async function post(path, body) {
  const res = await fetch(`${API}/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, language: i18n.language }),
  });
  return handleResponse(res);
}

export async function get(path, params = {}) {
  const qs = new URLSearchParams({ ...params, lang: i18n.language }).toString();
  const res = await fetch(`${API}/api${path}?${qs}`);
  return handleResponse(res);
}

// Anonymous id for streaks (or tied to signed-in email account).
export function deviceId() {
  const user = getUser();
  if (user?.id) return `user_${user.id}`;

  let id = localStorage.getItem("device_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("device_id", id);
  }
  return id;
}
