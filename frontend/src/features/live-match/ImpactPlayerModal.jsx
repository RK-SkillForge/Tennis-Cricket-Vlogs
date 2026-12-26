import { useState } from "react";
import Button from "../../components/Button";
import Modal from "../../components/Modal";

export default function ImpactPlayerModal({
  isOpen,
  teamKey,
  teamName,
  players = [],
  unplayedIds = [],
  defaultImpactId = "",
  onClose,
  onConfirm,
}) {
  const [impactId, setImpactId] = useState(defaultImpactId);
  const [replacedId, setReplacedId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const replaceablePlayers = players.filter((p) => unplayedIds.includes(p.id));
  const eligibleImpactPlayers = players.filter(
    (p) => !p.has_played && p.id !== replacedId
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!impactId || !replacedId || impactId === replacedId) return;
    setSubmitting(true);
    try {
      await onConfirm({
        team: teamKey,
        impact_player_id: impactId,
        replaced_player_id: replacedId,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const selectStyle = {
    width: "100%",
    minHeight: "42px",
    padding: "8px 10px",
    borderRadius: "10px",
    border: "1px solid var(--tcc-outline-strong)",
    backgroundColor: "var(--tcc-input-bg)",
    color: "var(--tcc-text)",
  };

  return (
    <Modal isOpen={isOpen} title={`Use Impact Player — ${teamName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--tcc-text-muted)" }}>
          Each team gets strictly 1 Impact Player substitution per match.
        </p>

        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600, color: "var(--tcc-text)" }}>
          Impact Player (Bringing In)
          <select value={impactId} onChange={(e) => setImpactId(e.target.value)} style={selectStyle}>
            <option value="">Select Impact Player</option>
            {eligibleImpactPlayers.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600, color: "var(--tcc-text)" }}>
          Replacing Unplayed Player
          <select
            value={replacedId}
            onChange={(e) => {
              const nextReplaced = e.target.value;
              setReplacedId(nextReplaced);
              if (nextReplaced === impactId) setImpactId("");
            }}
            style={selectStyle}
          >
            <option value="">Select Player to Replace</option>
            {replaceablePlayers.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </label>

        <Button type="submit" disabled={!impactId || !replacedId || impactId === replacedId || submitting}>
          {submitting ? "Applying..." : "Confirm Impact Player"}
        </Button>
      </form>
    </Modal>
  );
}
