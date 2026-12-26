export default function TossBanner({ tossWinner, teamAName = "Team A", teamBName = "Team B" }) {
  if (!tossWinner) return null;

  const winnerName = tossWinner === "team_a" ? teamAName : teamBName;

  return (
    <div
      style={{
        padding: "12px 14px",
        borderRadius: "12px",
        backgroundColor: "var(--tcc-warning-bg)",
        border: "1px solid rgba(234, 88, 12, 0.35)",
        color: "var(--tcc-warning-text)",
        fontWeight: 700,
        fontSize: "0.9rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <span>Coin Toss Winner: {winnerName}</span>
      <span style={{ fontSize: "0.75rem", textTransform: "uppercase" }}>Plays First</span>
    </div>
  );
}
