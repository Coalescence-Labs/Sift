type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({ variant = "primary", style, ...props }: ButtonProps) {
  const backgrounds = {
    primary: "var(--accent-action)",
    secondary: "var(--surface-raised)",
    ghost: "transparent",
  };

  return (
    <button
      {...props}
      style={{
        border: variant === "ghost" ? "1px solid var(--surface-raised)" : "none",
        borderRadius: 10,
        background: backgrounds[variant],
        color: "var(--text-primary)",
        padding: "8px 14px",
        fontWeight: 600,
        cursor: props.disabled ? "not-allowed" : "pointer",
        opacity: props.disabled ? 0.6 : 1,
        ...style,
      }}
    />
  );
}
