import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createId } from '../lib/id';
import { repository } from '../services';
import { SNAPSHOT_VERSION } from '../services/repository';
import type {
  ActivityAction,
  ActivityEntry,
  ContentItem,
  ContentKind,
  DataSnapshot,
  ItemDraft,
  ItemOfKind,
  User,
} from '../types';
import { DEFAULT_USERS } from '../data/seed';

interface DataContextValue {
  ready: boolean;
  error: string | null;
  items: ContentItem[];
  activity: ActivityEntry[];
  users: User[];
  storageLabel: string;
  createItem: <K extends ContentKind>(draft: ItemDraft<K>) => Promise<ItemOfKind<K>>;
  updateItem: (id: string, patch: Partial<ContentItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  saveUsers: (users: User[]) => Promise<void>;
  exportSnapshot: () => DataSnapshot;
  importSnapshot: (snapshot: DataSnapshot) => Promise<void>;
  resetToSample: () => Promise<void>;
  clearAll: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function itemTitle(item: ContentItem): string {
  switch (item.kind) {
    case 'note':
      return item.title || item.body.slice(0, 60);
    case 'info':
      return item.label;
    default:
      return item.title;
  }
}

export function DataProvider({ currentUserId, children }: { currentUserId: string | null; children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<DataSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    repository
      .load()
      .then((s) => setSnapshot(structuredClone(s)))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const userId = currentUserId ?? 'ilker';

  const log = useCallback(
    async (action: ActivityAction, item: ContentItem) => {
      const entry: ActivityEntry = {
        id: createId('act'),
        at: new Date().toISOString(),
        userId,
        action,
        kind: item.kind,
        areaId: item.areaId,
        title: itemTitle(item),
      };
      setSnapshot((s) => (s ? { ...s, activity: [entry, ...s.activity].slice(0, 200) } : s));
      await repository.appendActivity(entry);
    },
    [userId],
  );

  const createItem = useCallback(
    async <K extends ContentKind>(draft: ItemDraft<K>) => {
      const now = new Date().toISOString();
      const item = {
        ...draft,
        id: createId(draft.kind),
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
        updatedBy: userId,
      } as unknown as ItemOfKind<K>;
      setSnapshot((s) => (s ? { ...s, items: [...s.items, item] } : s));
      await repository.upsertItem(item);
      await log('created', item);
      return item;
    },
    [userId, log],
  );

  const findItem = useCallback((id: string) => snapshot?.items.find((i) => i.id === id), [snapshot]);

  const updateItem = useCallback(
    async (id: string, patch: Partial<ContentItem>, action: ActivityAction = 'updated') => {
      const current = findItem(id);
      if (!current) return;
      const next = { ...current, ...patch, id, kind: current.kind, updatedAt: new Date().toISOString(), updatedBy: userId } as ContentItem;
      setSnapshot((s) => (s ? { ...s, items: s.items.map((i) => (i.id === id ? next : i)) } : s));
      await repository.upsertItem(next);
      await log(action, next);
    },
    [findItem, userId, log],
  );

  const deleteItem = useCallback(
    async (id: string) => {
      const current = findItem(id);
      if (!current) return;
      setSnapshot((s) => (s ? { ...s, items: s.items.filter((i) => i.id !== id) } : s));
      await repository.deleteItem(id);
      await log('deleted', current);
    },
    [findItem, log],
  );

  const toggleTask = useCallback(
    async (id: string) => {
      const current = findItem(id);
      if (!current || current.kind !== 'task') return;
      const done = current.status !== 'done';
      await updateItem(id, { status: done ? 'done' : 'open' } as Partial<ContentItem>, done ? 'completed' : 'reopened');
    },
    [findItem, updateItem],
  );

  const saveUsers = useCallback(async (users: User[]) => {
    setSnapshot((s) => (s ? { ...s, users } : s));
    await repository.saveUsers(users);
  }, []);

  const exportSnapshot = useCallback((): DataSnapshot => {
    return snapshot ?? { version: SNAPSHOT_VERSION, items: [], activity: [], users: DEFAULT_USERS };
  }, [snapshot]);

  const importSnapshot = useCallback(async (s: DataSnapshot) => {
    if (!Array.isArray(s.items) || !Array.isArray(s.activity)) throw new Error('Geçersiz dosya biçimi');
    const clean: DataSnapshot = { version: SNAPSHOT_VERSION, items: s.items, activity: s.activity, users: s.users?.length ? s.users : DEFAULT_USERS };
    await repository.replaceAll(clean);
    setSnapshot(structuredClone(clean));
  }, []);

  const resetToSample = useCallback(async () => {
    const s = await repository.reset();
    setSnapshot(structuredClone(s));
  }, []);

  const clearAll = useCallback(async () => {
    const empty: DataSnapshot = { version: SNAPSHOT_VERSION, items: [], activity: [], users: snapshot?.users ?? DEFAULT_USERS };
    await repository.replaceAll(empty);
    setSnapshot(structuredClone(empty));
  }, [snapshot]);

  const value = useMemo<DataContextValue>(
    () => ({
      ready: snapshot !== null,
      error,
      items: snapshot?.items ?? [],
      activity: snapshot?.activity ?? [],
      users: snapshot?.users ?? DEFAULT_USERS,
      storageLabel: repository.label,
      createItem,
      updateItem: (id, patch) => updateItem(id, patch),
      deleteItem,
      toggleTask,
      saveUsers,
      exportSnapshot,
      importSnapshot,
      resetToSample,
      clearAll,
    }),
    [snapshot, error, createItem, updateItem, deleteItem, toggleTask, saveUsers, exportSnapshot, importSnapshot, resetToSample, clearAll],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}

/** Inhalte eines Typs für eine Menge von Bereichen. */
export function useItems<K extends ContentKind>(kind: K, areaIds?: string[]): ItemOfKind<K>[] {
  const { items } = useData();
  return useMemo(() => {
    const set = areaIds ? new Set(areaIds) : null;
    return items.filter((i): i is ItemOfKind<K> => i.kind === kind && (!set || set.has(i.areaId)));
  }, [items, kind, areaIds]);
}
