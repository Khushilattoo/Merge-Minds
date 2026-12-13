import axios from "axios";

// All requests go through this one object. It adds the login token automatically.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("mm_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token expired, send the user back to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    if (error.response?.status === 401 && localStorage.getItem("mm_token") && !url.startsWith("/auth/login")) {
      localStorage.removeItem("mm_token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Gets a friendly message out of an error
export function errorMessage(error) {
  return error.response?.data?.message || "Could not reach the server. Please try again.";
}

export default api;
