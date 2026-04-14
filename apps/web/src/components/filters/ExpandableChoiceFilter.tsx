"use client";

type ChoiceOption = {
  label: string;
  value: string;
};

type ExpandableChoiceFilterProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: ChoiceOption[];
};

export function ExpandableChoiceFilter({
  label,
  value,
  onChange,
  options,
}: ExpandableChoiceFilterProps) {
  const selectedLabel = options.find((option) => option.value === value)?.label ?? "Any";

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
        <span style={{ color: "var(--text-primary)", fontSize: "var(--text-sm)" }}>{selectedLabel}</span>
      </summary>

      <div
        style={{
          position: "absolute",
          zIndex: 20,
          marginTop: "var(--space-xs)",
          minWidth: 220,
          borderRadius: 12,
          border: "1px solid var(--surface-raised)",
          background: "var(--surface)",
          padding: "var(--space-sm)",
          display: "flex",
          gap: "var(--space-xs)",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={() => onChange("")}
          style={{
            borderRadius: 999,
            border: value === "" ? "1px solid var(--accent-primary)" : "1px solid var(--surface-raised)",
            background: value === "" ? "color-mix(in srgb, var(--accent-primary) 20%, var(--surface))" : "var(--surface)",
            color: "var(--text-primary)",
            padding: "6px 10px",
            fontSize: "var(--text-sm)",
            cursor: "pointer",
          }}
        >
          Any
        </button>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={`${label}-${option.value}`}
              type="button"
              onClick={() => onChange(option.value)}
              style={{
                borderRadius: 999,
                border: selected ? "1px solid var(--accent-primary)" : "1px solid var(--surface-raised)",
                background: selected
                  ? "color-mix(in srgb, var(--accent-primary) 20%, var(--surface))"
                  : "var(--surface)",
                color: "var(--text-primary)",
                padding: "6px 10px",
                fontSize: "var(--text-sm)",
                cursor: "pointer",
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </details>
  );
}
