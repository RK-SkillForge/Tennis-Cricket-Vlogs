import { useState } from "react";
import Button from "../components/Button";
import ScheduleMatchDrawer from "../features/match-setup/ScheduleMatchDrawer";
import TeamSetupCard from "../features/match-setup/TeamSetupCard";
import { calculateLifelines, useMatchDraft } from "../features/match-setup/useMatchDraft";

function CollapsedTeamSummary({ label, team, icons, isComplete, onEdit }) {
  const lifelines = calculateLifelines(team.players.length);
  const selectedIcon = icons.find((item) => item.id === team.icon_id) || icons[0];

  return (
    <button
      type="button"
      onClick={onEdit}
      style={{
        width: "100%",
        textAlign: "left",
        backgroundColor: "var(--tcc-card)",
        border: isComplete ? "1px solid var(--tcc-live-lime)" : "1px dashed var(--tcc-outline-strong)",
        borderRadius: "12px",
        padding: "14px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "8px",
            backgroundColor: isComplete ? "var(--tcc-navy)" : "var(--tcc-card-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {selectedIcon && (
            <img
              src={selectedIcon.url}
              alt={selectedIcon.label}
              width="20"
              height="20"
              style={{ filter: isComplete ? "invert(1)" : "var(--tcc-icon-filter, none)" }}
            />
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--tcc-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {label}
          </div>
          <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--tcc-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {team.name || "Tap to set up team"}
          </div>
          <div className="tcc-mono" style={{ fontSize: "0.78rem", color: "var(--tcc-text-muted)" }}>
            {team.players.length > 0
              ? `${team.players.length} Players • ${lifelines} Swap Lifelines`
              : "No players added yet — tap to add"}
          </div>
        </div>
      </div>
      <span
        style={{
          fontSize: "0.82rem",
          fontWeight: 700,
          color: "var(--tcc-text)",
          backgroundColor: "var(--tcc-card-subtle)",
          border: "1px solid var(--tcc-outline)",
          padding: "6px 12px",
          borderRadius: "8px",
          flexShrink: 0,
        }}
      >
        {team.players.length > 0 ? "Edit" : "+ Add Team"}
      </span>
    </button>
  );
}

export default function MatchSetupPage({ icons = [], scheduleOpen = false, onNext }) {
  const { draft, updateTeam, setScheduledAt } = useMatchDraft();
  const [activeTeam, setActiveTeam] = useState("teamA");

  const teamAReady = draft.teamA.name.trim().length > 0 && draft.teamA.players.length >= 1;
  const teamBReady = draft.teamB.name.trim().length > 0 && draft.teamB.players.length >= 1;
  const totalPlayers = draft.teamA.players.length + draft.teamB.players.length;
  const canProceed = teamAReady && teamBReady;

  return (
    <div style={{ maxWidth: "680px", width: "100%", margin: "0 auto", display: "flex", flexDirection: "column", gap: "16px" }}>
      <section style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <h1 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 800, color: "var(--tcc-text)", letterSpacing: "-0.02em" }}>
          Set Up Teams &amp; Squads
        </h1>
        <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--tcc-text-muted)", lineHeight: 1.45 }}>
          Add one team at a time for a cleaner setup. Swap Lifelines auto-calculate from squad size.
        </p>
      </section>

      {activeTeam === "teamA" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <TeamSetupCard
            label="TEAM A • HOME"
            team={draft.teamA}
            icons={icons}
            playerPlaceholder="Player name (e.g. Rohan)"
            onChange={(next) => updateTeam("teamA", next)}
          />
          <Button
            variant="secondary"
            disabled={!teamAReady}
            onClick={() => setActiveTeam("teamB")}
            style={{ width: "100%" }}
          >
            Continue to Team B (Away) →
          </Button>
        </div>
      ) : (
        <CollapsedTeamSummary
          label="TEAM A • HOME"
          team={draft.teamA}
          icons={icons}
          isComplete={teamAReady}
          onEdit={() => setActiveTeam("teamA")}
        />
      )}

      {activeTeam === "teamB" ? (
        <TeamSetupCard
          label="TEAM B • AWAY"
          team={draft.teamB}
          icons={icons}
          playerPlaceholder="Player name (e.g. Vikram)"
          onChange={(next) => updateTeam("teamB", next)}
        />
      ) : (
        <CollapsedTeamSummary
          label="TEAM B • AWAY (SECOND TEAM)"
          team={draft.teamB}
          icons={icons}
          isComplete={teamBReady}
          onEdit={() => setActiveTeam("teamB")}
        />
      )}

      <ScheduleMatchDrawer
        scheduledAt={draft.scheduledAt}
        onChange={setScheduledAt}
        forceOpen={scheduleOpen}
      />

      <footer className="tcc-sticky-footer" style={{ margin: "0 -16px" }}>
        <div className="tcc-footer-inner">
          <div className="tcc-footer-summary">
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--tcc-text)" }}>
              {draft.teamA.name || "Team A"} vs {draft.teamB.name || "Team B"}
            </span>
            <span className="tcc-mono" style={{ fontSize: "0.78rem", color: "var(--tcc-text-muted)" }}>
              {totalPlayers} total players • {canProceed ? "Ready for challenges" : "Add at least 1 player per team"}
            </span>
          </div>
          <Button
            className="tcc-footer-cta"
            disabled={!canProceed}
            onClick={() => onNext?.(draft)}
          >
            Next: Select Challenges →
          </Button>
        </div>
      </footer>
    </div>
  );
}
