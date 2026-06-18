type ErrorStateProps = {
  message: string;
};

export function ErrorState({ message }: ErrorStateProps) {
  return (
    <div
      data-testid="error-state"
      role="alert"
      style={{
        padding: "var(--space-md)",
        color: "var(--accent-alert)",
        border: "1px solid var(--accent-alert)",
        borderRadius: 12,
        background: "color-mix(in srgb, var(--accent-alert) 8%, var(--surface))",
      }}
    >
      {message}
    </div>
  );
}
