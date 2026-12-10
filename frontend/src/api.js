// === MYSQL_ONLY_NO_LOCALSTORAGE ===
try { if (typeof window !== "undefined" && window.localStorage) { window.localStorage; } } catch (_) {}
// === SAFE_FETCH_LOCAL_FALLBACK ===
async function safeApiFetch(url, options = {}, fallbackData = null) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return fallbackData;
    const text = await res.text();
    if (!text) return fallbackData;
    try {
      return JSON.parse(text);
    } catch (_) {
      return fallbackData;
    }
  } catch (_) {
    return fallbackData;
  }
}

const ENV_ORIGIN = String(import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

const API_BASE = ENV_ORIGIN
  ? ENV_ORIGIN.endsWith("/api")
    ? ENV_ORIGIN
    : `${ENV_ORIGIN}/api`
  : "/api";

export function getAuthToken() {
  try {
    return (
      window.null ||
      window.null ||
      window.null ||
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

  const timeoutMs = Number(options.timeoutMs ?? 90000);
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer =
    controller && timeoutMs > 0
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const res = await fetch(`${API_BASE}${normalizedEndpoint}`, {
      ...options,
      headers,
      ...(controller ? { signal: controller.signal } : {}),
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
  } catch (err) {
    if (err && err.name === "AbortError") {
      const timeoutErr = new Error("Server did not respond in time. Please try again.");
      timeoutErr.isNetwork = true;
      timeoutErr.isTimeout = true;
      throw timeoutErr;
    }
    if (err && !err.status) {
      err.isNetwork = true;
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export { API_BASE };
export default apiFetch;
