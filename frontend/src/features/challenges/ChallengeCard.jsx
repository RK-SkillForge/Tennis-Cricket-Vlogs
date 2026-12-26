const DIFFICULTY_STYLES = {
  EASY: { bg: "var(--tcc-success-bg)", color: "var(--tcc-success-text)" },
  MEDIUM: { bg: "var(--tcc-warning-bg)", color: "var(--tcc-warning-text)" },
  HARD: { bg: "var(--tcc-error-bg)", color: "var(--tcc-error-text)" },
};

export default function ChallengeCard({ challenge, selected, onToggle }) {
  const badge = DIFFICULTY_STYLES[challenge.difficulty] || DIFFICULTY_STYLES.MEDIUM;

  return (
    <button
      type="button"
      onClick={() => onToggle(challenge.id)}
      aria-pressed={selected}
      style={{
        width: "100%",
        textAlign: "left",
        padding: "12px 14px",
        borderRadius: "12px",
        border: selected ? "2px solid var(--tcc-live-lime)" : "1px solid var(--tcc-outline)",
        backgroundColor: selected ? "var(--tcc-card-subtle)" : "var(--tcc-card)",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--tcc-text-muted)" }}>
          {challenge.category} {challenge.type === "CUSTOM" ? "• Custom" : ""}
        </span>
        <span
          style={{
            fontSize: "0.72rem",
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: "999px",
            backgroundColor: badge.bg,
            color: badge.color,
          }}
        >
          {challenge.difficulty}
        </span>
      </div>
      <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--tcc-text)" }}>
        {challenge.name}
      </div>
      <div style={{ fontSize: "0.84rem", color: "var(--tcc-text-muted)" }}>{challenge.example}</div>
    </button>
  );
}
