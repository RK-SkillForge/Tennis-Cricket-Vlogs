import { useState } from "react";
import Button from "../components/Button";
import ChallengeCard from "../features/challenges/ChallengeCard";
import ChallengeFilterBar from "../features/challenges/ChallengeFilterBar";
import CustomChallengeModal from "../features/challenges/CustomChallengeModal";
import { useChallenges } from "../features/challenges/useChallenges";

export default function ChallengesPage({ matchId = null, onProceed }) {
  const {
    challenges,
    draftCustoms,
    category,
    setCategory,
    difficulty,
    setDifficulty,
    selectedIds,
    toggleChallenge,
    addCustomChallenge,
    loading,
    error,
  } = useChallenges(matchId);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div style={{ maxWidth: "680px", width: "100%", margin: "0 auto", display: "flex", flexDirection: "column", gap: "14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.25rem", color: "var(--tcc-text)" }}>Select Challenges</h1>
          <p style={{ margin: "2px 0 0", fontSize: "0.85rem", color: "var(--tcc-text-muted)" }}>
            {selectedIds.length} selected for this match
          </p>
        </div>
        <Button variant="secondary" onClick={() => setModalOpen(true)}>
          + Custom
        </Button>
      </div>

      <ChallengeFilterBar
        category={category}
        onCategoryChange={setCategory}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
      />

      {loading && <div style={{ fontSize: "0.9rem", color: "var(--tcc-text-muted)" }}>Loading challenges...</div>}
      {error && <div style={{ fontSize: "0.9rem", color: "var(--tcc-error-text)" }}>{error}</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {challenges.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            selected={selectedIds.includes(challenge.id)}
            onToggle={toggleChallenge}
          />
        ))}
      </div>

      <Button
        disabled={selectedIds.length === 0}
        onClick={() => onProceed?.(selectedIds, draftCustoms)}
        style={{ width: "100%" }}
      >
        Confirm {selectedIds.length} Challenges →
      </Button>

      <CustomChallengeModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={addCustomChallenge}
      />
    </div>
  );
}
