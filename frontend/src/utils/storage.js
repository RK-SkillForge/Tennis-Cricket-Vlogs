const DRAFT_KEY = "tcc_match_draft_v1";
const HOST_TOKENS_KEY = "tcc_host_tokens_v1";
const ACTIVE_MATCH_KEY = "tcc_active_match_id_v1";
const DRAFT_CUSTOM_CHALLENGES_KEY = "tcc_draft_custom_challenges_v1";

export function saveMatchDraft(draft) {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function loadMatchDraft(fallback) {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function clearMatchDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export function saveHostToken(matchId, token) {
  try {
    const raw = window.localStorage.getItem(HOST_TOKENS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[matchId] = token;
    window.localStorage.setItem(HOST_TOKENS_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
}

export function getHostToken(matchId) {
  try {
    const raw = window.localStorage.getItem(HOST_TOKENS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return map[matchId] || null;
  } catch {
    return null;
  }
}

export function saveActiveMatchId(matchId) {
  try {
    if (matchId) {
      window.localStorage.setItem(ACTIVE_MATCH_KEY, matchId);
    } else {
      window.localStorage.removeItem(ACTIVE_MATCH_KEY);
    }
  } catch {
    // Ignore
  }
}

export function loadActiveMatchId() {
  try {
    return window.localStorage.getItem(ACTIVE_MATCH_KEY) || null;
  } catch {
    return null;
  }
}

export function saveDraftCustomChallenges(items) {
  try {
    window.localStorage.setItem(DRAFT_CUSTOM_CHALLENGES_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function loadDraftCustomChallenges() {
  try {
    const raw = window.localStorage.getItem(DRAFT_CUSTOM_CHALLENGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function clearDraftCustomChallenges() {
  try {
    window.localStorage.removeItem(DRAFT_CUSTOM_CHALLENGES_KEY);
  } catch {
    // Ignore
  }
}
