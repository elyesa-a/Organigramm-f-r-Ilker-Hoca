import { Link } from 'react-router-dom';
import { AREAS, getAreaLabel } from '../data/orgStructure';
import { useData } from '../context/DataContext';
import { formatDayMonth, formatShort, parseISODate, relativeDay, todayISO } from '../lib/dates';
import { PRIORITY_LABELS } from '../lib/labels';
import type { ContentItem, DocumentItem, EventItem, InfoItem, NoteItem, TaskItem } from '../types';
import { Icon } from './Icon';

interface ListProps<T> {
  items: T[];
  showArea?: boolean;
  onEdit?: (item: ContentItem) => void;
  onDelete?: (item: ContentItem) => void;
}

export function AreaTag({ areaId, link = true }: { areaId: string; link?: boolean }) {
  const area = AREAS.get(areaId);
  if (!area) return null;
  const cls = `area-tag org-${area.org}`;
  return link ? (
    <Link to={`/alan/${areaId}`} className={cls}>
      {getAreaLabel(areaId)}
    </Link>
  ) : (
    <span className={cls}>{getAreaLabel(areaId)}</span>
  );
}

function ItemActions({ item, onEdit, onDelete }: { item: ContentItem; onEdit?: (i: ContentItem) => void; onDelete?: (i: ContentItem) => void }) {
  if (!onEdit && !onDelete) return null;
  return (
    <div className="item-actions">
      {onEdit && (
        <button type="button" className="icon-btn" onClick={() => onEdit(item)} aria-label="Düzenle">
          <Icon name="edit" size={18} />
        </button>
      )}
      {onDelete && (
        <button type="button" className="icon-btn icon-btn--danger" onClick={() => onDelete(item)} aria-label="Sil">
          <Icon name="trash" size={18} />
        </button>
      )}
    </div>
  );
}

export function DateBadge({ iso }: { iso: string }) {
  const d = parseISODate(iso);
  const isToday = iso === todayISO();
  return (
    <div className={`datebadge${isToday ? ' is-today' : ''}`} aria-hidden="true">
      <span className="datebadge__day">{d.getDate()}</span>
      <span className="datebadge__mon">{new Intl.DateTimeFormat('tr-TR', { month: 'short' }).format(d)}</span>
    </div>
  );
}

export function sortEvents(a: EventItem, b: EventItem) {
  return a.date.localeCompare(b.date) || (a.startTime ?? '99').localeCompare(b.startTime ?? '99');
}

export function EventList({ items, showArea, onEdit, onDelete, compact }: ListProps<EventItem> & { compact?: boolean }) {
  if (!items.length) return <Empty text="Henüz etkinlik yok." />;
  return (
    <ul className="list">
      {items.map((ev) => (
        <li key={ev.id} className="row">
          <DateBadge iso={ev.date} />
          <div className="row__main">
            <div className="row__title">{ev.title}</div>
            <div className="row__meta">
              <span>{compact ? relativeDay(ev.date) : formatDayMonth(ev.date)}</span>
              {ev.startTime && (
                <span>
                  <Icon name="clock" size={14} /> {ev.startTime}
                  {ev.endTime ? `–${ev.endTime}` : ''}
                </span>
              )}
              {ev.location && (
                <span>
                  <Icon name="location" size={14} /> {ev.location}
                </span>
              )}
            </div>
            {!compact && ev.description && <p className="row__desc">{ev.description}</p>}
            {showArea && <AreaTag areaId={ev.areaId} />}
          </div>
          <ItemActions item={ev} onEdit={onEdit} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}

export function TaskList({ items, showArea, onEdit, onDelete }: ListProps<TaskItem>) {
  const { toggleTask } = useData();
  const today = todayISO();
  if (!items.length) return <Empty text="Görev bulunmuyor." />;
  return (
    <ul className="list">
      {items.map((t) => {
        const overdue = t.status === 'open' && t.dueDate && t.dueDate < today;
        return (
          <li key={t.id} className={`row row--task${t.status === 'done' ? ' is-done' : ''}`}>
            <button
              type="button"
              className="taskcheck"
              role="checkbox"
              aria-checked={t.status === 'done'}
              aria-label={t.status === 'done' ? 'Yeniden aç' : 'Tamamlandı olarak işaretle'}
              onClick={() => void toggleTask(t.id)}
            >
              <Icon name="check" size={16} />
            </button>
            <div className="row__main">
              <div className="row__title">{t.title}</div>
              <div className="row__meta">
                <span className={`prio prio--${t.priority}`}>{PRIORITY_LABELS[t.priority]}</span>
                {t.dueDate && (
                  <span className={overdue ? 'is-overdue' : undefined}>
                    <Icon name="clock" size={14} /> {overdue ? 'Gecikti · ' : ''}
                    {relativeDay(t.dueDate)}
                  </span>
                )}
                {t.assignee && (
                  <span>
                    <Icon name="user" size={14} /> {t.assignee}
                  </span>
                )}
              </div>
              {t.description && <p className="row__desc">{t.description}</p>}
              {showArea && <AreaTag areaId={t.areaId} />}
            </div>
            <ItemActions item={t} onEdit={onEdit} onDelete={onDelete} />
          </li>
        );
      })}
    </ul>
  );
}

export function DocumentList({ items, showArea, onEdit, onDelete }: ListProps<DocumentItem>) {
  if (!items.length) return <Empty text="Henüz belge eklenmedi." />;
  return (
    <ul className="list">
      {items.map((d) => (
        <li key={d.id} className="row">
          <span className="row__icon">
            <Icon name="document" />
          </span>
          <div className="row__main">
            <div className="row__title">
              {d.url ? (
                <a href={d.url} target="_blank" rel="noopener noreferrer">
                  {d.title} <Icon name="link" size={14} />
                </a>
              ) : (
                d.title
              )}
            </div>
            <div className="row__meta">
              {d.category && <span className="pill">{d.category}</span>}
              <span>{formatShort(d.updatedAt.slice(0, 10))}</span>
            </div>
            {d.description && <p className="row__desc">{d.description}</p>}
            {showArea && <AreaTag areaId={d.areaId} />}
          </div>
          <ItemActions item={d} onEdit={onEdit} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  );
}

export function NoteList({ items, showArea, onEdit, onDelete }: ListProps<NoteItem>) {
  if (!items.length) return <Empty text="Henüz not yok." />;
  const sorted = [...items].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  return (
    <ul className="notes">
      {sorted.map((n) => (
        <li key={n.id} className={`note${n.pinned ? ' is-pinned' : ''}`}>
          <div className="note__head">
            {n.pinned && <Icon name="pin" size={15} className="note__pin" />}
            {n.title && <strong>{n.title}</strong>}
            <ItemActions item={n} onEdit={onEdit} onDelete={onDelete} />
          </div>
          <p className="note__body">{n.body}</p>
          <div className="note__foot">
            <span className="muted">{formatShort(n.updatedAt.slice(0, 10))}</span>
            {showArea && <AreaTag areaId={n.areaId} />}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function InfoList({ items, showArea, onEdit, onDelete }: ListProps<InfoItem>) {
  if (!items.length) return <Empty text="Henüz bilgi girilmedi." />;
  return (
    <dl className="infolist">
      {items.map((i) => (
        <div key={i.id} className="infolist__row">
          <dt>
            {i.label}
            {showArea && <AreaTag areaId={i.areaId} />}
          </dt>
          <dd>{i.value}</dd>
          <ItemActions item={i} onEdit={onEdit} onDelete={onDelete} />
        </div>
      ))}
    </dl>
  );
}

export function Empty({ text }: { text: string }) {
  return <p className="empty">{text}</p>;
}
