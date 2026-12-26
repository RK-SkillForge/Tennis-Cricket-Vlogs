import { useEffect, useState } from "react";
import { loadMatchDraft, saveMatchDraft } from "../../utils/storage";

const INITIAL_DRAFT = {
  teamA: {
    name: "Street Kings",
    icon_id: "icon_fire",
    players: [],
  },
  teamB: {
    name: "Gully Warriors",
    icon_id: "icon_thunder",
    players: [],
  },
  scheduledAt: "",
};

export function calculateLifelines(playerCount) {
  if (playerCount >= 6) return 3;
  if (playerCount >= 4) return 2;
  if (playerCount === 3) return 1;
  return 0;
}

export function useMatchDraft() {
  const [draft, setDraft] = useState(() => loadMatchDraft(INITIAL_DRAFT));

  useEffect(() => {
    saveMatchDraft(draft);
  }, [draft]);

  const updateTeam = (teamField, updater) => {
    setDraft((prev) => ({
      ...prev,
      [teamField]: typeof updater === "function" ? updater(prev[teamField]) : updater,
    }));
  };

  const setScheduledAt = (scheduledAt) => {
    setDraft((prev) => ({ ...prev, scheduledAt }));
  };

  const resetDraft = () => {
    setDraft(INITIAL_DRAFT);
  };

  return {
    draft,
    updateTeam,
    setScheduledAt,
    resetDraft,
  };
}
