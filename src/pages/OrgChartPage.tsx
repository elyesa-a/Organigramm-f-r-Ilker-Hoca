import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { OrgNode } from '../components/OrgNode';
import { AREAS, ORG_IDS, ROOT_ID } from '../data/orgStructure';
import { normalize } from '../lib/text';
import { useAreaStats } from '../lib/useAreaStats';
import { useExpanded } from '../lib/useExpanded';

const ALL_PARENTS = [...AREAS.values()].filter((a) => a.childIds.length > 0).map((a) => a.id);

export function OrgChartPage() {
  const { expanded, setExpanded, toggle } = useExpanded([...ORG_IDS]);
  const stats = useAreaStats();
  const [query, setQuery] = useState('');
  const root = AREAS.get(ROOT_ID)!;

  // Suche: Treffer + alle Vorfahren sichtbar machen
  const { visible, hits } = useMemo(() => {
    const q = normalize(query);
    if (!q) return { visible: null, hits: null };
    const hitSet = new Set<string>();
    const vis = new Set<string>();
    for (const a of AREAS.values()) {
      if (a.depth > 0 && normalize(a.name).includes(q)) {
        hitSet.add(a.id);
        a.path.forEach((p) => vis.add(p));
      }
    }
    return { visible: vis, hits: hitSet };
  }, [query]);

  const allOpen = ALL_PARENTS.every((id) => expanded.has(id));
  const totalAreas = AREAS.size - 1;

  return (
    <div className="page page--org">
      <header className="page-head">
        <div>
          <p className="eyebrow">Yapı</p>
          <h1>Organizasyon Şeması</h1>
          <p className="muted">{totalAreas} sorumluluk alanı · ayrıntılar için bir alana dokunun</p>
        </div>
        <div className="org-tools">
          <label className="search">
            <Icon name="search" size={18} />
            <input
              type="search"
              placeholder="Alan ara…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Alan ara"
            />
          </label>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => setExpanded(allOpen ? new Set() : new Set(ALL_PARENTS))}
          >
            <Icon name={allOpen ? 'collapse' : 'expand'} size={18} />
            <span>{allOpen ? 'Tümünü daralt' : 'Tümünü genişlet'}</span>
          </button>
        </div>
      </header>

      <div className="orgchart">
        <Link to={`/alan/${ROOT_ID}`} className="orgchart__root">
          <span className="orgchart__root-mark">H</span>
          <span>
            <strong>{root.name}</strong>
            <span className="muted">Genel bakış</span>
          </span>
        </Link>
        <div className="orgchart__connector" aria-hidden="true" />

        {visible && hits && hits.size === 0 && <p className="empty">“{query}” için sonuç bulunamadı.</p>}

        <div className="orgchart__orgs">
          {ORG_IDS.filter((id) => !visible || visible.has(id)).map((orgId) => {
            const org = AREAS.get(orgId)!;
            const isOpen = expanded.has(orgId) || visible !== null;
            const s = stats.get(orgId);
            const children = org.childIds.filter((c) => !visible || visible.has(c));
            return (
              <section key={orgId} className={`orgpanel org-${orgId}${isOpen ? ' is-open' : ''}`} aria-label={org.name}>
                <div className="orgpanel__head">
                  <Link to={`/alan/${orgId}`} className="orgpanel__title">
                    <span className="orgpanel__dot" />
                    <span>
                      <strong>{org.name}</strong>
                      <span className="orgpanel__sub">
                        {org.childIds.length} alan
                        {s && s.openTasks > 0 && ` · ${s.openTasks} açık görev`}
                        {s && s.upcomingEvents > 0 && ` · ${s.upcomingEvents} etkinlik`}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="onode__toggle onode__toggle--panel"
                    aria-expanded={isOpen}
                    aria-label={`${org.name} – ${isOpen ? 'daralt' : 'genişlet'}`}
                    onClick={() => toggle(orgId)}
                  >
                    <Icon name="chevronDown" size={20} />
                  </button>
                </div>
                {isOpen && (
                  <ul className="orgpanel__list">
                    {children.map((c) => (
                      <OrgNode key={c} id={c} expanded={expanded} onToggle={toggle} stats={stats} visible={visible} highlight={hits} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
