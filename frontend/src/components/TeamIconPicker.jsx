export default function TeamIconPicker({ icons = [], selectedId, onSelect }) {
  return (
    <div
      className="tcc-icon-grid"
      role="radiogroup"
      aria-label="Select Team Icon"
    >
      {icons.map((icon) => {
        const isSelected = icon.id === selectedId;
        return (
          <button
            key={icon.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={icon.label}
            onClick={() => onSelect(icon.id)}
            style={{
              minHeight: "48px",
              borderRadius: "8px",
              border: isSelected ? "2px solid var(--tcc-live-lime)" : "1px solid var(--tcc-outline-strong)",
              backgroundColor: isSelected ? "var(--tcc-navy)" : "var(--tcc-card-subtle)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: "8px",
            }}
          >
            <img
              src={icon.url}
              alt={icon.label}
              width="20"
              height="20"
              style={{
                filter: isSelected ? "invert(1)" : "var(--tcc-icon-filter, none)",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}
