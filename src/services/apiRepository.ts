import type { ActivityEntry, ContentItem, DataSnapshot, User } from '../types';
import type { DataRepository } from './repository';

/**
 * Vorbereitete REST-Anbindung für die spätere Datenbank.
 *
 * Erwartete Endpunkte (Vorschlag):
 *   GET    /snapshot              → DataSnapshot
 *   PUT    /items/:id             → ContentItem
 *   DELETE /items/:id
 *   POST   /activity              ← ActivityEntry
 *   PUT    /users                 ← User[]
 *   PUT    /snapshot              ← DataSnapshot   (Import)
 *   POST   /snapshot/reset        → DataSnapshot
 *
 * Das Token kommt aus dem AuthService (siehe services/auth.ts).
 */
export class ApiRepository implements DataRepository {
  readonly label = 'Sunucu (API)';

  constructor(
    private readonly baseUrl: string,
    private readonly getToken: () => string | null = () => null,
  ) {}

  load(): Promise<DataSnapshot> {
    return this.request<DataSnapshot>('GET', '/snapshot');
  }
  upsertItem(item: ContentItem): Promise<ContentItem> {
    return this.request<ContentItem>('PUT', `/items/${encodeURIComponent(item.id)}`, item);
  }
  async deleteItem(id: string): Promise<void> {
    await this.request('DELETE', `/items/${encodeURIComponent(id)}`);
  }
  async appendActivity(entry: ActivityEntry): Promise<void> {
    await this.request('POST', '/activity', entry);
  }
  async saveUsers(users: User[]): Promise<void> {
    await this.request('PUT', '/users', users);
  }
  async replaceAll(snapshot: DataSnapshot): Promise<void> {
    await this.request('PUT', '/snapshot', snapshot);
  }
  reset(): Promise<DataSnapshot> {
    return this.request<DataSnapshot>('POST', '/snapshot/reset');
  }

  private async request<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
    const token = this.getToken();
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`API ${method} ${path} → ${res.status}`);
    return (res.status === 204 ? undefined : await res.json()) as T;
  }
}
