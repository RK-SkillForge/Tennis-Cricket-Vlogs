import { useState } from "react";
import Button from "../components/Button";
import ImpactPlayerModal from "../features/live-match/ImpactPlayerModal";
import LifelineSwapModal from "../features/live-match/LifelineSwapModal";
import MatchupCard from "../features/live-match/MatchupCard";
import TossBanner from "../features/live-match/TossBanner";
import { useLiveMatch } from "../features/live-match/useLiveMatch";
import NotFoundPage from "./NotFoundPage";

export default function LiveMatchPage({ matchId, onGoHome }) {
  const {
    match,
    activeTurn,
    isHost,
    loading,
    actionLoading,
    notFound,
    error,
    triggerToss,
    triggerNextTurn,
    triggerSwap,
    triggerImpactPlayer,
  } = useLiveMatch(matchId);

  const [swapTeamKey, setSwapTeamKey] = useState(null);
  const [impactTeamKey, setImpactTeamKey] = useState(null);

  if (!matchId) {
    return (
      <div style={{ maxWidth: "680px", width: "100%", margin: "0 auto", padding: "20px", borderRadius: "14px", backgroundColor: "var(--tcc-card)", border: "1px solid var(--tcc-outline)", color: "var(--tcc-text-muted)" }}>
        Create a match in Step 1 &amp; 2 first to start live gameplay.
      </div>
    );
  }

  if (notFound) {
    return <NotFoundPage onGoHome={onGoHome} />;
  }

  if (loading && !match) {
    return <div style={{ fontSize: "0.9rem", color: "var(--tcc-text-muted)" }}>Loading live match...</div>;
  }

  const teamA = match?.team_a;
  const teamB = match?.team_b;

  const getUnplayedList = (team) =>
    (team?.players || []).filter((p) => (team?.unplayed_ids || []).includes(p.id));

  const renderTeamControls = (teamKey, team) => {
    if (!team) return null;
    const unplayedCount = (team.unplayed_ids || []).length;
    const canSwap = Boolean(activeTurn) && team.lifelines_remaining > 0 && unplayedCount > 0;
    const canImpact = !team.impact_used && unplayedCount > 0;

    return (
      <div
        key={teamKey}
        style={{
          backgroundColor: "var(--tcc-card)",
          border: "1px solid var(--tcc-outline)",
          borderRadius: "12px",
          padding: "12px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", fontWeight: 700, color: "var(--tcc-text)" }}>
          <span>{team.name}</span>
          <span style={{ color: "var(--tcc-secondary)" }}>{team.lifelines_remaining} Lifelines</span>
        </div>
        {isHost && (
          <div style={{ display: "flex", gap: "6px" }}>
            <Button
              variant="outline"
              disabled={!canSwap || actionLoading}
              onClick={() => setSwapTeamKey(teamKey)}
              style={{ flex: 1, fontSize: "0.8rem", padding: "6px 8px" }}
            >
              Swap Player
            </Button>
            <Button
              variant="outline"
              disabled={!canImpact || actionLoading}
              onClick={() => setImpactTeamKey(teamKey)}
              style={{ flex: 1, fontSize: "0.8rem", padding: "6px 8px" }}
            >
              {team.impact_used ? "Impact Used" : "Impact Player"}
            </Button>
          </div>
        )}
      </div>
    );
  };

  const activeSwapTeam = swapTeamKey ? match?.[swapTeamKey] : null;
  const activeImpactTeam = impactTeamKey ? match?.[impactTeamKey] : null;

  return (
    <div style={{ maxWidth: "680px", width: "100%", margin: "0 auto", display: "flex", flexDirection: "column", gap: "14px" }}>
      <div>
        <h1 style={{ margin: 0, fontSize: "1.2rem", color: "var(--tcc-text)" }}>
          {teamA?.name || "Team A"} vs {teamB?.name || "Team B"}
        </h1>
        <div style={{ fontSize: "0.8rem", color: "var(--tcc-text-muted)" }}>
          Match ID: {matchId} • Status: {match?.status || "LIVE"}
        </div>
      </div>

      {!isHost && (
        <div style={{ padding: "10px 12px", borderRadius: "10px", backgroundColor: "var(--tcc-card-subtle)", border: "1px solid var(--tcc-outline)", color: "var(--tcc-text-muted)", fontSize: "0.82rem" }}>
          Spectator Mode (Read-Only): Only the match creator can run tosses, turns, swaps, or impact subs.
        </div>
      )}

      {error && (
        <div style={{ padding: "10px 12px", borderRadius: "10px", backgroundColor: "var(--tcc-error-bg)", color: "var(--tcc-error-text)", fontSize: "0.85rem" }}>
          {error}
        </div>
      )}

      <TossBanner
        tossWinner={match?.toss_winner}
        teamAName={teamA?.name}
        teamBName={teamB?.name}
      />

      <MatchupCard
        activeTurn={activeTurn}
        teamAName={teamA?.name}
        teamBName={teamB?.name}
      />

      <div className="tcc-teams-grid">
        {renderTeamControls("team_a", teamA)}
        {renderTeamControls("team_b", teamB)}
      </div>

      {isHost && (
        <div style={{ display: "flex", gap: "8px" }}>
          {!match?.toss_winner && (
            <Button
              variant="outline"
              disabled={actionLoading}
              onClick={triggerToss}
              style={{ flex: 1 }}
            >
              Run Coin Toss
            </Button>
          )}
          <Button
            disabled={actionLoading}
            onClick={triggerNextTurn}
            style={{ flex: 2 }}
          >
            {actionLoading ? "Picking..." : "Pick Next Turn"}
          </Button>
        </div>
      )}

      {swapTeamKey && activeSwapTeam && (
        <LifelineSwapModal
          isOpen
          teamKey={swapTeamKey}
          teamName={activeSwapTeam.name}
          oldPlayerId={
            swapTeamKey === "team_a"
              ? activeTurn?.team_a_player?.id
              : activeTurn?.team_b_player?.id
          }
          unplayedPlayers={getUnplayedList(activeSwapTeam)}
          onClose={() => setSwapTeamKey(null)}
          onConfirm={triggerSwap}
        />
      )}

      {impactTeamKey && activeImpactTeam && (
        <ImpactPlayerModal
          isOpen
          teamKey={impactTeamKey}
          teamName={activeImpactTeam.name}
          players={activeImpactTeam.players || []}
          unplayedIds={activeImpactTeam.unplayed_ids || []}
          defaultImpactId={activeImpactTeam.impact_player_id || ""}
          onClose={() => setImpactTeamKey(null)}
          onConfirm={triggerImpactPlayer}
        />
      )}
    </div>
  );
}
