const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "");

let activeSlowCount = 0;
const slowListeners = new Set();

function notifySlowListeners() {
  const isSlow = activeSlowCount > 0;
  slowListeners.forEach((cb) => cb(isSlow));
}

export function subscribeSlowRequests(listener) {
  slowListeners.add(listener);
  return () => slowListeners.delete(listener);
}

function extractErrorMessage(payload, status) {
  const detail = payload?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const msgs = detail
      .map((item) => (typeof item === "string" ? item : item?.msg))
      .filter(Boolean);
    if (msgs.length > 0) return msgs.join("; ");
  }
  if (detail && typeof detail === "object") {
    return detail.message || detail.status || `Request failed with status ${status}`;
  }
  return `Request failed with status ${status}`;
}

export class ApiError extends Error {
  constructor(status, message, detail = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

export async function apiRequest(path, options = {}) {
  const { headers = {}, hostToken = null, timeoutMs = 65000, ...rest } = options;
  const requestHeaders = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (hostToken) {
    requestHeaders["X-Host-Token"] = hostToken;
  }

  const controller = new AbortController();
  const timeoutTimer = setTimeout(() => controller.abort(), timeoutMs);
  let markedSlow = false;
  const slowTimer = setTimeout(() => {
    markedSlow = true;
    activeSlowCount += 1;
    notifySlowListeners();
  }, 3000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      signal: controller.signal,
    });

    if (!response.ok) {
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      const message = extractErrorMessage(payload, response.status);
      throw new ApiError(response.status, message, payload);
    }

    return response.json();
  } catch (err) {
    if (err.name === "AbortError") {
      throw new ApiError(408, "Request timed out. The server may be waking up—please try again.");
    }
    throw err;
  } finally {
    clearTimeout(timeoutTimer);
    clearTimeout(slowTimer);
    if (markedSlow) {
      activeSlowCount = Math.max(0, activeSlowCount - 1);
      notifySlowListeners();
    }
  }
}
