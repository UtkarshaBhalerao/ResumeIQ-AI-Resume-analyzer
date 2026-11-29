import React from 'react'
import {
  FileText,
  Award,
  Cpu,
  Clock,
  UploadCloud,
  ArrowRight,
  Database,
  CheckCircle2,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import ScoreGauge from '../components/ScoreGauge'

function DashboardPage({ analysisData, history, backendHealth, onNavigate }) {
  const safeHistory = Array.isArray(history) ? history : []
  const totalResumes = safeHistory.length > 0 ? safeHistory.length : analysisData ? 1 : 0

  const avgScore =
    safeHistory.length > 0
      ? Math.round(
          safeHistory.reduce((acc, item) => acc + (Number(item?.ats_score?.overall_score) || 0), 0) /
            safeHistory.length
        )
      : analysisData?.ats_score?.overall_score ?? 0

  const latest = analysisData || (safeHistory.length > 0 ? safeHistory[0] : null)
  const latestScore = latest?.ats_score?.overall_score ?? 0
  const detectedSkills = latest?.skills_analysis?.detected_skills || []

  const categoryCounts = latest?.skills_analysis?.categories
    ? Object.entries(latest.skills_analysis.categories).map(([category, items]) => ({
        category: category.replace('Programming Languages', 'Languages').replace(' Technologies', ''),
        count: Array.isArray(items) ? items.length : 0,
      }))
    : []

  const dbConnected = Boolean(backendHealth?.mongodb?.connected)

  return (
    <div className="stack-lg">
      {!dbConnected && backendHealth && (
        <div className="alert alert-info">
          <Database size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Database storage is currently in session-only mode (MongoDB not connected).</strong> Resume
            analysis, ATS scoring, and job matching continue working fully in real time; history is preserved in
            memory during this server session.
          </div>
        </div>
      )}

      <div className="grid-4">
        <div className="card stat-card">
          <div>
            <div className="stat-label">Resumes Analyzed</div>
            <div className="stat-value">{totalResumes}</div>
            <div className="stat-hint">{dbConnected ? 'Stored in MongoDB' : 'Current session'}</div>
          </div>
          <div className="stat-icon icon-purple">
            <FileText size={22} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-label">Average ATS Score</div>
            <div className="stat-value">{totalResumes > 0 ? `${avgScore}%` : '—'}</div>
            <div className="stat-hint">Explainable readiness index</div>
          </div>
          <div className="stat-icon icon-emerald">
            <Award size={22} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-label">Detected Skills</div>
            <div className="stat-value">{detectedSkills.length}</div>
            <div className="stat-hint">Across technical &amp; soft domains</div>
          </div>
          <div className="stat-icon icon-indigo">
            <Cpu size={22} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-label">Latest Analysis</div>
            <div className="stat-value" style={{ fontSize: '1.15rem', marginTop: 10 }}>
              {latest?.file_name ? latest.file_name.slice(0, 20) : 'None yet'}
            </div>
            <div className="stat-hint">
              {latest ? `Score: ${Math.round(latestScore)}/100` : 'Upload a resume to begin'}
            </div>
          </div>
          <div className="stat-icon icon-amber">
            <Clock size={22} />
          </div>
        </div>
      </div>

      <div className="grid-sidebar-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Skills Overview</h2>
              <p className="card-subtitle">
                {latest
                  ? `Extracted skill distribution for ${latest.file_name}`
                  : 'Upload a resume to visualize detected skill categories'}
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('upload')}>
              <UploadCloud size={16} />
              Upload Resume
            </button>
          </div>

          {categoryCounts.length > 0 ? (
            <div style={{ width: '100%', height: 270 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryCounts} margin={{ top: 10, right: 12, left: -16, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" tick={{ fill: '#475569', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0d9488" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '32px 16px' }}>
              <p>No resume skill profile available yet. Upload a PDF or DOCX resume to populate this chart.</p>
              <button type="button" className="btn btn-secondary" onClick={() => onNavigate('upload')}>
                Go to Upload
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Latest ATS Snapshot</h2>
              <p className="card-subtitle">Estimated score based on parsed structure &amp; keywords</p>
            </div>
            {latest && (
              <button type="button" className="btn btn-secondary" onClick={() => onNavigate('ats')}>
                Details
              </button>
            )}
          </div>

          {latest ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <ScoreGauge score={latestScore} label={latest.file_name || 'Latest Resume'} />
              <div className="chip-list" style={{ justifyContent: 'center' }}>
                {(latest?.ats_score?.strengths || []).slice(0, 3).map((item, idx) => (
                  <span key={idx} className="chip chip-green">
                    <CheckCircle2 size={13} />
                    {item.length > 42 ? `${item.slice(0, 42)}...` : item}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '32px 16px' }}>
              <p>Upload your resume to see your estimated ATS score and improvement checklist.</p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Recent Activity</h2>
            <p className="card-subtitle">Most recently analyzed resumes</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('history')}>
            View All History
          </button>
        </div>

        {safeHistory.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Candidate</th>
                  <th>ATS Score</th>
                  <th>Skills Found</th>
                  <th>Analyzed At</th>
                </tr>
              </thead>
              <tbody>
                {safeHistory.slice(0, 5).map((item, idx) => (
                  <tr key={item.id || item.resume_id || idx}>
                    <td style={{ fontWeight: 600 }}>{item.file_name || 'Resume'}</td>
                    <td>{item.parsed_resume?.full_name || 'Not detected'}</td>
                    <td>
                      <span className="chip chip-purple">
                        {Math.round(item.ats_score?.overall_score || 0)} / 100
                      </span>
                    </td>
                    <td>{item.skills_analysis?.detected_skills?.length || 0}</td>
                    <td style={{ color: '#64748b' }}>
                      {item.created_at ? new Date(item.created_at).toLocaleString() : 'Just now'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state" style={{ padding: '24px 12px' }}>
            <p style={{ marginBottom: 0 }}>No recent analyses recorded yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage
