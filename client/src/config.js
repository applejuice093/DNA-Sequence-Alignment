// API base URL, including the /api prefix. Set VITE_API_URL in client/.env and
// restart Vite after changing it (Vite inlines it at dev-server start / build).
export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
