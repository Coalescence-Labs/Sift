"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { buildFilterParamsFromSearchParams } from "@/components/filters/FilterChips";

type SavedSearch = {
  id: string;
  name: string;
  params: Record<string, string>;
};

export function UserPanel() {
  const [open, setOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [saveName, setSaveName] = useState("");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function load() {
      const [favRes, searchRes] = await Promise.all([
        fetch("/api/favorites"),
        fetch("/api/saved-searches"),
      ]);
      if (favRes.ok) {
        const data = (await favRes.json()) as { listingIds: string[] };
        setFavorites(data.listingIds);
      }
      if (searchRes.ok) {
        const data = (await searchRes.json()) as { searches: SavedSearch[] };
        setSearches(data.searches);
      }
    }
    void load();
  }, []);

  async function saveCurrentSearch() {
    const params = buildFilterParamsFromSearchParams(searchParams);
    delete params.userId;
    const res = await fetch("/api/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: saveName || "My search", params }),
    });
    if (res.ok) {
      const data = (await res.json()) as { search: SavedSearch };
      setSearches((prev) => [...prev, data.search]);
      setSaveName("");
    }
  }

  function applySearch(params: Record<string, string>) {
    const next = new URLSearchParams(params);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function toggleFavoritesOnly() {
    const next = new URLSearchParams(searchParams.toString());
    if (next.get("favoritesOnly") === "1") next.delete("favoritesOnly");
    else next.set("favoritesOnly", "1");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  return (
    <div style={{ position: "relative" }}>
      <Button variant="secondary" type="button" onClick={() => setOpen((o) => !o)} data-testid="user-panel-toggle">
        Saved ({searches.length}) · ♥ {favorites.length}
      </Button>
      {open ? (
        <div
          data-testid="user-panel"
          style={{
            position: "absolute",
            right: 0,
            top: "calc(100% + 6px)",
            zIndex: 60,
            minWidth: 280,
            background: "var(--surface)",
            border: "1px solid var(--surface-raised)",
            borderRadius: 12,
            padding: "var(--space-sm)",
            display: "grid",
            gap: "var(--space-sm)",
            boxShadow: "var(--shadow-card-hover)",
          }}
        >
          <Button variant="ghost" type="button" onClick={toggleFavoritesOnly}>
            {searchParams.get("favoritesOnly") === "1" ? "Show all listings" : "Show favorites only"}
          </Button>
          <div style={{ display: "flex", gap: "var(--space-xs)" }}>
            <Input
              placeholder="Search name"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              style={{ padding: "6px 10px", fontSize: "var(--text-sm)" }}
            />
            <Button type="button" onClick={() => void saveCurrentSearch()}>
              Save
            </Button>
          </div>
          {searches.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-sm)" }}>No saved searches yet.</p>
          ) : (
            searches.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applySearch(s.params)}
                style={{
                  textAlign: "left",
                  border: "1px solid var(--surface-raised)",
                  borderRadius: 8,
                  background: "var(--surface-raised)",
                  color: "var(--text-primary)",
                  padding: "6px 10px",
                  cursor: "pointer",
                  fontSize: "var(--text-sm)",
                }}
              >
                {s.name}
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
