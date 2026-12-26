import { apiRequest } from "./client";

export async function createMatch(payload) {
  return apiRequest("/api/v1/matches", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMatch(matchId) {
  return apiRequest(`/api/v1/matches/${matchId}`, { method: "GET" });
}

export async function addPlayer(matchId, teamKey, payload, hostToken) {
  return apiRequest(`/api/v1/matches/${matchId}/teams/${teamKey}/players`, {
    method: "POST",
    body: JSON.stringify(payload),
    hostToken,
  });
}

export async function runToss(matchId, hostToken) {
  return apiRequest(`/api/v1/matches/${matchId}/toss`, {
    method: "POST",
    hostToken,
  });
}

export async function selectRandomTurn(matchId, hostToken) {
  return apiRequest(`/api/v1/matches/${matchId}/turns/random`, {
    method: "POST",
    hostToken,
  });
}

export async function swapPlayer(matchId, payload, hostToken) {
  return apiRequest(`/api/v1/matches/${matchId}/lifelines/swap`, {
    method: "POST",
    body: JSON.stringify(payload),
    hostToken,
  });
}

export async function useImpactPlayer(matchId, payload, hostToken) {
  return apiRequest(`/api/v1/matches/${matchId}/impact-player`, {
    method: "POST",
    body: JSON.stringify(payload),
    hostToken,
  });
}

export async function fetchMatchEvents(matchId, sinceVersion = 0) {
  return apiRequest(`/api/v1/matches/${matchId}/events?since_version=${sinceVersion}`, {
    method: "GET",
    timeoutMs: 15000,
  });
}
