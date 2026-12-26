import { formatEventLabel, formatEventTime } from "../../utils/formatters";

export default function EventTimeline({ events = [] }) {
  if (events.length === 0) {
    return (
      <div
        style={{
          padding: "20px",
          borderRadius: "14px",
          border: "1px dashed var(--tcc-outline-strong)",
          backgroundColor: "var(--tcc-card)",
          textAlign: "center",
          color: "var(--tcc-text-muted)",
          fontSize: "0.9rem",
        }}
      >
        No match events recorded yet.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {[...events].reverse().map((ev, idx) => (
        <div
          key={`${ev.timestamp}-${idx}`}
          style={{
            padding: "12px 14px",
            borderRadius: "12px",
            backgroundColor: "var(--tcc-card)",
            border: "1px solid var(--tcc-outline)",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--tcc-text)" }}>
              {formatEventLabel(ev.event)}
            </span>
            <span className="tcc-mono" style={{ fontSize: "0.75rem", color: "var(--tcc-text-muted)" }}>
              {formatEventTime(ev.timestamp)}
            </span>
          </div>
          <div style={{ fontSize: "0.82rem", color: "var(--tcc-text-muted)" }}>
            Team: <strong style={{ color: "var(--tcc-text)" }}>{ev.team === "team_a" ? "Team A" : "Team B"}</strong>
            {ev.swapped_out && ev.swapped_in ? ` • ${ev.swapped_out} → ${ev.swapped_in}` : ""}
            {ev.challenge_id ? ` • Challenge: ${ev.challenge_id}` : ""}
            {typeof ev.lifelines_left === "number" ? ` • Lifelines left: ${ev.lifelines_left}` : ""}
          </div>
        </div>
      ))}
    </div>
  );
}
