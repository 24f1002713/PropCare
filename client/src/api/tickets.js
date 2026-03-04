import api from './axios';

export const getTickets = (params) => api.get('/tickets', { params });
export const getTicket = (id) => api.get(`/tickets/${id}`);
export const createTicket = (formData) => api.post('/tickets', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const assignTicket = (id, assigneeId) => api.patch(`/tickets/${id}/assign`, { assigneeId });
export const updateStatus = (id, status) => api.patch(`/tickets/${id}/status`, { status });
export const updatePriority = (id, priority) => api.patch(`/tickets/${id}/priority`, { priority });
export const getDashboardStats = () => api.get('/tickets/dashboard/stats');
