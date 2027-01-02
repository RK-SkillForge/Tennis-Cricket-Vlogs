import logoUrl from "../assets/logo.png";

export default function Navbar({
  subtitle = "CHALLENGES",
  stepLabel = "Step 1 of 2: Match & Team Setup",
  phaseLabel = "Phase 1 • Pre-Match",
  darkMode = false,
  onToggleDarkMode,
  onSupportClick,
  onBrandClick,
}) {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 30,
        backgroundColor: "#0B1F3A",
        color: "#FFFFFF",
        borderBottom: "1px solid #1F314D",
      }}
    >
      <div
        className="tcc-container"
        style={{
          paddingTop: "8px",
          paddingBottom: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          minHeight: "60px",
        }}
      >
        <button
          type="button"
          onClick={onBrandClick}
          aria-label="Go to Match and Team Setup"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            minWidth: 0,
            background: "transparent",
            border: "none",
            padding: 0,
            textAlign: "left",
            cursor: onBrandClick ? "pointer" : "default",
          }}
        >
          <img
            src={logoUrl}
            alt="Tennis Cricket Vlogs Logo"
            width="38"
            height="38"
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "8px",
              objectFit: "cover",
              backgroundColor: "#FFFFFF",
              border: "1px solid rgba(154, 172, 206, 0.3)",
              flexShrink: 0,
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontWeight: 700,
                fontSize: "1rem",
                color: "#FFFFFF",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              Tennis Cricket Vlogs
            </div>
            <div
              style={{
                fontSize: "0.7rem",
                letterSpacing: "0.08em",
                color: "#9AACCE",
                fontWeight: 700,
              }}
            >
              {subtitle}
            </div>
          </div>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
          {onToggleDarkMode && (
            <button
              type="button"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={darkMode}
              onClick={onToggleDarkMode}
              style={{
                minHeight: "42px",
                padding: "6px 10px",
                borderRadius: "8px",
                backgroundColor: "#1F314D",
                color: "#FFFFFF",
                border: "1px solid rgba(154, 172, 206, 0.3)",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>
          )}
          {onSupportClick && (
            <button
              type="button"
              aria-label="Support Us and Social Links"
              onClick={onSupportClick}
              style={{
                minHeight: "42px",
                padding: "6px 12px",
                borderRadius: "8px",
                backgroundColor: "#4D7C0F",
                color: "#FFFFFF",
                border: "1px solid rgba(132, 204, 22, 0.45)",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Support Us
            </button>
          )}
        </div>
      </div>

      <div
        style={{
          backgroundColor: "rgba(31, 49, 77, 0.65)",
          borderTop: "1px solid rgba(154, 172, 206, 0.2)",
        }}
      >
        <div
          className="tcc-container"
          style={{
            paddingTop: "8px",
            paddingBottom: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              aria-hidden="true"
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "9999px",
                backgroundColor: "#84CC16",
                display: "inline-block",
              }}
            />
            <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#FFFFFF" }}>
              {stepLabel}
            </span>
          </div>
          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#9AACCE" }}>
            {phaseLabel}
          </span>
        </div>
      </div>
    </header>
  );
}
