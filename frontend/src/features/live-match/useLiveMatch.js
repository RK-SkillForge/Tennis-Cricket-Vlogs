import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchMatchEvents,
  getMatch,
  runToss,
  selectRandomTurn,
  swapPlayer,
  useImpactPlayer,
} from "../../api/matchesApi";
import { getHostToken } from "../../utils/storage";

export function useLiveMatch(matchId, pollIntervalMs = 4000) {
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(Boolean(matchId));
  const [actionLoading, setActionLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const versionRef = useRef(0);

  const hostToken = matchId ? getHostToken(matchId) : null;
  const isHost = Boolean(hostToken);

  const refreshMatch = useCallback(async () => {
    if (!matchId) return;
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const data = await getMatch(matchId);
      setMatch(data);
      versionRef.current = Number(data?.version || 0);
    } catch (err) {
      if (err?.status === 404) {
        setNotFound(true);
      }
      setError(err.message || "Could not load match.");
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    refreshMatch();
  }, [refreshMatch]);

  useEffect(() => {
    if (!matchId || notFound) return undefined;
    let active = true;

    const poll = async () => {
      if (document.hidden || versionRef.current === 0) return;
      try {
        const data = await fetchMatchEvents(matchId, versionRef.current);
        if (!active) return;
        if (data.changed) {
          await refreshMatch();
        }
      } catch {
        // Keep current state on transient polling errors
      }
    };

    const timer = setInterval(poll, pollIntervalMs);
    const onVisibility = () => {
      if (!document.hidden) poll();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [matchId, notFound, pollIntervalMs, refreshMatch]);

  const triggerToss = async () => {
    if (!matchId || !hostToken) return;
    setActionLoading(true);
    setError("");
    try {
      const res = await runToss(matchId, hostToken);
      versionRef.current = res.version;
      setMatch((prev) =>
        prev ? { ...prev, toss_winner: res.toss_winner, status: "LIVE", version: res.version } : prev
      );
    } catch (err) {
      setError(err.message || "Coin toss failed.");
    } finally {
      setActionLoading(false);
    }
  };

  const triggerNextTurn = async () => {
    if (!matchId || !hostToken) return;
    setActionLoading(true);
    setError("");
    try {
      const res = await selectRandomTurn(matchId, hostToken);
      setMatch((prev) =>
        prev ? { ...prev, active_turn: res.active_turn, status: "LIVE", version: res.version } : prev
      );
      await refreshMatch();
    } catch (err) {
      setError(err.message || "Could not pick next turn.");
    } finally {
      setActionLoading(false);
    }
  };

  const triggerSwap = async (payload) => {
    if (!matchId || !hostToken) return;
    setActionLoading(true);
    setError("");
    try {
      await swapPlayer(matchId, payload, hostToken);
      await refreshMatch();
    } catch (err) {
      setError(err.message || "Swap failed.");
      await refreshMatch();
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const triggerImpactPlayer = async (payload) => {
    if (!matchId || !hostToken) return;
    setActionLoading(true);
    setError("");
    try {
      await useImpactPlayer(matchId, payload, hostToken);
      await refreshMatch();
    } catch (err) {
      setError(err.message || "Impact player substitution failed.");
      await refreshMatch();
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  return {
    match,
    activeTurn: match?.active_turn || null,
    isHost,
    hostToken,
    loading,
    actionLoading,
    notFound,
    error,
    refreshMatch,
    triggerToss,
    triggerNextTurn,
    triggerSwap,
    triggerImpactPlayer,
  };
}
