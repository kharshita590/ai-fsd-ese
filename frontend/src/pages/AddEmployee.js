import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addEmployee } from '../api';
import toast from 'react-hot-toast';
import './AddEmployee.css';

const DEPARTMENTS = ['Development', 'Marketing', 'HR', 'Finance', 'Design', 'Sales', 'Operations'];

export default function AddEmployee() {
  const [form, setForm] = useState({
    name: '', email: '', department: 'Development',
    skills: '', performanceScore: '', experience: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        performanceScore: Number(form.performanceScore),
        experience: Number(form.experience),
      };
      await addEmployee(payload);
      toast.success('Employee added successfully!');
      navigate('/employees');
    } catch (err) {
      const msg = err.response?.data?.message
        || err.response?.data?.errors?.[0]?.msg
        || 'Failed to add employee';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>Add Employee</h1>
          <p>Register a new team member</p>
        </div>
      </div>
      <div className="card add-card">
        <form onSubmit={handleSubmit} className="add-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Aman Verma" required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="aman@gmail.com" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Department *</label>
              <select name="department" value={form.department} onChange={handleChange}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Years of Experience *</label>
              <input type="number" name="experience" value={form.experience} onChange={handleChange} placeholder="3" min="0" required />
            </div>
          </div>
          <div className="form-group">
            <label>Skills * <span className="hint">(comma-separated)</span></label>
            <input
              type="text" name="skills" value={form.skills}
              onChange={handleChange} placeholder="React, Node.js, MongoDB"
              required
            />
          </div>
          <div className="form-group">
            <label>Performance Score * <span className="hint">(0 – 100)</span></label>
            <div className="score-input-wrap">
              <input
                type="range" name="performanceScore" min="0" max="100"
                value={form.performanceScore || 50}
                onChange={handleChange}
                className="score-slider"
              />
              <input
                type="number" name="performanceScore" min="0" max="100"
                value={form.performanceScore}
                onChange={handleChange}
                className="score-num"
                placeholder="85" required
              />
            </div>
            <div className="score-preview">
              <div className="score-bar" style={{ marginTop: '0.4rem' }}>
                <div className="score-fill" style={{ width: `${form.performanceScore || 0}%` }} />
              </div>
            </div>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/employees')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
