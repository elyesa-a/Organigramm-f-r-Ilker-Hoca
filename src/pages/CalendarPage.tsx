import { useMemo, useState } from 'react';
import { EventList, sortEvents } from '../components/ContentLists';
import { Icon } from '../components/Icon';
import { ItemForm } from '../components/ItemForm';
import { ConfirmDialog } from '../components/Modal';
import { AREAS, ORG_LABELS } from '../data/orgStructure';
import { useData } from '../context/DataContext';
import { WEEKDAYS_SHORT, formatDayMonth, formatMonthYear, parseISODate, toISODate, todayISO } from '../lib/dates';
import type { ContentItem, EventItem, OrgKey } from '../types';

type Filter = 'all' | Exclude<OrgKey, 'root'>;
const ALL_AREA_IDS = [...AREAS.keys()];

export function CalendarPage() {
  const { items, deleteItem } = useData();
  const today = todayISO();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selected, setSelected] = useState(today);
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<ContentItem | 'new' | null>(null);
  const [deleting, setDeleting] = useState<ContentItem | null>(null);

  const events = useMemo(
    () =>
      items
        .filter((i): i is EventItem => i.kind === 'event')
        .filter((e) => filter === 'all' || AREAS.get(e.areaId)?.org === filter)
        .sort(sortEvents),
    [items, filter],
  );

  const byDate = useMemo(() => {
    const m = new Map<string, EventItem[]>();
    for (const e of events) {
      const list = m.get(e.date) ?? [];
      list.push(e);
      m.set(e.date, list);
    }
    return m;
  }, [events]);

  const cells = useMemo(() => {
    const first = new Date(month);
    const offset = (first.getDay() + 6) % 7; // Montag = 0
    const start = new Date(first);
    start.setDate(first.getDate() - offset);
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const weeks = Math.ceil((offset + daysInMonth) / 7);
    return Array.from({ length: weeks * 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return { iso: toISODate(d), day: d.getDate(), inMonth: d.getMonth() === month.getMonth() };
    });
  }, [month]);

  const shift = (delta: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  const goToday = () => {
    const d = new Date();
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelected(today);
  };
  const pick = (iso: string) => {
    setSelected(iso);
    const d = parseISODate(iso);
    if (d.getMonth() !== month.getMonth()) setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  const dayEvents = byDate.get(selected) ?? [];

  return (
    <div className="page page--calendar">
      <header className="page-head">
        <div>
          <p className="eyebrow">Planlama</p>
          <h1>Takvim</h1>
        </div>
        <div className="segmented" role="group" aria-label="Kurum filtresi">
          {(['all', 'hicret', 'edulern'] as Filter[]).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} className={filter === f ? 'is-active' : ''} onClick={() => setFilter(f)}>
              {f === 'all' ? 'Tümü' : ORG_LABELS[f].replace(' gGmbH', '')}
            </button>
          ))}
        </div>
      </header>

      <div className="calendar">
        <section className="card calendar__month" aria-label="Aylık görünüm">
          <div className="calendar__nav">
            <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="Önceki ay">
              <Icon name="chevronLeft" />
            </button>
            <h2>{formatMonthYear(month)}</h2>
            <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="Sonraki ay">
              <Icon name="chevronRight" />
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={goToday}>
              Bugün
            </button>
          </div>
          <div className="calgrid" role="grid">
            {WEEKDAYS_SHORT.map((w) => (
              <div key={w} className="calgrid__wd" role="columnheader">
                {w}
              </div>
            ))}
            {cells.map((c) => {
              const evs = byDate.get(c.iso) ?? [];
              const cls = [
                'calcell',
                !c.inMonth && 'is-out',
                c.iso === today && 'is-today',
                c.iso === selected && 'is-selected',
                evs.length > 0 && 'has-events',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={c.iso}
                  type="button"
                  role="gridcell"
                  className={cls}
                  aria-selected={c.iso === selected}
                  aria-label={`${formatDayMonth(c.iso)}${evs.length ? `, ${evs.length} etkinlik` : ''}`}
                  onClick={() => pick(c.iso)}
                >
                  <span className="calcell__num">{c.day}</span>
                  <span className="calcell__events">
                    {evs.slice(0, 3).map((e) => (
                      <span key={e.id} className={`calcell__ev org-${AREAS.get(e.areaId)?.org}`}>
                        {e.startTime && <span className="calcell__time">{e.startTime}</span>} {e.title}
                      </span>
                    ))}
                    {evs.length > 3 && <span className="calcell__more">+{evs.length - 3}</span>}
                  </span>
                  <span className="calcell__dots" aria-hidden="true">
                    {evs.slice(0, 3).map((e) => (
                      <span key={e.id} className={`dot org-${AREAS.get(e.areaId)?.org}`} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="legend">
            <span>
              <span className="dot org-hicret" /> Hicret Camii
            </span>
            <span>
              <span className="dot org-edulern" /> EduLern gGmbH
            </span>
          </div>
        </section>

        <section className="card calendar__day" aria-label="Seçili gün">
          <header className="card__head">
            <h2>{selected === today ? 'Bugün' : formatDayMonth(selected)}</h2>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => setEditing('new')}>
              <Icon name="plus" size={16} /> Etkinlik
            </button>
          </header>
          {dayEvents.length ? (
            <EventList items={dayEvents} showArea onEdit={(i) => setEditing(i)} onDelete={(i) => setDeleting(i)} />
          ) : (
            <p className="empty">Bu gün için etkinlik yok.</p>
          )}
        </section>
      </div>

      {editing && (
        <ItemForm
          kind="event"
          areaId="hicret"
          areaChoices={ALL_AREA_IDS}
          defaultDate={selected}
          item={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Etkinlik silinsin mi?"
          message={`“${(deleting as EventItem).title}” kalıcı olarak silinecek.`}
          onConfirm={() => void deleteItem(deleting.id)}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
