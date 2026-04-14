"use client";

type SmartSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
};

export function SmartSearchBar({ value, onChange, onSubmit }: SmartSearchBarProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
      style={{ display: "grid", gap: "var(--space-sm)" }}
    >
      <label htmlFor="smart-query" style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}>
        Describe your ideal place in plain language
      </label>
      <div style={{ display: "flex", gap: "var(--space-sm)" }}>
        <input
          id="smart-query"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="e.g. bright 2 bed in Mission under 4500 with hardwood"
          style={{
            width: "100%",
            background: "var(--surface)",
            border: "1px solid var(--surface-raised)",
            color: "var(--text-primary)",
            borderRadius: 12,
            padding: "var(--space-md)",
          }}
        />
        <button
          type="submit"
          style={{
            border: "none",
            borderRadius: 12,
            background: "var(--accent-action)",
            color: "var(--text-primary)",
            padding: "var(--space-md) var(--space-lg)",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Sift
        </button>
      </div>
    </form>
  );
}
