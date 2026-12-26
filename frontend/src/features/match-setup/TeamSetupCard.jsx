import TeamIconPicker from "../../components/TeamIconPicker";
import PlayerRosterList from "./PlayerRosterList";
import { calculateLifelines } from "./useMatchDraft";

export default function TeamSetupCard({
  label,
  team,
  icons,
  playerPlaceholder,
  onChange,
}) {
  const lifelines = calculateLifelines(team.players.length);
  const selectedIcon = icons.find((item) => item.id === team.icon_id) || icons[0];

  return (
    <article
      style={{
        backgroundColor: "var(--tcc-card)",
        border: "1px solid var(--tcc-outline)",
        borderRadius: "12px",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
      }}
    >
      <header
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          paddingBottom: "12px",
          borderBottom: "1px solid var(--tcc-outline)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              backgroundColor: "var(--tcc-navy)",
              color: "#FFFFFF",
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
                style={{ filter: "invert(1)" }}
              />
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <span
              style={{
                fontSize: "0.72rem",
                fontWeight: 700,
                color: "var(--tcc-text-muted)",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                display: "block",
              }}
            >
              {label}
            </span>
            <h2
              style={{
                margin: 0,
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "var(--tcc-text)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {team.name || "Unnamed Team"}
            </h2>
          </div>
        </div>

        <span
          className="tcc-mono"
          style={{
            fontSize: "0.75rem",
            fontWeight: 700,
            padding: "5px 10px",
            borderRadius: "9999px",
            backgroundColor: "var(--tcc-secondary-container)",
            color: "var(--tcc-on-secondary-container)",
            border: "1px solid rgba(234, 88, 12, 0.35)",
            whiteSpace: "nowrap",
          }}
        >
          {team.players.length} Players • {lifelines} Swap Lifelines
        </span>
      </header>

      <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "0.84rem", fontWeight: 600, color: "var(--tcc-text)" }}>
        Team Name
        <input
          type="text"
          value={team.name}
          onChange={(e) => onChange({ ...team, name: e.target.value })}
          maxLength={28}
          placeholder="Enter team name"
          style={{
            minHeight: "48px",
            width: "100%",
            padding: "8px 12px",
            borderRadius: "8px",
            border: "1px solid var(--tcc-outline-strong)",
            fontSize: "0.9rem",
            color: "var(--tcc-text)",
            backgroundColor: "var(--tcc-input-bg)",
          }}
        />
      </label>

      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <span style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--tcc-text)" }}>
          Team Icon
        </span>
        <TeamIconPicker
          icons={icons}
          selectedId={team.icon_id}
          onSelect={(icon_id) => onChange({ ...team, icon_id })}
        />
      </div>

      <PlayerRosterList
        players={team.players}
        placeholder={playerPlaceholder}
        onChange={(players) => onChange({ ...team, players })}
      />
    </article>
  );
}
