import { useCallback, useEffect, useState } from 'react';

const KEY = 'hayat:org:expanded';

/** Auf-/Zuklapp-Zustand des Organigramms, für die Sitzung gemerkt. */
export function useExpanded(defaults: string[]) {
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      /* ignorieren */
    }
    return new Set(defaults);
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify([...expanded]));
    } catch {
      /* ignorieren */
    }
  }, [expanded]);

  const toggle = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return { expanded, setExpanded, toggle };
}
