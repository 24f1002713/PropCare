import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTicket, assignTicket, updateStatus, updatePriority } from '../api/tickets';
import { getTechnicians } from '../api/users';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { ArrowLeft, UserPlus, Clock } from 'lucide-react';

const STATUS = { OPEN: 'badge-blue', ASSIGNED: 'badge-amber', IN_PROGRESS: 'badge-orange', DONE: 'badge-green' };
const PRIORITY = { LOW: 'badge-slate', MEDIUM: 'badge-blue', HIGH: 'badge-orange', URGENT: 'badge-red' };

export default function TicketDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [techs, setTechs] = useState([]);
  const [selectedTech, setSelectedTech] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTicket = () => getTicket(id).then(r => { setTicket(r.data.data); setLoading(false); }).catch(() => setLoading(false));

  useEffect(() => {
    fetchTicket();
    if (user.role === 'MANAGER') getTechnicians().then(r => setTechs(r.data.data)).catch(() => {});
  }, [id]);

  if (loading) return <div className="page"><p>Loading...</p></div>;
  if (!ticket) return <div className="page"><p>Ticket not found</p></div>;

  const handleAssign = async () => {
    if (!selectedTech) return toast.error('Select a technician');
    try {
      await assignTicket(id, selectedTech);
      toast.success('Technician assigned!');
      fetchTicket();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleStatus = async (newStatus) => {
    try {
      await updateStatus(id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      fetchTicket();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handlePriority = async (p) => {
    try {
      await updatePriority(id, p);
      toast.success('Priority updated');
      fetchTicket();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  return (
    <div className="page">
      <button onClick={() => navigate(-1)} style={{ background: 'none', color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16, fontSize: '0.9rem' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 700, flex: 1 }}>{ticket.title}</h1>
          <span className={`badge ${STATUS[ticket.status]}`}>{ticket.status.replace('_', ' ')}</span>
        </div>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>{ticket.description}</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <div><strong>Priority:</strong> <span className={`badge ${PRIORITY[ticket.priority]}`}>{ticket.priority}</span></div>
          {ticket.category && <div><strong>Category:</strong> {ticket.category}</div>}
          {ticket.building && <div><strong>Building:</strong> {ticket.building}</div>}
          {ticket.unit && <div><strong>Unit:</strong> {ticket.unit}</div>}
          <div><strong>Reported by:</strong> {ticket.creator?.name}</div>
          {ticket.assignee && <div><strong>Assigned to:</strong> {ticket.assignee.name}</div>}
        </div>

        {/* Images */}
        {ticket.images?.length > 0 && (
          <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {ticket.images.map(img => (
              <a key={img.id} href={img.url} target="_blank" rel="noreferrer" style={{ width: 80, height: 80, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Manager actions */}
      {user.role === 'MANAGER' && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 12 }}>Manager Actions</h3>

          {/* Assign */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <select value={selectedTech} onChange={e => setSelectedTech(e.target.value)} style={{ width: 'auto', flex: 1, minWidth: 150 }}>
              <option value="">Assign technician...</option>
              {techs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <button className="btn btn-primary btn-sm" onClick={handleAssign}><UserPlus size={14} /> Assign</button>
          </div>

          {/* Priority */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', alignSelf: 'center' }}>Priority:</span>
            {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map(p => (
              <button key={p} className={`btn btn-sm ${ticket.priority === p ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handlePriority(p)}>{p}</button>
            ))}
          </div>

          {/* Status */}
          {ticket.status === 'ASSIGNED' && (
            <button className="btn btn-secondary btn-sm" onClick={() => handleStatus('OPEN')}>Unassign (→ Open)</button>
          )}
        </div>
      )}

      {/* Technician actions */}
      {user.role === 'TECHNICIAN' && ticket.status !== 'DONE' && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 12 }}>Update Status</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            {ticket.status === 'ASSIGNED' && (
              <button className="btn btn-primary btn-sm" onClick={() => handleStatus('IN_PROGRESS')}>Start Work</button>
            )}
            {ticket.status === 'IN_PROGRESS' && (
              <>
                <button className="btn btn-primary btn-sm" onClick={() => handleStatus('DONE')}>Mark Complete</button>
                <button className="btn btn-secondary btn-sm" onClick={() => handleStatus('ASSIGNED')}>Reassign</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Activity Timeline */}
      <div className="card">
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 14 }}>Activity Log</h3>
        {ticket.activities?.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No activity yet</p>}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {ticket.activities?.map((a, i) => (
            <div key={a.id} style={{ display: 'flex', gap: 12, paddingBottom: 14, borderLeft: i < ticket.activities.length - 1 ? '2px solid var(--border)' : 'none', marginLeft: 6, paddingLeft: 16 }}>
              <div>
                <div style={{ fontSize: '0.85rem' }}>{a.message}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <Clock size={12} />
                  {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })} · {a.performedBy?.name}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
