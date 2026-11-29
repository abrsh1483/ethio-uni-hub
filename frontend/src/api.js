const API_BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export async function apiFetch(endpoint, options = {}) {
  const token =
    localStorage.getItem("inu_token") ||
    localStorage.getItem("ethio_uni_token") ||
    localStorage.getItem("token") ||
    "";
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const res = await fetch(`${API_BASE}${normalizedEndpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export { API_BASE };
