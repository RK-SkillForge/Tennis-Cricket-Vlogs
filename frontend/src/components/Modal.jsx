export default function Modal({ isOpen, title, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(2, 6, 23, 0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          backgroundColor: "var(--tcc-card)",
          color: "var(--tcc-text)",
          border: "1px solid var(--tcc-outline)",
          borderRadius: "16px",
          padding: "18px",
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.35)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "12px",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "1.05rem", color: "var(--tcc-text)" }}>{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            style={{
              minWidth: "36px",
              minHeight: "36px",
              borderRadius: "8px",
              border: "1px solid var(--tcc-outline)",
              backgroundColor: "var(--tcc-card-subtle)",
              color: "var(--tcc-text)",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
