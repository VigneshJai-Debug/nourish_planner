import axios from "axios";

// Create Axios instance pointing to the proxy (relative path /api)
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor to attach JWT token to headers if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor — normalise every API error into a plain Error
 * with a human-readable `message` extracted from the server JSON body.
 * This means callers can always rely on `err.message` regardless of
 * whether the error came from a 4xx, 5xx, or a network failure.
 */
api.interceptors.response.use(
  // Pass through successful responses untouched
  (response) => response,

  // Normalise errors
  (error) => {
    if (axios.isAxiosError(error)) {
      // Server replied with a 4xx / 5xx — extract the message from the body
      const serverMessage: string | undefined =
        error.response?.data?.error ||
        error.response?.data?.message;

      if (serverMessage) {
        // Replace the cryptic AxiosError with a plain, readable Error
        return Promise.reject(new Error(serverMessage));
      }

      // No body message — use the HTTP status text
      if (error.response?.status) {
        return Promise.reject(
          new Error(`Request failed with status ${error.response.status}`)
        );
      }

      // Network error (no response at all — server offline, CORS blocked, etc.)
      return Promise.reject(
        new Error("Cannot reach the server. Please check your connection.")
      );
    }

    // Re-throw anything that isn't an Axios error unchanged
    return Promise.reject(error);
  }
);

export default api;
