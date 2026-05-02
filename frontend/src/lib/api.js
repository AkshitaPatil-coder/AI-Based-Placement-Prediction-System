import { API_BASE_URL } from "../env.js";
import { loadAuth, saveAuth, clearAuth } from "./storage.js";

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const session = loadAuth();
  if (auth && session?.token) headers.Authorization = `Bearer ${session.token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const msg =
      data?.message ||
      data?.error ||
      (typeof data === "string" ? data : null) ||
      `Request failed: ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export async function register(payload) {
  const data = await request("/auth/register", {
    method: "POST",
    body: payload,
    auth: false
  });
  saveAuth(data);
  return data;
}

export async function login(payload) {
  const data = await request("/auth/login", {
    method: "POST",
    body: payload,
    auth: false
  });
  saveAuth(data);
  return data;
}

export function logout() {
  clearAuth();
}

export async function predict(payload) {
  return await request("/predict", { method: "POST", body: payload, auth: true });
}

