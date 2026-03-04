import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTickets } from '../api/tickets';
import TicketCard from '../components/tickets/TicketCard';

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const params = {};
    if (status) params.status = status;
    if (priority) params.priority = priority;
    getTickets(params).then(r => setTickets(r.data.data)).catch(() => {});
  }, [status, priority]);

  return (
    <div className="page">
      <h1 className="page-title">Tickets</h1>
      <div className="filters">
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="">All Priority</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
      </div>
      <div className="ticket-list">
        {tickets.map(ticket => (
          <TicketCard key={ticket.id} ticket={ticket} onClick={() => navigate(`/tickets/${ticket.id}`)} />
        ))}
        {tickets.length === 0 && (
          <div className="empty-state"><p>No tickets found</p></div>
        )}
      </div>
    </div>
  );
}
