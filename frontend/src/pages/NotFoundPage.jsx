import Button from "../components/Button";

export default function NotFoundPage({ onGoHome }) {
  return (
    <div style={{ padding: "32px 16px", textAlign: "center", display: "flex", flexDirection: "column", gap: "12px", alignItems: "center" }}>
      <h1 style={{ margin: 0, fontSize: "1.4rem", color: "var(--tcc-text)" }}>Match Not Found</h1>
      <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--tcc-text-muted)" }}>
        The match or page you requested does not exist or has expired.
      </p>
      {onGoHome && <Button onClick={onGoHome}>Back to Match Setup</Button>}
    </div>
  );
}
