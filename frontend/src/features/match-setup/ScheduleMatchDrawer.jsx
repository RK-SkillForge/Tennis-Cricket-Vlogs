import { useState } from "react";

export default function ScheduleMatchDrawer({ scheduledAt, onChange, forceOpen = false }) {
  const [open, setOpen] = useState(Boolean(scheduledAt) || forceOpen);

  return (
    <section
      style={{
        backgroundColor: "var(--tcc-card)",
        border: "1px solid var(--tcc-outline)",
        borderRadius: "12px",
        overflow: "hidden",
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        style={{
          width: "100%",
          minHeight: "48px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "none",
          border: "none",
          padding: "12px 16px",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--tcc-text)" }}>
            Schedule Match Date &amp; Time
          </div>
          <div style={{ fontSize: "0.8rem", color: "var(--tcc-text-muted)" }}>
            {scheduledAt ? `Scheduled: ${scheduledAt}` : "Optional • Playing right now"}
          </div>
        </div>
        <span style={{ fontSize: "0.9rem", color: "var(--tcc-text-muted)" }}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div
          className="tcc-schedule-grid"
          style={{
            padding: "14px 16px",
            borderTop: "1px solid var(--tcc-outline)",
            backgroundColor: "var(--tcc-card-subtle)",
          }}
        >
          <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600, color: "var(--tcc-text)" }}>
            Match Date &amp; Time
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => onChange(e.target.value)}
              style={{
                minHeight: "48px",
                width: "100%",
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid var(--tcc-outline-strong)",
                fontSize: "0.9rem",
                backgroundColor: "var(--tcc-input-bg)",
                color: "var(--tcc-text)",
              }}
            />
          </label>
          {scheduledAt && (
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <button
                type="button"
                onClick={() => onChange("")}
                style={{
                  minHeight: "48px",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  border: "1px solid var(--tcc-outline-strong)",
                  backgroundColor: "var(--tcc-card)",
                  color: "var(--tcc-text)",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Clear Schedule
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
