import type { ActivityEntry, ContentItem, DataSnapshot, User } from '../types';

/**
 * Abstrakte Datenschicht.
 *
 * Die Oberfläche spricht ausschließlich mit diesem Interface. Für die erste
 * Version gibt es eine Implementierung auf Basis des Browser-Speichers
 * (`LocalStorageRepository`). Für die spätere Datenbank-Anbindung wird eine
 * weitere Implementierung (z. B. `ApiRepository`) ergänzt – die UI bleibt
 * unverändert. Alle Methoden sind bewusst asynchron.
 */
export interface DataRepository {
  /** Kennung für die Anzeige im Bereich „Yönetim“. */
  readonly label: string;
  load(): Promise<DataSnapshot>;
  upsertItem(item: ContentItem): Promise<ContentItem>;
  deleteItem(id: string): Promise<void>;
  appendActivity(entry: ActivityEntry): Promise<void>;
  saveUsers(users: User[]): Promise<void>;
  /** Ersetzt den gesamten Datenbestand (Import). */
  replaceAll(snapshot: DataSnapshot): Promise<void>;
  /** Setzt auf Beispieldaten zurück. */
  reset(): Promise<DataSnapshot>;
}

export const SNAPSHOT_VERSION = 1;
export const MAX_ACTIVITY = 200;
