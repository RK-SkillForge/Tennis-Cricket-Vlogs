import EventTimeline from "../features/event-log/EventTimeline";
import { usePollEvents } from "../features/event-log/usePollEvents";

export default function EventLogPage({ matchId }) {
  const { events, version, error } = usePollEvents(matchId);

  if (!matchId) {
    return (
      <div style={{ maxWidth: "680px", width: "100%", margin: "0 auto", padding: "20px", borderRadius: "14px", backgroundColor: "var(--tcc-card)", border: "1px solid var(--tcc-outline)", color: "var(--tcc-text-muted)" }}>
        Create a match first to view live chronological events.
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "680px", width: "100%", margin: "0 auto", display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.2rem", color: "var(--tcc-text)" }}>Live Event Log</h1>
          <div style={{ fontSize: "0.8rem", color: "var(--tcc-text-muted)" }}>
            Auto-syncing every 4s • Version {version}
          </div>
        </div>
      </div>

      {error && (
        <div style={{ padding: "10px 12px", borderRadius: "10px", backgroundColor: "var(--tcc-error-bg)", color: "var(--tcc-error-text)", fontSize: "0.85rem" }}>
          {error}
        </div>
      )}

      <EventTimeline events={events} />
    </div>
  );
}
