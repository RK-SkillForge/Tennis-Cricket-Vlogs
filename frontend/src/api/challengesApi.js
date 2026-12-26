import { apiRequest } from "./client";

export async function fetchChallenges(filters = {}) {
  const params = new URLSearchParams();
  if (filters.matchId) params.set("match_id", filters.matchId);
  if (filters.category) params.set("category", filters.category);
  if (filters.difficulty) params.set("difficulty", filters.difficulty);

  const query = params.toString();
  const path = query ? `/api/v1/challenges?${query}` : "/api/v1/challenges";
  return apiRequest(path, { method: "GET" });
}

export async function createCustomChallenge(payload, hostToken = null) {
  return apiRequest("/api/v1/challenges", {
    method: "POST",
    body: JSON.stringify(payload),
    hostToken,
  });
}
