import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getEmployees } from '../api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    getEmployees()
      .then((res) => setEmployees(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const avgScore = employees.length
    ? (employees.reduce((s, e) => s + e.performanceScore, 0) / employees.length).toFixed(1)
    : 0;

  const topPerformers = employees.filter((e) => e.performanceScore >= 80).length;
  const departments = [...new Set(employees.map((e) => e.department))].length;

  const deptMap = employees.reduce((acc, e) => {
    acc[e.department] = (acc[e.department] || 0) + 1;
    return acc;
  }, {});

  const recent = [...employees].slice(0, 5);

  const getScoreClass = (s) => (s >= 80 ? 'success' : s >= 60 ? 'warning' : 'danger');

  if (loading) return <div className="loader">Loading dashboard...</div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <Link to="/employees/add" className="btn btn-primary">+ Add Employee</Link>
      </div>

      {/* Stats */}
      <div className="grid-4 stats-row">
        {[
          { label: 'Total Employees', value: employees.length, icon: '👥', color: 'accent' },
          { label: 'Avg. Score', value: `${avgScore}%`, icon: '📊', color: 'accent2' },
          { label: 'Top Performers', value: topPerformers, icon: '🌟', color: 'success' },
          { label: 'Departments', value: departments, icon: '🏢', color: 'warning' },
        ].map((s) => (
          <div className={`card stat-card stat-${s.color}`} key={s.label}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-grid">
        {/* Department breakdown */}
        <div className="card">
          <h3 className="section-title">By Department</h3>
          <div className="dept-list">
            {Object.entries(deptMap).map(([dept, count]) => (
              <div className="dept-row" key={dept}>
                <span>{dept}</span>
                <div className="dept-bar-wrap">
                  <div className="dept-bar" style={{ width: `${(count / employees.length) * 100}%` }} />
                </div>
                <span className="dept-count">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent employees */}
        <div className="card">
          <h3 className="section-title">Recent Employees</h3>
          <div className="recent-list">
            {recent.map((e) => (
              <Link to={`/employees/${e._id}`} className="recent-row" key={e._id}>
                <div className="emp-avatar">{e.name.charAt(0)}</div>
                <div className="emp-info">
                  <div className="emp-name">{e.name}</div>
                  <div className="emp-dept">{e.department}</div>
                </div>
                <span className={`badge badge-${getScoreClass(e.performanceScore)}`}>{e.performanceScore}%</span>
              </Link>
            ))}
          </div>
          <Link to="/employees" className="btn btn-secondary w-full" style={{ marginTop: '1rem', justifyContent: 'center' }}>
            View All →
          </Link>
        </div>
      </div>

      {/* Quick actions */}
      <div className="card quick-actions">
        <h3 className="section-title">Quick Actions</h3>
        <div className="actions-grid">
          {[
            { to: '/employees/add', label: 'Add Employee', icon: '➕' },
            { to: '/employees', label: 'View All', icon: '📋' },
            { to: '/ai', label: 'AI Rankings', icon: '✦' },
            { to: '/ai', label: 'Get Recommendations', icon: '🤖' },
          ].map((a) => (
            <Link to={a.to} className="action-tile" key={a.label}>
              <div className="action-icon">{a.icon}</div>
              <div className="action-label">{a.label}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
