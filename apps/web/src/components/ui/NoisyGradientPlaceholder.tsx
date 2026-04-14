type NoisyGradientPlaceholderProps = {
  ariaLabel?: string;
};

const noiseTexture =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23noise)' opacity='0.65'/%3E%3C/svg%3E\")";

export function NoisyGradientPlaceholder({
  ariaLabel = "No listing photo available",
}: NoisyGradientPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={ariaLabel}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        isolation: "isolate",
        background:
          "radial-gradient(130% 110% at 12% 18%, var(--text-secondary) 0%, transparent 45%), radial-gradient(115% 95% at 82% 12%, var(--surface-raised) 0%, transparent 52%), radial-gradient(120% 105% at 50% 88%, var(--text-primary) 0%, transparent 58%), linear-gradient(135deg, var(--surface-raised) 8%, var(--base) 56%, var(--surface) 100%)",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: noiseTexture,
          backgroundSize: "180px 180px",
          mixBlendMode: "overlay",
          opacity: 0.16,
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, var(--text-primary) 0%, transparent 62%)",
          opacity: 0.08,
        }}
      />
    </div>
  );
}
