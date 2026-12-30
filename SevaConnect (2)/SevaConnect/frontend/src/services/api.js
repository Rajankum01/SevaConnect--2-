import axios from "axios";

// Requests go through Vite's dev proxy (see vite.config.js) to the
// Express backend, so this can stay a relative path in both dev and prod
// (as long as the frontend is served behind the same domain/proxy).
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the JWT (once auth is wired up) to every request automatically.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sevaconnect_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
