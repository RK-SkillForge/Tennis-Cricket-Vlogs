const CATEGORIES = ["", "Batting", "Bowling", "Power", "Fielding", "Fun", "Team"];
const DIFFICULTIES = ["", "EASY", "MEDIUM", "HARD"];

export default function ChallengeFilterBar({
  category,
  onCategoryChange,
  difficulty,
  onDifficultyChange,
}) {
  const chipStyle = (active) => ({
    minHeight: "36px",
    padding: "6px 12px",
    borderRadius: "999px",
    border: active ? "1px solid var(--tcc-live-lime)" : "1px solid var(--tcc-outline-strong)",
    backgroundColor: active ? "var(--tcc-navy-hover)" : "var(--tcc-card)",
    color: active ? "#FFFFFF" : "var(--tcc-text)",
    fontSize: "0.82rem",
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "4px" }}>
        {CATEGORIES.map((item) => (
          <button
            key={item || "all-cat"}
            type="button"
            onClick={() => onCategoryChange(item)}
            style={chipStyle(category === item)}
          >
            {item || "All Categories"}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {DIFFICULTIES.map((level) => (
          <button
            key={level || "all-diff"}
            type="button"
            onClick={() => onDifficultyChange(level)}
            style={chipStyle(difficulty === level)}
          >
            {level || "All Levels"}
          </button>
        ))}
      </div>
    </div>
  );
}
