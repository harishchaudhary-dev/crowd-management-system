import { NavLink, Outlet } from 'react-router-dom';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useTheme } from '@/lib/theme';
import { Icon } from '@/components/ui/Icon';

export function AppLayout() {
  const { logout } = useAuth();
  const { theme, toggle } = useTheme();
  const qc = useQueryClient();
  const fetching = useIsFetching() > 0;
  const today = new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__logo"><Icon name="users" size={20} /></span>
          <span>Crowd<b>IQ</b></span>
        </div>
        <nav aria-label="Main">
          <NavLink to="/" end><Icon name="grid" />Overview</NavLink>
          <NavLink to="/entries"><Icon name="list" />Crowd Entries</NavLink>
        </nav>
        <button className="nav-btn" onClick={logout}><Icon name="logout" />Log out</button>
      </aside>

      <div className="main">
        <header className="topbar">
          <span className="muted">{today}</span>
          <div className="topbar__actions">
            <button className="icon-btn" onClick={() => qc.invalidateQueries()} aria-label="Refresh data" title="Refresh data">
              <Icon name="refresh" className={fetching ? 'spin' : ''} />
            </button>
            <button className="icon-btn" onClick={toggle} aria-label="Toggle theme" title="Toggle theme">
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </button>
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
