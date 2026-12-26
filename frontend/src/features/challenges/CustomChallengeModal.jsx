import { useState } from "react";
import Button from "../../components/Button";
import Modal from "../../components/Modal";

const CATEGORIES = ["Batting", "Bowling", "Power", "Fielding", "Fun", "Team"];
const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"];

export default function CustomChallengeModal({ isOpen, onClose, onCreate }) {
  const [name, setName] = useState("");
  const [example, setExample] = useState("");
  const [category, setCategory] = useState("Fun");
  const [difficulty, setDifficulty] = useState("MEDIUM");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2 || example.trim().length < 2) {
      setError("Please enter both a challenge name and rule.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await onCreate({ name: name.trim(), example: example.trim(), category, difficulty });
      setName("");
      setExample("");
      onClose();
    } catch (err) {
      setError(err.message || "Could not create custom challenge.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid var(--tcc-outline-strong)",
    backgroundColor: "var(--tcc-input-bg)",
    color: "var(--tcc-text)",
    fontSize: "0.95rem",
    boxSizing: "border-box",
  };

  return (
    <Modal isOpen={isOpen} title="Add Custom Challenge" onClose={onClose}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
          Challenge Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Bat Left-Handed"
            maxLength={80}
            style={inputStyle}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
          Rule / Example
          <input
            type="text"
            value={example}
            onChange={(e) => setExample(e.target.value)}
            placeholder="e.g., Play all 6 balls opposite-handed"
            maxLength={200}
            style={inputStyle}
          />
        </label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.85rem", fontWeight: 600 }}>
            Difficulty
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} style={inputStyle}>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </label>
        </div>
        {error && <div style={{ color: "var(--tcc-error-text)", fontSize: "0.85rem" }}>{error}</div>}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save Custom Challenge"}
        </Button>
      </form>
    </Modal>
  );
}
