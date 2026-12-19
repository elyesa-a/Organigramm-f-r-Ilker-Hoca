import { Link } from 'react-router-dom';
import { AREAS } from '../data/orgStructure';
import type { AreaStats } from '../lib/useAreaStats';
import { Icon } from './Icon';

interface OrgNodeProps {
  id: string;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  stats: Map<string, AreaStats>;
  visible: Set<string> | null;
  highlight: Set<string> | null;
}

/** Ein Bereich im Organigramm, rekursiv mit seinen Unterbereichen. */
export function OrgNode({ id, expanded, onToggle, stats, visible, highlight }: OrgNodeProps) {
  const area = AREAS.get(id)!;
  const children = area.childIds.filter((c) => !visible || visible.has(c));
  const hasChildren = area.childIds.length > 0;
  const isOpen = hasChildren && (expanded.has(id) || (visible !== null && children.length > 0));
  const s = stats.get(id);
  const isHit = highlight?.has(id);
  const childListId = `children-${id}`;

  return (
    <li className={`onode onode--d${area.depth} org-${area.org}${isOpen ? ' is-open' : ''}${isHit ? ' is-hit' : ''}`}>
      <div className="onode__row">
        <Link to={`/alan/${id}`} className="onode__link">
          <span className="onode__name">{area.name}</span>
          <span className="onode__meta">
            {hasChildren && <span className="onode__count">{area.childIds.length} alt birim</span>}
            {s && s.openTasks > 0 && (
              <span className="chip chip--task" title="Açık görevler">
                <Icon name="task" size={13} /> {s.openTasks}
              </span>
            )}
            {s && s.upcomingEvents > 0 && (
              <span className="chip chip--event" title="Yaklaşan etkinlikler (30 gün)">
                <Icon name="event" size={13} /> {s.upcomingEvents}
              </span>
            )}
          </span>
        </Link>
        {hasChildren && (
          <button
            type="button"
            className="onode__toggle"
            aria-expanded={isOpen}
            aria-controls={childListId}
            aria-label={`${area.name} – ${isOpen ? 'daralt' : 'genişlet'}`}
            onClick={() => onToggle(id)}
          >
            <Icon name="chevronDown" size={18} />
          </button>
        )}
      </div>
      {hasChildren && isOpen && (
        <ul className="onode__children" id={childListId}>
          {children.map((c) => (
            <OrgNode key={c} id={c} expanded={expanded} onToggle={onToggle} stats={stats} visible={visible} highlight={highlight} />
          ))}
        </ul>
      )}
    </li>
  );
}
