import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEmployee, updateEmployee, getRecommendation } from '../api';
import toast from 'react-hot-toast';
import './EmployeeDetail.css';

const DEPARTMENTS = ['Development', 'Marketing', 'HR', 'Finance', 'Design', 'Sales', 'Operations'];

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [aiRec, setAiRec] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getEmployee(id)
      .then((res) => {
        setEmployee(res.data.data);
        setForm({ ...res.data.data, skills: res.data.data.skills.join(', ') });
      })
      .catch(() => toast.error('Employee not found'));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        performanceScore: Number(form.performanceScore),
        experience: Number(form.experience),
      };
      const res = await updateEmployee(id, payload);
      setEmployee(res.data.data);
      setEditing(false);
      toast.success('Updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleAI = async () => {
    setAiLoading(true);
    setAiRec('');
    try {
      const res = await getRecommendation({ employeeId: id });
      setAiRec(res.data.recommendation);
    } catch {
      toast.error('AI service unavailable');
    } finally {
      setAiLoading(false);
    }
  };

  if (!employee) return <div className="loader">Loading employee...</div>;

  const scoreColor = employee.performanceScore >= 80 ? 'success' : employee.performanceScore >= 60 ? 'warning' : 'danger';

  return (
    <div className="fade-in">
      <button className="btn btn-secondary btn-sm back-btn" onClick={() => navigate('/employees')}>← Back</button>

      <div className="detail-grid">
        {/* Profile card */}
        <div className="card profile-card">
          <div className="profile-avatar">{employee.name.charAt(0)}</div>
          <h2>{employee.name}</h2>
          <p className="profile-email">{employee.email}</p>
          <span className="badge badge-info">{employee.department}</span>
          <div className="score-section">
            <div className="score-label-row">
              <span>Performance</span>
              <span className={`badge badge-${scoreColor}`}>{employee.performanceScore}%</span>
            </div>
            <div className="score-bar">
              <div className="score-fill" style={{ width: `${employee.performanceScore}%` }} />
            </div>
          </div>
          <div className="profile-stats">
            <div className="pstat"><div className="pstat-val">{employee.experience}</div><div className="pstat-lbl">Years Exp.</div></div>
            <div className="pstat"><div className="pstat-val">{employee.skills.length}</div><div className="pstat-lbl">Skills</div></div>
          </div>
          <div className="skills-section">
            {employee.skills.map((s) => <span className="badge badge-skill" key={s}>{s}</span>)}
          </div>
          <div className="profile-actions">
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => setEditing(true)}>Edit</button>
            <button className="btn btn-secondary" style={{ flex: 1 }} onClick={handleAI} disabled={aiLoading}>
              {aiLoading ? '⏳ Thinking...' : '✦ AI Analysis'}
            </button>
          </div>
        </div>

        {/* Right panel */}
        <div className="detail-right">
          {/* Edit form */}
          {editing && (
            <div className="card edit-card">
              <h3>Edit Employee</h3>
              <form onSubmit={handleSave}>
                <div className="form-row2">
                  <div className="form-group"><label>Name</label><input name="name" value={form.name} onChange={handleChange} required /></div>
                  <div className="form-group"><label>Email</label><input name="email" type="email" value={form.email} onChange={handleChange} required /></div>
                </div>
                <div className="form-row2">
                  <div className="form-group">
                    <label>Department</label>
                    <select name="department" value={form.department} onChange={handleChange}>
                      {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label>Experience (yrs)</label><input name="experience" type="number" value={form.experience} onChange={handleChange} min="0" /></div>
                </div>
                <div className="form-group"><label>Skills (comma-separated)</label><input name="skills" value={form.skills} onChange={handleChange} /></div>
                <div className="form-group">
                  <label>Performance Score: {form.performanceScore}</label>
                  <input name="performanceScore" type="range" min="0" max="100" value={form.performanceScore} onChange={handleChange} style={{ accentColor: 'var(--accent)', width: '100%' }} />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </form>
            </div>
          )}

          {/* AI output */}
          {(aiLoading || aiRec) && (
            <div className="card ai-card">
              <h3 className="ai-title">✦ AI Recommendation</h3>
              {aiLoading ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }} className="pulse">
                  Analyzing {employee.name}'s profile...
                </div>
              ) : (
                <div className="ai-output">{aiRec}</div>
              )}
            </div>
          )}

          {/* Info card */}
          {!editing && !aiRec && !aiLoading && (
            <div className="card info-card">
              <h3>Employee Details</h3>
              <div className="info-rows">
                {[
                  ['Full Name', employee.name],
                  ['Email', employee.email],
                  ['Department', employee.department],
                  ['Performance Score', `${employee.performanceScore}/100`],
                  ['Experience', `${employee.experience} year(s)`],
                  ['Added', new Date(employee.createdAt).toLocaleDateString()],
                ].map(([k, v]) => (
                  <div className="info-row" key={k}><span className="info-key">{k}</span><span>{v}</span></div>
                ))}
              </div>
              <div style={{ marginTop: '1.2rem' }}>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                  Click "✦ AI Analysis" to generate a promotion/training recommendation for this employee.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
