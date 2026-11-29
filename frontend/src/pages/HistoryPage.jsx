import React from 'react'
import { History, RefreshCw, Eye, UploadCloud, Database, Trash2 } from 'lucide-react'

function HistoryPage({
  history,
  isLoading,
  backendHealth,
  onRefresh,
  onSelectAnalysis,
  onDeleteAnalysis,
  onNavigate,
}) {
  const safeHistory = Array.isArray(history) ? history : []
  const dbConnected = Boolean(backendHealth?.mongodb?.connected)

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <History size={19} color="#0d9488" />
              Analysis History
            </h2>
            <p className="card-subtitle">
              {dbConnected
                ? 'Loaded from MongoDB persistence.'
                : 'MongoDB is offline — displaying current in-memory server session history.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onRefresh} disabled={isLoading}>
              <RefreshCw size={16} className={isLoading ? 'spin' : ''} />
              Refresh
            </button>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('upload')}>
              <UploadCloud size={16} />
              New Analysis
            </button>
          </div>
        </div>

        {!dbConnected && (
          <div className="alert alert-warning" style={{ marginBottom: 16 }}>
            <Database size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              MongoDB is currently disabled or unreachable. History stays available while the FastAPI process runs,
              and will automatically persist to MongoDB when a local/remote MongoDB instance is active.
            </div>
          </div>
        )}

        {safeHistory.length > 0 ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Resume File</th>
                  <th>Candidate Name</th>
                  <th>ATS Score</th>
                  <th>Skills Detected</th>
                  <th>JD Match</th>
                  <th>Timestamp</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {safeHistory.map((item, idx) => (
                  <tr key={item.id || item.resume_id || idx}>
                    <td style={{ fontWeight: 600 }}>{item.file_name || 'Resume'}</td>
                    <td>{item.parsed_resume?.full_name || 'Not detected'}</td>
                    <td>
                      <span className="chip chip-purple">
                        {Math.round(item.ats_score?.overall_score || 0)} / 100
                      </span>
                    </td>
                    <td>{item.skills_analysis?.detected_skills?.length || 0} skills</td>
                    <td>
                      {item.job_match ? (
                        <span className="chip chip-green">
                          {Math.round(item.job_match.match_percentage || 0)}%
                        </span>
                      ) : (
                        <span style={{ color: '#64748b' }}>—</span>
                      )}
                    </td>
                    <td style={{ color: '#64748b' }}>
                      {item.created_at ? new Date(item.created_at).toLocaleString() : 'Current session'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                          onClick={() => onSelectAnalysis(item)}
                        >
                          <Eye size={14} />
                          Load Report
                        </button>
                        {typeof onDeleteAnalysis === 'function' && item.resume_id && (
                          <button
                            type="button"
                            className="btn btn-danger-soft"
                            style={{ padding: '6px 10px', fontSize: '0.82rem' }}
                            onClick={() => onDeleteAnalysis(item.resume_id)}
                            title="Delete this resume analysis"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">
              <History size={26} />
            </div>
            <h3>No Saved Analyses Yet</h3>
            <p>Upload and analyze your first PDF or DOCX resume to see it tracked here.</p>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('upload')}>
              Upload First Resume
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default HistoryPage
