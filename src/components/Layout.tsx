import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Icon, type IconName } from './Icon';

const NAV: { to: string; label: string; short: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Ana Sayfa', short: 'Ana Sayfa', icon: 'home', end: true },
  { to: '/organizasyon', label: 'Organizasyon Şeması', short: 'Şema', icon: 'org' },
  { to: '/takvim', label: 'Takvim', short: 'Takvim', icon: 'calendar' },
  { to: '/yonetim', label: 'Yönetim', short: 'Yönetim', icon: 'settings' },
];

export function Layout() {
  const { userId, signOut } = useAuth();
  const { users } = useData();
  const user = users.find((u) => u.id === userId);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const isOrgActive = location.pathname.startsWith('/alan');

  return (
    <div className="app">
      <a className="skip-link" href="#main">İçeriğe geç</a>
      <header className="topbar">
        <div className="topbar__inner">
          <NavLink to="/" className="brand" aria-label="HAYAT – Ana Sayfa">
            <span className="brand__mark">H</span>
            <span className="brand__text">
              <span className="brand__name">HAYAT</span>
              <span className="brand__sub">İlker Hocam</span>
            </span>
          </NavLink>

          <nav className="topnav" aria-label="Ana gezinme">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  'topnav__link' + (isActive || (n.to === '/organizasyon' && isOrgActive) ? ' is-active' : '')
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="usermenu">
            <button
              type="button"
              className="usermenu__btn"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className={`avatar avatar--${user?.role ?? 'owner'}`}>{user?.initials ?? '?'}</span>
              <span className="usermenu__name">{user?.name}</span>
              <Icon name="chevronDown" size={16} />
            </button>
            {menuOpen && (
              <>
                <div className="usermenu__backdrop" onClick={() => setMenuOpen(false)} />
                <div className="usermenu__panel" role="menu">
                  <div className="usermenu__head">
                    <strong>{user?.name}</strong>
                    <span>{user?.title}</span>
                  </div>
                  <button type="button" role="menuitem" className="usermenu__item" onClick={() => void signOut()}>
                    <Icon name="logout" size={18} /> Kullanıcı değiştir
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="main">
        <Outlet />
      </main>

      <nav className="tabbar" aria-label="Ana gezinme">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              'tabbar__link' + (isActive || (n.to === '/organizasyon' && isOrgActive) ? ' is-active' : '')
            }
          >
            <Icon name={n.icon} size={22} />
            <span>{n.short}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
