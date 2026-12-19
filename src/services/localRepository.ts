import { buildSeed } from '../data/seed';
import type { ActivityEntry, ContentItem, DataSnapshot, User } from '../types';
import { MAX_ACTIVITY, SNAPSHOT_VERSION, type DataRepository } from './repository';

const STORAGE_KEY = 'hayat:data:v1';

/** Speichert alle Inhalte im localStorage des Browsers (nur auf diesem Gerät). */
export class LocalStorageRepository implements DataRepository {
  readonly label = 'Tarayıcı belleği (bu cihaz)';
  private cache: DataSnapshot | null = null;

  async load(): Promise<DataSnapshot> {
    if (this.cache) return this.cache;
    const raw = safeGet(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as DataSnapshot;
        if (parsed.version === SNAPSHOT_VERSION && Array.isArray(parsed.items)) {
          this.cache = parsed;
          return parsed;
        }
      } catch {
        /* beschädigte Daten → neu initialisieren */
      }
    }
    this.cache = buildSeed();
    this.persist();
    return this.cache;
  }

  async upsertItem(item: ContentItem): Promise<ContentItem> {
    const snap = await this.load();
    const idx = snap.items.findIndex((i) => i.id === item.id);
    if (idx >= 0) snap.items[idx] = item;
    else snap.items.push(item);
    this.persist();
    return item;
  }

  async deleteItem(id: string): Promise<void> {
    const snap = await this.load();
    snap.items = snap.items.filter((i) => i.id !== id);
    this.persist();
  }

  async appendActivity(entry: ActivityEntry): Promise<void> {
    const snap = await this.load();
    snap.activity = [entry, ...snap.activity].slice(0, MAX_ACTIVITY);
    this.persist();
  }

  async saveUsers(users: User[]): Promise<void> {
    const snap = await this.load();
    snap.users = users;
    this.persist();
  }

  async replaceAll(snapshot: DataSnapshot): Promise<void> {
    this.cache = { ...snapshot, version: SNAPSHOT_VERSION };
    this.persist();
  }

  async reset(): Promise<DataSnapshot> {
    this.cache = buildSeed();
    this.persist();
    return this.cache;
  }

  private persist() {
    if (!this.cache) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cache));
    } catch {
      /* Speicher voll oder privat – Daten bleiben bis zum Neuladen im Speicher */
    }
  }
}

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
