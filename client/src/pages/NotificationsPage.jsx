import { useState, useEffect } from 'react';
import { getNotifications, markAsRead, markAllAsRead } from '../api/notifications';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  const fetch = () => getNotifications().then(r => setNotifications(r.data.data)).catch(() => {});
  useEffect(() => { fetch(); }, []);

  const handleRead = async (n) => {
    if (!n.read) {
      await markAsRead(n.id).catch(() => {});
      fetch();
    }
    if (n.link) navigate(n.link);
  };

  const handleReadAll = async () => {
    await markAllAsRead().catch(() => {});
    toast.success('All marked as read');
    fetch();
  };

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h1 className="page-title" style={{ margin: 0 }}>Notifications</h1>
        <button className="btn btn-secondary btn-sm" onClick={handleReadAll}><CheckCheck size={14} /> Read All</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {notifications.map(n => (
          <div key={n.id} onClick={() => handleRead(n)} className="card" style={{
            cursor: 'pointer', opacity: n.read ? 0.6 : 1, borderLeft: n.read ? 'none' : '3px solid var(--accent-blue)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{n.title}</div>
                <div style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginTop: 2 }}>{n.message}</div>
              </div>
              {!n.read && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-blue)', flexShrink: 0, marginTop: 6 }} />}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
              {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
            </div>
          </div>
        ))}
        {notifications.length === 0 && (
          <div className="empty-state">
            <Bell size={40} />
            <p>No notifications yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
