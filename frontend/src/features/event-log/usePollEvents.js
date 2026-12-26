import { useEffect, useRef, useState } from "react";
import { fetchMatchEvents } from "../../api/matchesApi";

export function usePollEvents(matchId, intervalMs = 4000) {
  const [events, setEvents] = useState([]);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const versionRef = useRef(0);

  useEffect(() => {
    versionRef.current = version;
  }, [version]);

  useEffect(() => {
    if (!matchId) return undefined;
    let active = true;

    const poll = async () => {
      if (document.hidden) return;
      try {
        const data = await fetchMatchEvents(matchId, versionRef.current);
        if (!active) return;
        if (data.changed) {
          setEvents(data.events || []);
          setVersion(data.version);
        }
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err.message || "Failed to poll live events.");
      }
    };

    poll();
    const timer = setInterval(poll, intervalMs);
    const onVisibility = () => {
      if (!document.hidden) poll();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [matchId, intervalMs]);

  return { events, version, error };
}
