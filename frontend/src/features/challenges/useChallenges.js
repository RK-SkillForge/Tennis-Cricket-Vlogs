import { useEffect, useMemo, useState } from "react";
import { createCustomChallenge, fetchChallenges } from "../../api/challengesApi";
import {
  getHostToken,
  loadDraftCustomChallenges,
  saveDraftCustomChallenges,
} from "../../utils/storage";

export function useChallenges(matchId = null) {
  const [remoteChallenges, setRemoteChallenges] = useState([]);
  const [draftCustoms, setDraftCustoms] = useState(() => (matchId ? [] : loadDraftCustomChallenges()));
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    fetchChallenges({
      matchId,
      category: category || undefined,
      difficulty: difficulty || undefined,
    })
      .then((data) => {
        if (!active) return;
        const remoteList = data.challenges || [];
        setRemoteChallenges(remoteList);
        setSelectedIds((prev) => {
          if (prev.length > 0) return prev;
          const defaultIds = remoteList
            .filter((c) => c.is_default || c.type === "CUSTOM")
            .map((c) => c.id);
          const draftIds = matchId ? [] : draftCustoms.map((c) => c.id);
          return [...defaultIds, ...draftIds];
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load challenges.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [matchId, category, difficulty]);

  const challenges = useMemo(() => {
    if (matchId) return remoteChallenges;
    const filteredDrafts = draftCustoms.filter((item) => {
      if (category && item.category !== category) return false;
      if (difficulty && item.difficulty !== difficulty) return false;
      return true;
    });
    return [...remoteChallenges, ...filteredDrafts];
  }, [matchId, remoteChallenges, draftCustoms, category, difficulty]);

  const toggleChallenge = (challengeId) => {
    setSelectedIds((prev) =>
      prev.includes(challengeId)
        ? prev.filter((id) => id !== challengeId)
        : [...prev, challengeId]
    );
  };

  const addCustomChallenge = async (payload) => {
    if (matchId) {
      const hostToken = getHostToken(matchId);
      const created = await createCustomChallenge(
        { ...payload, match_id: matchId },
        hostToken
      );
      setRemoteChallenges((prev) => [...prev, created]);
      setSelectedIds((prev) => [...prev, created.id]);
      return created;
    }

    const draftItem = {
      id: `draft_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      category: payload.category,
      name: payload.name,
      example: payload.example,
      difficulty: payload.difficulty,
      is_default: false,
      type: "CUSTOM",
      match_id: null,
    };
    const nextDrafts = [...draftCustoms, draftItem];
    setDraftCustoms(nextDrafts);
    saveDraftCustomChallenges(nextDrafts);
    setSelectedIds((prev) => [...prev, draftItem.id]);
    return draftItem;
  };

  return {
    challenges,
    draftCustoms,
    category,
    setCategory,
    difficulty,
    setDifficulty,
    selectedIds,
    toggleChallenge,
    addCustomChallenge,
    loading,
    error,
  };
}
