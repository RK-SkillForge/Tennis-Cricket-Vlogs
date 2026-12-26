export default function Button({
  children,
  variant = "primary",
  type = "button",
  disabled = false,
  onClick,
  className = "",
  style = {},
}) {
  const baseStyle = {
    minHeight: "48px",
    padding: "10px 18px",
    borderRadius: "8px",
    fontWeight: 700,
    fontSize: "0.95rem",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.55 : 1,
    border: "1px solid transparent",
    transition: "background-color 100ms ease-out, opacity 100ms ease-out",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  };

  const variants = {
    primary: { backgroundColor: "var(--tcc-primary)", color: "#FFFFFF" },
    secondary: { backgroundColor: "var(--tcc-navy-hover)", color: "#FFFFFF" },
    outline: {
      backgroundColor: "var(--tcc-card)",
      color: "var(--tcc-text)",
      borderColor: "var(--tcc-outline-strong)",
    },
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={className}
      style={{ ...baseStyle, ...(variants[variant] || variants.primary), ...style }}
    >
      {children}
    </button>
  );
}
