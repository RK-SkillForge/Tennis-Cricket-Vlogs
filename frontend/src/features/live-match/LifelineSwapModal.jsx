import { useState } from "react";
import Button from "../../components/Button";
import Modal from "../../components/Modal";

export default function LifelineSwapModal({
  isOpen,
  teamKey,
  teamName,
  oldPlayerId,
  unplayedPlayers = [],
  onClose,
  onConfirm,
}) {
  const [selectedNewId, setSelectedNewId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedNewId) return;
    setSubmitting(true);
    try {
      await onConfirm({
        team: teamKey,
        old_player_id: oldPlayerId,
        new_player_id: selectedNewId,
      });
      setSelectedNewId("");
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} title={`Swap Player — ${teamName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--tcc-text-muted)" }}>
          Spend 1 lifeline to replace the active player with an unplayed teammate:
        </p>

        {unplayedPlayers.length === 0 ? (
          <div style={{ fontSize: "0.85rem", color: "var(--tcc-error-text)" }}>
            No unplayed teammates remaining on this team.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {unplayedPlayers.map((p) => (
              <label
                key={p.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px",
                  borderRadius: "10px",
                  backgroundColor: "var(--tcc-card-subtle)",
                  border: selectedNewId === p.id ? "2px solid var(--tcc-live-lime)" : "1px solid var(--tcc-outline)",
                  color: "var(--tcc-text)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="radio"
                  name="swap_player"
                  value={p.id}
                  checked={selectedNewId === p.id}
                  onChange={() => setSelectedNewId(p.id)}
                />
                <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{p.name}</span>
              </label>
            ))}
          </div>
        )}

        <Button type="submit" disabled={!selectedNewId || submitting}>
          {submitting ? "Swapping..." : "Confirm Lifeline Swap"}
        </Button>
      </form>
    </Modal>
  );
}
