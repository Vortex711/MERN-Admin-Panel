// src/utils/api.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const headers: Record<string,string> = {
    ...(options.headers instanceof Headers ? Object.fromEntries((options.headers as Headers).entries()) : (options.headers as Record<string,string> || {})),
  };

  // Only add JSON content type if body is JSON
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  let body: any = null;
  try { body = text ? JSON.parse(text) : null; } catch(e) { body = text; }

  if (!res.ok) {
    // Handle session expiration
    if (res.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/"; // redirect to login
      throw new Error("Session expired. Redirecting to login...");
    }

    const msg = body?.msg || body?.message || (typeof body === "string" ? body : null) || `HTTP ${res.status}`;
    const err: any = new Error(msg);
    err.status = res.status;
    err.body = body;
    throw err;
  }

  return body;
}
