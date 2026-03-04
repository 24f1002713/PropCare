import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getNotifications } from '../../api/notifications';
import { LayoutDashboard, Ticket, PlusCircle, Bell, LogOut, User, Menu, X } from 'lucide-react';

const NAV_ITEMS = {
  TENANT: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/tickets', icon: Ticket, label: 'My Tickets' },
    { to: '/tickets/new', icon: PlusCircle, label: 'New Ticket' },
    { to: '/notifications', icon: Bell, label: 'Alerts' },
  ],
  MANAGER: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/tickets', icon: Ticket, label: 'All Tickets' },
    { to: '/notifications', icon: Bell, label: 'Alerts' },
  ],
  TECHNICIAN: [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/tickets', icon: Ticket, label: 'My Tasks' },
    { to: '/notifications', icon: Bell, label: 'Alerts' },
  ],
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = NAV_ITEMS[user?.role] || [];

  useEffect(() => {
    const fetch = () => getNotifications().then(r => {
      setUnread(r.data.data.filter(n => !n.read).length);
    }).catch(() => {});
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  const roleColor = user?.role === 'MANAGER' ? 'var(--accent-purple)' : user?.role === 'TECHNICIAN' ? 'var(--accent-green)' : 'var(--accent-blue)';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop sidebar */}
      <aside className="sidebar" style={{
        width: 220, background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50
      }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: roleColor }}>🏠 PropCare</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{user?.role}</div>
        </div>
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                borderRadius: 'var(--radius)', color: isActive ? roleColor : 'var(--text-secondary)',
                background: isActive ? `${roleColor}15` : 'transparent', fontWeight: isActive ? 600 : 400,
                fontSize: '0.9rem', textDecoration: 'none', position: 'relative',
              })}
            >
              <Icon size={18} />
              {label}
              {label === 'Alerts' && unread > 0 && (
                <span style={{
                  position: 'absolute', right: 10, background: 'var(--accent-red)',
                  color: '#fff', fontSize: '0.7rem', fontWeight: 700, borderRadius: 10,
                  padding: '1px 6px', minWidth: 18, textAlign: 'center',
                }}>{unread}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', fontSize: '0.85rem' }}>
            <User size={16} />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</span>
          </div>
          <button onClick={logout} style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', width: '100%',
            background: 'none', color: 'var(--accent-red)', fontSize: '0.85rem', borderRadius: 'var(--radius)',
          }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="mobile-header" style={{
        display: 'none', position: 'fixed', top: 0, left: 0, right: 0, height: 56,
        background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)',
        alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', zIndex: 50,
      }}>
        <span style={{ fontWeight: 700, color: roleColor }}>🏠 PropCare</span>
        <button onClick={() => setMobileOpen(!mobileOpen)} style={{ background: 'none', color: 'var(--text-primary)' }}>
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile menu overlay */}
      {mobileOpen && (
        <div className="mobile-overlay" style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 49
        }} onClick={() => setMobileOpen(false)} />
      )}
      {mobileOpen && (
        <div style={{
          position: 'fixed', top: 56, left: 0, right: 0, background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border)', zIndex: 50, padding: '8px',
        }}>
          {items.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setMobileOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10, padding: '12px', borderRadius: 'var(--radius)',
                color: isActive ? roleColor : 'var(--text-secondary)', background: isActive ? `${roleColor}15` : 'transparent',
                fontWeight: isActive ? 600 : 400, textDecoration: 'none',
              })}
            >
              <Icon size={18} />{label}
              {label === 'Alerts' && unread > 0 && (
                <span style={{ background: 'var(--accent-red)', color: '#fff', fontSize: '0.7rem', fontWeight: 700, borderRadius: 10, padding: '1px 6px' }}>{unread}</span>
              )}
            </NavLink>
          ))}
          <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px', width: '100%', background: 'none', color: 'var(--accent-red)' }}>
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      )}

      {/* Main content */}
      <main style={{ flex: 1, marginLeft: 220 }}>
        <Outlet />
      </main>

      <style>{`
        @media (max-width: 768px) {
          .sidebar { display: none !important; }
          .mobile-header { display: flex !important; }
          main { margin-left: 0 !important; margin-top: 56px; }
        }
      `}</style>
    </div>
  );
}
