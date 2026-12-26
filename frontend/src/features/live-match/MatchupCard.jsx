export default function MatchupCard({ activeTurn, teamAName = "Team A", teamBName = "Team B" }) {
  if (!activeTurn) {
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
        Tap &ldquo;Pick Next Turn&rdquo; to pair players and draw a challenge.
      </div>
    );
  }

  const firstTeamName = activeTurn.first_to_play === "team_a" ? teamAName : teamBName;

  return (
    <section
      style={{
        backgroundColor: "var(--tcc-card)",
        border: "1px solid var(--tcc-outline)",
        borderRadius: "16px",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--tcc-live-lime)", letterSpacing: "0.05em" }}>
          ACTIVE MATCHUP
        </span>
        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: "999px",
            backgroundColor: "var(--tcc-success-bg)",
            color: "var(--tcc-success-text)",
          }}
        >
          First: {activeTurn.first_player?.name} ({firstTeamName})
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "8px", textAlign: "center" }}>
        <div style={{ padding: "10px", borderRadius: "10px", backgroundColor: "var(--tcc-card-subtle)", border: "1px solid var(--tcc-outline)" }}>
          <div style={{ fontSize: "0.72rem", color: "var(--tcc-text-muted)", fontWeight: 600 }}>{teamAName}</div>
          <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--tcc-text)" }}>{activeTurn.team_a_player?.name}</div>
        </div>
        <span style={{ fontWeight: 800, color: "var(--tcc-text-muted)", fontSize: "0.85rem" }}>VS</span>
        <div style={{ padding: "10px", borderRadius: "10px", backgroundColor: "var(--tcc-card-subtle)", border: "1px solid var(--tcc-outline)" }}>
          <div style={{ fontSize: "0.72rem", color: "var(--tcc-text-muted)", fontWeight: 600 }}>{teamBName}</div>
          <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--tcc-text)" }}>{activeTurn.team_b_player?.name}</div>
        </div>
      </div>

      <div style={{ padding: "12px", borderRadius: "12px", backgroundColor: "var(--tcc-navy)", color: "#FFFFFF" }}>
        <div style={{ fontSize: "0.72rem", color: "var(--tcc-live-lime)", fontWeight: 700 }}>
          {activeTurn.challenge?.category} CHALLENGE
        </div>
        <div style={{ fontSize: "1.05rem", fontWeight: 700, marginTop: "2px" }}>
          {activeTurn.challenge?.name}
        </div>
        {activeTurn.challenge?.example && (
          <div style={{ fontSize: "0.82rem", color: "#CBD5E1", marginTop: "4px" }}>
            {activeTurn.challenge.example}
          </div>
        )}
      </div>
    </section>
  );
}
