import { useMemo } from 'react';
import { AREAS } from '../data/orgStructure';
import { useData } from '../context/DataContext';
import { addDays, todayISO } from './dates';

export interface AreaStats {
  openTasks: number;
  upcomingEvents: number;
  total: number;
}

/** Kennzahlen je Bereich, jeweils inklusive aller Unterbereiche. */
export function useAreaStats(): Map<string, AreaStats> {
  const { items } = useData();
  return useMemo(() => {
    const today = todayISO();
    const horizon = addDays(today, 30);
    const own = new Map<string, AreaStats>();
    for (const id of AREAS.keys()) own.set(id, { openTasks: 0, upcomingEvents: 0, total: 0 });
    for (const it of items) {
      const s = own.get(it.areaId);
      if (!s) continue;
      s.total++;
      if (it.kind === 'task' && it.status === 'open') s.openTasks++;
      if (it.kind === 'event' && it.date >= today && it.date <= horizon) s.upcomingEvents++;
    }
    // Aufsummieren entlang der Hierarchie (tiefste Ebene zuerst)
    const byDepth = [...AREAS.values()].sort((a, b) => b.depth - a.depth);
    const agg = new Map<string, AreaStats>();
    for (const a of byDepth) {
      const s = { ...own.get(a.id)! };
      for (const c of a.childIds) {
        const cs = agg.get(c)!;
        s.openTasks += cs.openTasks;
        s.upcomingEvents += cs.upcomingEvents;
        s.total += cs.total;
      }
      agg.set(a.id, s);
    }
    return agg;
  }, [items]);
}
