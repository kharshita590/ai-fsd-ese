import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEmployees, deleteEmployee, searchEmployees } from '../api';
import toast from 'react-hot-toast';
import './EmployeeList.css';

const DEPARTMENTS = ['All', 'Development', 'Marketing', 'HR', 'Finance', 'Design', 'Sales', 'Operations'];

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('All');
  const [deleting, setDeleting] = useState(null);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dept !== 'All') params.department = dept;
      if (search) params.name = search;
      const res = (dept !== 'All' || search)
        ? await searchEmployees(params)
        : await getEmployees();
      setEmployees(res.data.data);
    } catch {
      toast.error('Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmployees(); }, [dept]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEmployees();
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    setDeleting(id);
    try {
      await deleteEmployee(id);
      toast.success(`${name} deleted`);
      setEmployees((prev) => prev.filter((e) => e._id !== id));
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleting(null);
    }
  };

  const getScoreColor = (s) => (s >= 80 ? 'success' : s >= 60 ? 'warning' : 'danger');

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>Employees</h1>
          <p>{employees.length} total records</p>
        </div>
        <Link to="/employees/add" className="btn btn-primary">+ Add Employee</Link>
      </div>

      {/* Search & Filter */}
      <div className="card filter-bar">
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text" placeholder="Search by name..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
        <div className="dept-filters">
          {DEPARTMENTS.map((d) => (
            <button
              key={d}
              className={`filter-pill ${dept === d ? 'active' : ''}`}
              onClick={() => setDept(d)}
            >{d}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div className="loader" style={{ height: '200px' }}>Loading...</div>
        ) : employees.length === 0 ? (
          <div className="empty-state">
            <p>No employees found.</p>
            <Link to="/employees/add" className="btn btn-primary" style={{ marginTop: '1rem' }}>+ Add First Employee</Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Skills</th>
                  <th>Score</th>
                  <th>Exp.</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e._id}>
                    <td>
                      <div className="td-name">
                        <div className="emp-avatar sm">{e.name.charAt(0)}</div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{e.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{e.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-info">{e.department}</span></td>
                    <td>
                      <div className="skills-wrap">
                        {e.skills.slice(0, 3).map((s) => (
                          <span className="badge badge-skill" key={s}>{s}</span>
                        ))}
                        {e.skills.length > 3 && <span className="badge badge-skill">+{e.skills.length - 3}</span>}
                      </div>
                    </td>
                    <td>
                      <div className="score-cell">
                        <span className={`badge badge-${getScoreColor(e.performanceScore)}`}>{e.performanceScore}%</span>
                        <div className="score-bar" style={{ marginTop: '4px' }}>
                          <div className="score-fill" style={{ width: `${e.performanceScore}%` }} />
                        </div>
                      </div>
                    </td>
                    <td>{e.experience} yr{e.experience !== 1 ? 's' : ''}</td>
                    <td>
                      <div className="action-btns">
                        <Link to={`/employees/${e._id}`} className="btn btn-secondary btn-sm">View</Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(e._id, e.name)}
                          disabled={deleting === e._id}
                        >
                          {deleting === e._id ? '...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
