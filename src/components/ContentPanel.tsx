import { useMemo, useState, type ReactNode } from 'react';
import { itemTitle, useData } from '../context/DataContext';
import { todayISO } from '../lib/dates';
import { KIND_LABELS } from '../lib/labels';
import type { ContentItem, ContentKind, DocumentItem, EventItem, InfoItem, NoteItem, TaskItem } from '../types';
import { DocumentList, EventList, InfoList, NoteList, TaskList, sortEvents } from './ContentLists';
import { Icon } from './Icon';
import { ItemForm } from './ItemForm';
import { ConfirmDialog } from './Modal';

interface ContentPanelProps {
  kind: ContentKind;
  areaId: string;
  scopeIds: string[];
  showArea: boolean;
}

const PRIO_RANK = { high: 0, medium: 1, low: 2 } as const;

/** Liste + Hinzufügen/Bearbeiten/Löschen für einen Inhaltstyp eines Bereichs. */
export function ContentPanel({ kind, areaId, scopeIds, showArea }: ContentPanelProps) {
  const { items, deleteItem } = useData();
  const [editing, setEditing] = useState<ContentItem | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ContentItem | null>(null);
  const [filter, setFilter] = useState<'a' | 'b'>('a');

  const scoped = useMemo(() => {
    const set = new Set(scopeIds);
    return items.filter((i) => i.kind === kind && set.has(i.areaId));
  }, [items, kind, scopeIds]);

  const today = todayISO();
  const handlers = { onEdit: (i: ContentItem) => setEditing(i), onDelete: (i: ContentItem) => setDeleting(i), showArea };

  let filterLabels: [string, string] | null = null;
  let list: ReactNode = null;
  switch (kind) {
    case 'event': {
      filterLabels = ['Yaklaşan', 'Geçmiş'];
      const evs = (scoped as EventItem[]).filter((e) => (filter === 'a' ? e.date >= today : e.date < today)).sort(sortEvents);
      if (filter === 'b') evs.reverse();
      list = <EventList items={evs} {...handlers} />;
      break;
    }
    case 'task': {
      filterLabels = ['Açık', 'Tamamlanan'];
      const ts = (scoped as TaskItem[])
        .filter((t) => (filter === 'a' ? t.status === 'open' : t.status === 'done'))
        .sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') || PRIO_RANK[a.priority] - PRIO_RANK[b.priority]);
      list = <TaskList items={ts} {...handlers} />;
      break;
    }
    case 'document':
      list = <DocumentList items={[...(scoped as DocumentItem[])].sort((a, b) => a.title.localeCompare(b.title, 'tr'))} {...handlers} />;
      break;
    case 'note':
      list = <NoteList items={scoped as NoteItem[]} {...handlers} />;
      break;
    case 'info':
      list = <InfoList items={scoped as InfoItem[]} {...handlers} />;
      break;
  }

  return (
    <div className="panel">
      <div className="panel__bar">
        {filterLabels ? (
          <div className="segmented" role="group" aria-label="Filtre">
            {filterLabels.map((l, i) => {
              const v = i === 0 ? 'a' : 'b';
              return (
                <button key={l} type="button" aria-pressed={filter === v} className={filter === v ? 'is-active' : ''} onClick={() => setFilter(v)}>
                  {l}
                </button>
              );
            })}
          </div>
        ) : (
          <h2 className="section-title">{KIND_LABELS[kind].plural}</h2>
        )}
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
          <Icon name="plus" size={18} />
          <span>{KIND_LABELS[kind].singular} ekle</span>
        </button>
      </div>

      {list}

      {editing && (
        <ItemForm
          kind={kind}
          areaId={areaId}
          areaChoices={showArea ? scopeIds : undefined}
          item={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`${KIND_LABELS[kind].singular} silinsin mi?`}
          message={`“${itemTitle(deleting)}” kalıcı olarak silinecek.`}
          onConfirm={() => void deleteItem(deleting.id)}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
