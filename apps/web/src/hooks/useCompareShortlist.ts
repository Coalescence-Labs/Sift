"use client";

import { useCallback, useEffect, useState } from "react";
import {
  readCompareShortlist,
  removeCompareShortlistId,
  toggleCompareShortlistId,
  writeCompareShortlist,
  clearCompareShortlist,
} from "@/lib/compareShortlist";

export function useCompareShortlist() {
  const [ids, setIds] = useState<string[]>(() =>
    typeof window !== "undefined" ? readCompareShortlist() : [],
  );

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "sift-compare-shortlist") {
        setIds(readCompareShortlist());
      }
    };
    const onCustom = () => setIds(readCompareShortlist());
    window.addEventListener("storage", onStorage);
    window.addEventListener("sift-compare-change", onCustom);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("sift-compare-change", onCustom);
    };
  }, []);

  const toggle = useCallback((id: string) => {
    setIds(toggleCompareShortlistId(id));
  }, []);

  const remove = useCallback((id: string) => {
    setIds(removeCompareShortlistId(id));
  }, []);

  const setAll = useCallback((next: string[]) => {
    setIds(writeCompareShortlist(next));
  }, []);

  const clear = useCallback(() => {
    setIds(clearCompareShortlist());
  }, []);

  const isInCompare = useCallback((id: string) => ids.includes(id), [ids]);

  return { ids, toggle, remove, setAll, clear, isInCompare, canAddMore: ids.length < 4 };
}
