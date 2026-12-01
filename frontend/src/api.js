const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

export function getAuthToken() {
  try {
    return (
      window.localStorage.getItem("ethio_uni_token") ||
      window.localStorage.getItem("inu_token") ||
      window.localStorage.getItem("token") ||
      ""
    );
  } catch {
    return "";
  }
}

export async function apiFetch(endpoint, options = {}) {
  const cleanEndpoint = String(endpoint || "").trim();
  const withLeadingSlash = cleanEndpoint.startsWith("/")
    ? cleanEndpoint
    : `/${cleanEndpoint}`;

  const normalizedEndpoint =
    API_BASE.endsWith("/api") && withLeadingSlash.startsWith("/api/")
      ? withLeadingSlash.slice(4)
      : withLeadingSlash;

  const token = getAuthToken();
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${normalizedEndpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      data?.error || data?.message || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export { API_BASE };
export default apiFetch;