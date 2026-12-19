/** Organisationsbereich (Knoten im Organigramm). */
export type OrgKey = 'root' | 'hicret' | 'edulern';

export interface AreaNode {
  id: string;
  name: string;
  /** Kurzbeschreibung (optional, statisch). */
  description?: string;
  children?: AreaNode[];
}

export interface Area {
  id: string;
  name: string;
  description?: string;
  parentId: string | null;
  childIds: string[];
  org: OrgKey;
  depth: number;
  /** Pfad von der Wurzel bis einschließlich dieses Bereichs. */
  path: string[];
}

export type ContentKind = 'event' | 'task' | 'document' | 'note' | 'info';

export interface BaseItem {
  id: string;
  areaId: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface EventItem extends BaseItem {
  kind: 'event';
  title: string;
  /** ISO-Datum YYYY-MM-DD */
  date: string;
  startTime?: string;
  endTime?: string;
  location?: string;
  description?: string;
}

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'open' | 'done';

export interface TaskItem extends BaseItem {
  kind: 'task';
  title: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignee?: string;
  description?: string;
}

export interface DocumentItem extends BaseItem {
  kind: 'document';
  title: string;
  url?: string;
  category?: string;
  description?: string;
}

export interface NoteItem extends BaseItem {
  kind: 'note';
  title?: string;
  body: string;
  pinned?: boolean;
}

export interface InfoItem extends BaseItem {
  kind: 'info';
  label: string;
  value: string;
}

export type ContentItem = EventItem | TaskItem | DocumentItem | NoteItem | InfoItem;

export type ItemOfKind<K extends ContentKind> = Extract<ContentItem, { kind: K }>;

/** Eingabedaten ohne Metadaten (für Erstellen/Bearbeiten). */
export type ItemDraft<K extends ContentKind = ContentKind> = Omit<
  ItemOfKind<K>,
  'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy'
>;

export type ActivityAction = 'created' | 'updated' | 'deleted' | 'completed' | 'reopened';

export interface ActivityEntry {
  id: string;
  at: string;
  userId: string;
  action: ActivityAction;
  kind: ContentKind;
  areaId: string;
  title: string;
}

export type UserRole = 'owner' | 'admin';

export interface User {
  id: string;
  name: string;
  title: string;
  role: UserRole;
  initials: string;
}

export interface DataSnapshot {
  version: number;
  items: ContentItem[];
  activity: ActivityEntry[];
  users: User[];
}
