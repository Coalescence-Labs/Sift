type SkeletonProps = {
  height?: number | string;
  width?: number | string;
  borderRadius?: number;
};

export function Skeleton({ height = 16, width = "100%", borderRadius = 8 }: SkeletonProps) {
  return (
    <div
      data-testid="skeleton"
      aria-hidden
      style={{
        height,
        width,
        borderRadius,
        background:
          "linear-gradient(90deg, var(--surface) 0%, var(--surface-raised) 50%, var(--surface) 100%)",
        backgroundSize: "200% 100%",
        animation: "sift-skeleton 1.2s ease-in-out infinite",
      }}
    />
  );
}

export function ListingCardSkeleton() {
  return (
    <article
      style={{
        background: "var(--surface)",
        border: "1px solid var(--surface-raised)",
        borderRadius: 16,
        width: "clamp(300px, 30vw, 400px)",
        overflow: "hidden",
      }}
    >
      <Skeleton height="clamp(140px, 20vw, 200px)" borderRadius={0} />
      <div style={{ padding: "var(--space-sm)", display: "grid", gap: "var(--space-sm)" }}>
        <Skeleton height={20} />
        <Skeleton height={14} width="70%" />
        <Skeleton height={14} width="50%" />
      </div>
    </article>
  );
}
