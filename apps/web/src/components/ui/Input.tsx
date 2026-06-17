type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ style, ...props }: InputProps) {
  return (
    <input
      {...props}
      style={{
        width: "100%",
        background: "var(--surface)",
        border: "1px solid var(--surface-raised)",
        color: "var(--text-primary)",
        borderRadius: 12,
        padding: "var(--space-md)",
        ...style,
      }}
    />
  );
}
