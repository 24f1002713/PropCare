import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTickets, getDashboardStats } from '../api/tickets';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, AlertTriangle, Clock, CheckCircle, Wrench } from 'lucide-react';
import TicketCard from '../components/tickets/TicketCard';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    getTickets().then(r => setTickets(r.data.data)).catch(() => {});
    if (user.role === 'MANAGER') {
      getDashboardStats().then(r => setStats(r.data.data)).catch(() => {});
    }
  }, [user]);

  const roleColor = user?.role === 'MANAGER' ? 'var(--accent-purple)' : user?.role === 'TECHNICIAN' ? 'var(--accent-green)' : 'var(--accent-blue)';
  const greeting = `Welcome, ${user.name.split(' ')[0]}`;
  const roleLabel = user.role === 'TENANT' ? 'Tenant' : user.role === 'MANAGER' ? 'Property Manager' : 'Technician';

  const statCards = stats ? [
    { label: 'Open', value: stats.open, color: 'var(--accent-blue)', icon: AlertTriangle },
    { label: 'Assigned', value: stats.assigned, color: 'var(--accent-amber)', icon: Clock },
    { label: 'In Progress', value: stats.inProgress, color: 'var(--accent-orange)', icon: Wrench },
    { label: 'Done', value: stats.done, color: 'var(--accent-green)', icon: CheckCircle },
  ] : [];

  // For tenant/tech, compute simple stats from tickets
  const myStats = !stats ? {
    total: tickets.length,
    active: tickets.filter(t => t.status !== 'DONE').length,
    urgent: tickets.filter(t => t.priority === 'URGENT' && t.status !== 'DONE').length,
  } : null;

  return (
    <div className="page">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{greeting}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{roleLabel} Dashboard</p>
      </div>

      {/* Manager stats */}
      {stats && (
        <div className="grid-stats">
          {statCards.map(({ label, value, color, icon: Icon }) => (
            <div key={label} className="stat-card">
              <Icon size={20} style={{ color, marginBottom: 4 }} />
              <div className="stat-value" style={{ color }}>{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tenant / Tech stats */}
      {myStats && (
        <div className="grid-stats">
          <div className="stat-card">
            <div className="stat-value" style={{ color: roleColor }}>{myStats.total}</div>
            <div className="stat-label">{user.role === 'TENANT' ? 'My Tickets' : 'Assigned Tasks'}</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>{myStats.active}</div>
            <div className="stat-label">Active</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--accent-red)' }}>{myStats.urgent}</div>
            <div className="stat-label">Urgent</div>
          </div>
        </div>
      )}

      {/* Quick action for tenant */}
      {user.role === 'TENANT' && (
        <button className="btn btn-primary" onClick={() => navigate('/tickets/new')} style={{ marginBottom: 20 }}>
          <PlusCircle size={18} /> Report an Issue
        </button>
      )}

      <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 12 }}>
        {user.role === 'TENANT' ? 'Recent Tickets' : user.role === 'TECHNICIAN' ? 'Your Tasks' : 'Recent Tickets'}
      </h2>

      <div className="ticket-list">
        {tickets.slice(0, 5).map(ticket => (
          <TicketCard key={ticket.id} ticket={ticket} onClick={() => navigate(`/tickets/${ticket.id}`)} />
        ))}
        {tickets.length === 0 && (
          <div className="empty-state"><p>No tickets yet</p></div>
        )}
      </div>
    </div>
  );
}
