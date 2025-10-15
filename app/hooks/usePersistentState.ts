"use client";
import { useEffect, useState } from "react";

export function usePersistentState<T>(key: string, initial: T) {
  // Render the server default first to avoid hydration mismatch
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  // After mount, load from localStorage (if present)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        setValue(JSON.parse(raw) as T);
      }
    } catch {}
    setHydrated(true);
  }, [key]);

  // Save changes after hydration (so we don't write during SSR)
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value, hydrated]);

  return [value, setValue] as const;
}
