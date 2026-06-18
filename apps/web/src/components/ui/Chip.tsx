type ChipProps = {
  label: string;
  onRemove?: () => void;
};

export function Chip({ label, onRemove }: ChipProps) {
  return (
    <span
      data-testid="filter-chip"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        borderRadius: 999,
        border: "1px solid var(--accent-primary)",
        background: "color-mix(in srgb, var(--accent-primary) 12%, var(--surface))",
        color: "var(--text-primary)",
        padding: "4px 10px",
        fontSize: "var(--text-xs)",
      }}
    >
      {label}
      {onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${label}`}
          onClick={onRemove}
          style={{
            border: "none",
            background: "transparent",
            color: "var(--text-secondary)",
            cursor: "pointer",
            fontSize: "var(--text-sm)",
            lineHeight: 1,
          }}
        >
          ×
        </button>
      ) : null}
    </span>
  );
}
