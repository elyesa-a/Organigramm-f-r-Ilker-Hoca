import { useMemo, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ContentPanel } from '../components/ContentPanel';
import { Icon } from '../components/Icon';
import { AREAS, ORG_LABELS, getDescendantIds } from '../data/orgStructure';
import { useData } from '../context/DataContext';
import { useAreaStats } from '../lib/useAreaStats';
import { KIND_LABELS, KIND_ORDER } from '../lib/labels';
import type { ContentKind } from '../types';

const KIND_ICONS = { event: 'event', task: 'task', document: 'document', note: 'note', info: 'info' } as const;

export function AreaDetailPage() {
  const { areaId = '' } = useParams();
  const area = AREAS.get(areaId);
  const [params, setParams] = useSearchParams();
  const tab = (KIND_ORDER.includes(params.get('sekme') as ContentKind) ? params.get('sekme') : 'event') as ContentKind;
  const [includeSub, setIncludeSub] = useState(() => (area?.depth ?? 0) <= 1);
  const { items } = useData();
  const stats = useAreaStats();

  const scopeIds = useMemo(
    () => (area ? (includeSub ? [area.id, ...getDescendantIds(area.id)] : [area.id]) : []),
    [area, includeSub],
  );

  const counts = useMemo(() => {
    const set = new Set(scopeIds);
    const c: Record<ContentKind, number> = { event: 0, task: 0, document: 0, note: 0, info: 0 };
    for (const i of items) {
      if (!set.has(i.areaId)) continue;
      if (i.kind === 'task' && i.status === 'done') continue;
      c[i.kind]++;
    }
    return c;
  }, [items, scopeIds]);

  if (!area) return <Navigate to="/organizasyon" replace />;

  const hasChildren = area.childIds.length > 0;
  const s = stats.get(area.id);

  return (
    <div className={`page page--area org-${area.org}`}>
      <nav className="crumbs" aria-label="Konum">
        <Link to="/organizasyon" className="crumbs__back">
          <Icon name="chevronLeft" size={18} />
          <span>Şema</span>
        </Link>
        <ol>
          {area.path.slice(0, -1).map((id) => (
            <li key={id}>
              <Link to={`/alan/${id}`}>{id === 'hayat' ? 'HAYAT' : AREAS.get(id)!.name}</Link>
            </li>
          ))}
        </ol>
      </nav>

      <header className="area-head">
        <span className="area-head__accent" aria-hidden="true" />
        <div className="area-head__text">
          <p className="eyebrow">{area.depth === 0 ? 'Genel bakış' : ORG_LABELS[area.org]}</p>
          <h1>{area.name}</h1>
          {area.description && <p className="muted">{area.description}</p>}
          <div className="area-head__stats">
            <span>
              <strong>{s?.openTasks ?? 0}</strong> açık görev
            </span>
            <span>
              <strong>{s?.upcomingEvents ?? 0}</strong> yaklaşan etkinlik
            </span>
            {hasChildren && (
              <span>
                <strong>{area.childIds.length}</strong> alt birim
              </span>
            )}
          </div>
        </div>
      </header>

      {hasChildren && (
        <section className="subareas" aria-label="Alt birimler">
          <h2 className="section-title">Alt birimler</h2>
          <ul className="subareas__list">
            {area.childIds.map((c) => {
              const child = AREAS.get(c)!;
              const cs = stats.get(c);
              return (
                <li key={c}>
                  <Link to={`/alan/${c}`} className={`subarea org-${child.org}`}>
                    <span className="subarea__name">{child.name}</span>
                    <span className="subarea__meta">
                      {child.childIds.length > 0 && <span>{child.childIds.length} alt birim</span>}
                      {cs && cs.openTasks > 0 && <span>{cs.openTasks} görev</span>}
                    </span>
                    <Icon name="chevronRight" size={16} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="content-section">
        <div className="tabs" role="tablist" aria-label="İçerik türleri">
          {KIND_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              id={`tab-${k}`}
              aria-selected={tab === k}
              aria-controls={`panel-${k}`}
              className={`tab${tab === k ? ' is-active' : ''}`}
              onClick={() => setParams({ sekme: k }, { replace: true })}
            >
              <Icon name={KIND_ICONS[k]} size={20} />
              <span className="tab__label">{KIND_LABELS[k].plural}</span>
              {counts[k] > 0 && <span className="tab__count">{counts[k]}</span>}
            </button>
          ))}
        </div>

        {hasChildren && (
          <label className="switch">
            <input type="checkbox" checked={includeSub} onChange={(e) => setIncludeSub(e.target.checked)} />
            <span className="switch__track" aria-hidden="true" />
            <span>Alt birimlerin içeriklerini de göster</span>
          </label>
        )}

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          <ContentPanel key={tab + area.id} kind={tab} areaId={area.id} scopeIds={scopeIds} showArea={includeSub && hasChildren} />
        </div>
      </section>
    </div>
  );
}
