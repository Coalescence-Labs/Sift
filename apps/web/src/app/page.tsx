"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SmartSearchBar } from "@/components/search/SmartSearchBar";
import { useState } from "react";

const EXAMPLE_QUERIES = [
  "bright 2 bed in Mission under 4500 with hardwood",
  "Noe Valley 3 bed in-unit laundry",
  "studio under 2000 SoMa",
];

export default function Home() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function goBrowse(value: string) {
    const params = new URLSearchParams();
    if (value.trim()) params.set("q", value.trim());
    router.push(`/browse${params.toString() ? `?${params.toString()}` : ""}`);
  }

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
        Find your next San Francisco home with AI-assisted search.
      </h1>
      <p style={{ color: "var(--text-secondary)", maxWidth: 680 }}>
        Describe what you want in plain language — Sift parses neighborhoods, beds, price, and amenities into
        shareable, filter-backed results.
      </p>

      <SmartSearchBar value={query} onChange={setQuery} onSubmit={goBrowse} />

      <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
        {EXAMPLE_QUERIES.map((example) => (
          <button
            key={example}
            type="button"
            data-testid="example-query"
            onClick={() => goBrowse(example)}
            style={{
              border: "1px solid var(--surface-raised)",
              borderRadius: 999,
              background: "var(--surface)",
              color: "var(--text-secondary)",
              padding: "6px 12px",
              fontSize: "var(--text-xs)",
              cursor: "pointer",
            }}
          >
            {example}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
        <Link
          href="/browse"
          data-testid="start-browsing"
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
