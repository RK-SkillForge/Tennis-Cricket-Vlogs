import { apiRequest } from "./client";

export async function fetchPlatformConfig() {
  return apiRequest("/api/v1/config", { method: "GET" });
}
