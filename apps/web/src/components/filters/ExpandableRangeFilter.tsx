"use client";

type RangeOption = {
  label: string;
  value: string;
};

type ExpandableRangeFilterProps = {
  label: string;
  minValue: string;
  maxValue: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  options: RangeOption[];
};

function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        borderRadius: 999,
        border: selected ? "1px solid var(--accent-primary)" : "1px solid var(--surface-raised)",
        background: selected ? "color-mix(in srgb, var(--accent-primary) 20%, var(--surface))" : "var(--surface)",
        color: "var(--text-primary)",
        padding: "6px 10px",
        fontSize: "var(--text-sm)",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

export function ExpandableRangeFilter({
  label,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  options,
}: ExpandableRangeFilterProps) {
  const minLabel = options.find((option) => option.value === minValue)?.label ?? "Any";
  const maxLabel = options.find((option) => option.value === maxValue)?.label ?? "Any";

  return (
    <details style={{ position: "relative" }}>
      <summary
        style={{
          listStyle: "none",
          cursor: "pointer",
          borderRadius: 10,
          border: "1px solid var(--surface-raised)",
          background: "var(--surface-raised)",
          padding: "10px 12px",
          display: "grid",
          gap: 2,
        }}
      >
        <span style={{ color: "var(--text-secondary)", fontSize: "var(--text-xs)" }}>{label}</span>
        <span style={{ color: "var(--text-primary)", fontSize: "var(--text-sm)" }}>
          {minLabel} - {maxLabel}
        </span>
      </summary>

      <div
        style={{
          position: "absolute",
          zIndex: 20,
          marginTop: "var(--space-xs)",
          minWidth: 260,
          borderRadius: 12,
          border: "1px solid var(--surface-raised)",
          background: "var(--surface)",
          padding: "var(--space-sm)",
          display: "grid",
          gap: "var(--space-sm)",
        }}
      >
        <div style={{ display: "grid", gap: "var(--space-xs)" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-xs)" }}>Min</p>
          <div style={{ display: "flex", gap: "var(--space-xs)", flexWrap: "wrap" }}>
            <Chip selected={minValue === ""} onClick={() => onMinChange("")}>
              Any
            </Chip>
            {options.map((option) => (
              <Chip
                key={`min-${label}-${option.value}`}
                selected={minValue === option.value}
                onClick={() => onMinChange(option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gap: "var(--space-xs)" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-xs)" }}>Max</p>
          <div style={{ display: "flex", gap: "var(--space-xs)", flexWrap: "wrap" }}>
            <Chip selected={maxValue === ""} onClick={() => onMaxChange("")}>
              Any
            </Chip>
            {options.map((option) => (
              <Chip
                key={`max-${label}-${option.value}`}
                selected={maxValue === option.value}
                onClick={() => onMaxChange(option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}
