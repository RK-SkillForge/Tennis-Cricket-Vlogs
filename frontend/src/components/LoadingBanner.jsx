export default function LoadingBanner({ visible, message = "Waking up match server (free tier cold start)..." }) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        padding: "10px 14px",
        borderRadius: "10px",
        backgroundColor: "#eff6ff",
        border: "1px solid #bfdbfe",
        color: "#1e40af",
        fontSize: "0.84rem",
        fontWeight: 600,
      }}
    >
      {message}
    </div>
  );
}
