import { useState } from "react";
import Button from "../../components/Button";

const MAX_PLAYERS = 15;

export default function PlayerRosterList({ players = [], placeholder, onChange }) {
  const [playerName, setPlayerName] = useState("");

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = playerName.trim();
    if (!trimmed || players.length >= MAX_PLAYERS) return;
    onChange([...players, { name: trimmed, is_impact: false }]);
    setPlayerName("");
  };

  const handleToggleImpact = (index) => {
    onChange(
      players.map((p, idx) => ({
        ...p,
        is_impact: idx === index ? !p.is_impact : false,
      }))
    );
  };

  const handleRemove = (index) => {
    onChange(players.filter((_, idx) => idx !== index));
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
        <span style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--tcc-text)" }}>
          Player Roster (1–{MAX_PLAYERS})
        </span>
        <span className="tcc-mono" style={{ fontSize: "0.78rem", color: "var(--tcc-text-muted)" }}>
          {players.length} / {MAX_PLAYERS}
        </span>
      </div>

      <form onSubmit={handleAdd} style={{ display: "flex", alignItems: "stretch", gap: "8px" }}>
        <input
          type="text"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder={placeholder}
          maxLength={24}
          disabled={players.length >= MAX_PLAYERS}
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: "48px",
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid var(--tcc-outline-strong)",
            fontSize: "0.9rem",
            color: "var(--tcc-text)",
            backgroundColor: "var(--tcc-input-bg)",
          }}
        />
        <Button
          type="submit"
          variant="secondary"
          disabled={players.length >= MAX_PLAYERS || !playerName.trim()}
          style={{ flexShrink: 0, padding: "8px 16px" }}
        >
          + Add
        </Button>
      </form>

      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "6px" }}>
        {players.map((player, index) => (
          <li
            key={`${player.name}-${index}`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              padding: "8px 12px",
              borderRadius: "8px",
              border: "1px solid var(--tcc-outline)",
              backgroundColor: "var(--tcc-card-subtle)",
              minHeight: "48px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
              <span className="tcc-mono" style={{ fontSize: "0.8rem", color: "var(--tcc-text-muted)", flexShrink: 0 }}>
                {index + 1}.
              </span>
              <span
                style={{
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  color: "var(--tcc-text)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {player.name}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => handleToggleImpact(index)}
                style={{
                  minHeight: "32px",
                  padding: "4px 10px",
                  borderRadius: "9999px",
                  border: player.is_impact ? "1px solid var(--tcc-secondary)" : "1px solid var(--tcc-outline-strong)",
                  backgroundColor: player.is_impact ? "var(--tcc-secondary-container)" : "var(--tcc-card)",
                  color: player.is_impact ? "var(--tcc-on-secondary-container)" : "var(--tcc-text-muted)",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Impact
              </button>
              <button
                type="button"
                aria-label={`Remove ${player.name}`}
                onClick={() => handleRemove(index)}
                style={{
                  minWidth: "32px",
                  minHeight: "32px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "transparent",
                  color: "var(--tcc-text-muted)",
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                ✕
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
