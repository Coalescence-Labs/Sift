type EmptyStateProps = {
  title: string;
  description?: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div
      data-testid="empty-state"
      style={{
        padding: "var(--space-xl)",
        textAlign: "center",
        color: "var(--text-secondary)",
        display: "grid",
        gap: "var(--space-sm)",
      }}
    >
      <strong style={{ color: "var(--text-primary)", fontSize: "var(--text-lg)" }}>{title}</strong>
      {description ? <p>{description}</p> : null}
    </div>
  );
}
