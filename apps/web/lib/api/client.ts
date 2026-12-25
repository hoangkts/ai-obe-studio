import axios from "axios";
import { useAuthStore } from "@/lib/stores/authStore";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// Inject dev role headers mỗi request
apiClient.interceptors.request.use((config) => {
  const { role, userId, scopeType, scopeId } = useAuthStore.getState();
  if (role)      config.headers["x-aiobe-role"]       = role;
  if (userId)    config.headers["x-aiobe-user-id"]    = userId;
  if (scopeType) config.headers["x-aiobe-scope-type"] = scopeType;
  if (scopeId)   config.headers["x-aiobe-scope-id"]   = scopeId;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    if (status === 401) console.warn("[API] Unauthorized");
    if (status === 403) console.warn("[API] Forbidden");
    return Promise.reject(err);
  }
);
