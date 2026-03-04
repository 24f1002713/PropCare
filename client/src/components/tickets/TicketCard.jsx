const STATUS_MAP = {
  OPEN: { label: 'Open', cls: 'badge-blue' },
  ASSIGNED: { label: 'Assigned', cls: 'badge-amber' },
  IN_PROGRESS: { label: 'In Progress', cls: 'badge-orange' },
  DONE: { label: 'Done', cls: 'badge-green' },
};

const PRIORITY_MAP = {
  LOW: { label: 'Low', cls: 'badge-slate' },
  MEDIUM: { label: 'Medium', cls: 'badge-blue' },
  HIGH: { label: 'High', cls: 'badge-orange' },
  URGENT: { label: 'Urgent', cls: 'badge-red' },
};

export default function TicketCard({ ticket, onClick }) {
  const s = STATUS_MAP[ticket.status] || {};
  const p = PRIORITY_MAP[ticket.priority] || {};

  return (
    <div className="card" onClick={onClick} style={{ cursor: 'pointer', transition: 'border-color 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, flex: 1 }}>{ticket.title}</h3>
        <span className={`badge ${s.cls}`}>{s.label}</span>
      </div>
      <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {ticket.description}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <span className={`badge ${p.cls}`}>{p.label}</span>
        {ticket.category && <span>📁 {ticket.category}</span>}
        {ticket.building && <span>🏢 {ticket.building}</span>}
        {ticket.unit && <span>🚪 {ticket.unit}</span>}
        {ticket.assignee && <span>👤 {ticket.assignee.name}</span>}
      </div>
    </div>
  );
}
