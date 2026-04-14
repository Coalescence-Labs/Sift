import Link from "next/link";

export default function Home() {
  return (
    <main
      style={{
        width: "min(960px, 100%)",
        margin: "0 auto",
        minHeight: "100vh",
        display: "grid",
        alignContent: "center",
        gap: "var(--space-lg)",
        padding: "var(--space-2xl) var(--space-md)",
      }}
    >
      <p style={{ color: "var(--accent-primary)", fontSize: "var(--text-sm)", letterSpacing: 1 }}>SIFT</p>
      <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 600, maxWidth: 760 }}>
        Find your next San Francisco home with a focused browse experience.
      </h1>
      <p style={{ color: "var(--text-secondary)", maxWidth: 680 }}>
        Browse listings with pinned filters, map-plus-list layout, and shareable URL-backed search state.
      </p>
      <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
        <Link
          href="/browse"
          style={{
            background: "var(--accent-action)",
            color: "var(--text-primary)",
            borderRadius: 10,
            padding: "10px 14px",
            fontWeight: 600,
          }}
        >
          Start browsing
        </Link>
      </div>
    </main>
  );
}
