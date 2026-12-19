import { useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AreaTag, EventList, TaskList, sortEvents } from '../components/ContentLists';
import { Icon } from '../components/Icon';
import { AREAS, ORG_IDS } from '../data/orgStructure';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { addDays, formatLong, greeting, relativeTime, todayISO } from '../lib/dates';
import { ACTION_LABELS, KIND_LABELS } from '../lib/labels';
import { useAreaStats } from '../lib/useAreaStats';
import type { EventItem, TaskItem } from '../types';

export function HomePage() {
  const { userId } = useAuth();
  const { items, activity, users } = useData();
  const stats = useAreaStats();
  const user = users.find((u) => u.id === userId);
  const today = todayISO();

  const { todays, upcoming, openTasks, overdue } = useMemo(() => {
    const events = items.filter((i): i is EventItem => i.kind === 'event').sort(sortEvents);
    const tasks = items
      .filter((i): i is TaskItem => i.kind === 'task' && i.status === 'open')
      .sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'));
    const horizon = addDays(today, 14);
    return {
      todays: events.filter((e) => e.date === today),
      upcoming: events.filter((e) => e.date > today && e.date <= horizon),
      openTasks: tasks,
      overdue: tasks.filter((t) => t.dueDate && t.dueDate < today).length,
    };
  }, [items, today]);

  return (
    <div className="page page--home">
      <header className="hero">
        <p className="eyebrow">{formatLong(today)}</p>
        <h1>
          {greeting()}, {user?.name ?? 'Hoş geldiniz'}
        </h1>
        <div className="hero__stats">
          <Stat value={todays.length} label="bugünkü program" />
          <Stat value={upcoming.length} label="yaklaşan etkinlik (14 gün)" />
          <Stat value={openTasks.length} label="açık görev" />
          {overdue > 0 && <Stat value={overdue} label="geciken görev" tone="warn" />}
        </div>
      </header>

      <div className="dashboard">
        <Card title="Bugünkü Programlar" icon="clock" className="dashboard__today" action={<Link to="/takvim">Takvim</Link>}>
          {todays.length ? <EventList items={todays} showArea compact /> : <p className="empty">Bugün için planlanmış program yok.</p>}
        </Card>

        <Card title="Yaklaşan Etkinlikler" icon="event" action={<Link to="/takvim">Tümü</Link>}>
          {upcoming.length ? <EventList items={upcoming.slice(0, 6)} showArea compact /> : <p className="empty">Önümüzdeki iki hafta içinde etkinlik yok.</p>}
        </Card>

        <Card title="Açık Görevler" icon="task" action={openTasks.length > 6 ? <span className="muted">{openTasks.length} görev</span> : undefined}>
          <TaskList items={openTasks.slice(0, 6)} showArea />
        </Card>

        <Card title="Son Güncellemeler" icon="activity">
          {activity.length ? (
            <ul className="feed">
              {activity.slice(0, 6).map((a) => {
                const u = users.find((x) => x.id === a.userId);
                return (
                  <li key={a.id} className="feed__item">
                    <span className={`avatar avatar--sm avatar--${u?.role ?? 'owner'}`}>{u?.initials ?? '?'}</span>
                    <div>
                      <p>
                        <strong>{u?.name ?? 'Bilinmeyen'}</strong> {KIND_LABELS[a.kind].singular.toLocaleLowerCase('tr')} {ACTION_LABELS[a.action]}:{' '}
                        <span className="feed__title">{a.title}</span>
                      </p>
                      <div className="feed__meta">
                        <span className="muted">{relativeTime(a.at)}</span>
                        <AreaTag areaId={a.areaId} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="empty">Henüz güncelleme yok.</p>
          )}
        </Card>

        <Card title="Organizasyon Şeması" icon="org" className="dashboard__quick" action={<Link to="/organizasyon">Şemayı aç</Link>}>
          <div className="quick">
            {ORG_IDS.map((orgId) => {
              const org = AREAS.get(orgId)!;
              const s = stats.get(orgId);
              return (
                <div key={orgId} className={`quick__org org-${orgId}`}>
                  <Link to={`/alan/${orgId}`} className="quick__head">
                    <span className="orgpanel__dot" />
                    <strong>{org.name}</strong>
                    <span className="muted">{s?.openTasks ?? 0} görev</span>
                    <Icon name="chevronRight" size={16} />
                  </Link>
                  <ul className="quick__chips">
                    {org.childIds.map((c) => (
                      <li key={c}>
                        <Link to={`/alan/${c}`} className="quick__chip">
                          {AREAS.get(c)!.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ value, label, tone }: { value: number; label: string; tone?: 'warn' }) {
  return (
    <div className={`stat${tone ? ` stat--${tone}` : ''}`}>
      <span className="stat__value">{value}</span>
      <span className="stat__label">{label}</span>
    </div>
  );
}

function Card({
  title,
  icon,
  action,
  className,
  children,
}: {
  title: string;
  icon: 'clock' | 'event' | 'task' | 'activity' | 'org';
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`card${className ? ` ${className}` : ''}`}>
      <header className="card__head">
        <h2>
          <Icon name={icon} size={18} />
          {title}
        </h2>
        {action && <div className="card__action">{action}</div>}
      </header>
      {children}
    </section>
  );
}
