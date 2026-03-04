import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTicket } from '../api/tickets';
import toast from 'react-hot-toast';
import { Upload, X, Send } from 'lucide-react';

const CATEGORIES = ['Plumbing', 'Electrical', 'HVAC', 'General', 'Painting', 'Carpentry', 'Appliance'];

export default function NewTicketPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '', unit: '', building: '', priority: 'MEDIUM' });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files || []);
    if (files.length + selected.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }
    setFiles([...files, ...selected]);
  };

  const removeFile = (i) => setFiles(files.filter((_, idx) => idx !== i));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      files.forEach(f => fd.append('images', f));
      await createTicket(fd);
      toast.success('Ticket submitted!');
      navigate('/tickets');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1 className="page-title">Report an Issue</h1>
      <form onSubmit={submit}>
        <div className="card">
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input value={form.title} onChange={set('title')} placeholder="Brief issue summary" required />
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea value={form.description} onChange={set('description')} placeholder="Describe the issue in detail..." required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select value={form.category} onChange={set('category')}>
                <option value="">Select...</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select value={form.priority} onChange={set('priority')}>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Building</label>
              <input value={form.building} onChange={set('building')} placeholder="e.g. Sunrise Towers" />
            </div>
            <div className="form-group">
              <label className="form-label">Unit / Apt</label>
              <input value={form.unit} onChange={set('unit')} placeholder="e.g. Apt 301" />
            </div>
          </div>

          {/* File upload */}
          <div className="form-group">
            <label className="form-label">Photos (max 5)</label>
            <label style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', border: '1px dashed var(--border)',
              borderRadius: 'var(--radius)', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem',
            }}>
              <Upload size={18} /> Click to upload images
              <input type="file" accept="image/*" multiple hidden onChange={handleFiles} />
            </label>
            {files.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {files.map((f, i) => (
                  <div key={i} style={{ position: 'relative', width: 64, height: 64, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                    <img src={URL.createObjectURL(f)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button type="button" onClick={() => removeFile(i)}
                      style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(0,0,0,0.6)', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 8 }}>
            <Send size={16} /> {loading ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </div>
      </form>
    </div>
  );
}
