import { useState, useEffect } from 'react';
import { getEmployees, getRecommendation, rankEmployees } from '../api';
import toast from 'react-hot-toast';
import './AIRecommendations.css';

export default function AIRecommendations() {
  const [employees, setEmployees] = useState([]);
  const [selected, setSelected] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [rankData, setRankData] = useState(null);
  const [recLoading, setRecLoading] = useState(false);
  const [rankLoading, setRankLoading] = useState(false);

  useEffect(() => {
    getEmployees()
      .then((res) => setEmployees(res.data.data))
      .catch(console.error);
  }, []);

  const handleRecommend = async () => {
    if (!selected) return toast.error('Select an employee');
    setRecLoading(true);
    setRecommendation('');
    try {
      const res = await getRecommendation({ employeeId: selected });
      setRecommendation(res.data.recommendation);
    } catch {
      toast.error('AI service error');
    } finally {
      setRecLoading(false);
    }
  };

  const handleRank = async () => {
    setRankLoading(true);
    setRankData(null);
    try {
      const res = await rankEmployees();
      setRankData(res.data);
    } catch {
      toast.error('Ranking failed');
    } finally {
      setRankLoading(false);
    }
  };

  const getScoreColor = (s) => (s >= 80 ? 'success' : s >= 60 ? 'warning' : 'danger');

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>✦ AI Insights</h1>
          <p>Powered by OpenRouter AI · Promotion & Training recommendations</p>
        </div>
      </div>

      <div className="ai-grid">
        {/* Individual Recommendation */}
        <div className="card">
          <h3 className="section-title">Individual Recommendation</h3>
          <div className="form-group">
            <label>Select Employee</label>
            <select value={selected} onChange={(e) => setSelected(e.target.value)}>
              <option value="">-- Choose employee --</option>
              {employees.map((e) => (
                <option key={e._id} value={e._id}>
                  {e.name} · {e.department} · Score: {e.performanceScore}%
                </option>
              ))}
            </select>
          </div>
          <button
            className="btn btn-primary"
            onClick={handleRecommend}
            disabled={recLoading || !selected}
          >
            {recLoading ? '⏳ Generating...' : '✦ Generate Recommendation'}
          </button>

          {recLoading && (
            <div className="ai-thinking pulse">
              Analyzing employee data with AI...
            </div>
          )}

          {recommendation && (
            <div style={{ marginTop: '1.2rem' }}>
              <div className="rec-header">
                <span className="rec-tag">AI Output</span>
                <span className="rec-emp">
                  {employees.find((e) => e._id === selected)?.name}
                </span>
              </div>
              <div className="ai-output">{recommendation}</div>
            </div>
          )}
        </div>

        {/* Team Ranking */}
        <div className="card">
          <h3 className="section-title">Team AI Ranking</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Rank all employees and get AI-powered team analysis with promotion candidates.
          </p>
          <button
            className="btn btn-primary"
            onClick={handleRank}
            disabled={rankLoading}
          >
            {rankLoading ? '⏳ Ranking...' : '✦ Rank All Employees'}
          </button>

          {rankLoading && (
            <div className="ai-thinking pulse">Fetching and analyzing all employee data...</div>
          )}

          {rankData && (
            <div style={{ marginTop: '1.2rem' }}>
              {/* Ranked list */}
              <div className="rank-list">
                {rankData.rankedEmployees.map((e, i) => (
                  <div className="rank-row" key={e._id}>
                    <div className={`rank-num ${i < 3 ? 'rank-top' : ''}`}>#{i + 1}</div>
                    <div className="rank-info">
                      <div className="rank-name">{e.name}</div>
                      <div className="rank-dept">{e.department}</div>
                    </div>
                    <span className={`badge badge-${getScoreColor(e.performanceScore)}`}>
                      {e.performanceScore}%
                    </span>
                  </div>
                ))}
              </div>

              {/* AI Analysis */}
              {rankData.aiAnalysis && (
                <div style={{ marginTop: '1.2rem' }}>
                  <div className="rec-header">
                    <span className="rec-tag">AI Team Analysis</span>
                  </div>
                  <div className="ai-output">{rankData.aiAnalysis}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="card legend-card">
        <h3 className="section-title">Score Legend</h3>
        <div className="legend-row">
          {[
            { color: 'success', label: '80–100 · Excellent · Promotion Candidate' },
            { color: 'warning', label: '60–79 · Good · Training Suggested' },
            { color: 'danger', label: '0–59 · Needs Improvement · Urgent Attention' },
          ].map(({ color, label }) => (
            <div className="legend-item" key={color}>
              <span className={`badge badge-${color}`}>{color === 'success' ? '80+' : color === 'warning' ? '60+' : '<60'}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
