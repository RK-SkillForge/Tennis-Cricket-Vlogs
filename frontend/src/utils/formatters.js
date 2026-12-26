export function formatEventTime(isoString) {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return isoString;
  }
}

const EVENT_LABELS = {
  TOSS_COMPLETED: "Coin Toss Completed",
  TURN_SELECTED: "Turn Selected",
  LIFELINE_SWAP: "Lifeline Swap",
  IMPACT_PLAYER_USED: "Impact Player Used",
  TURN_COMPLETED: "Turn Completed",
};

export function formatEventLabel(eventType) {
  return EVENT_LABELS[eventType] || eventType;
}
