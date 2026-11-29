import React, { useState } from 'react'
import {
  Sparkles,
  FileWarning,
  Layers,
  FolderGit2,
  FileEdit,
  Briefcase,
  RefreshCw,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import EmptyResumeState from '../components/EmptyResumeState'
import { getRecommendations, extractErrorMessage } from '../services/api'

function RecommendationsPage({ analysisData, jobDescription, onRecommendationsUpdated, onNavigate }) {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  if (!analysisData?.recommendations) {
    return (
      <EmptyResumeState
        title="No AI Recommendations Generated Yet"
        description="Upload your resume to get tailored bullet-point rewrites, missing section alerts, project ideas, summary coaching, and role matches."
        onUploadClick={() => onNavigate('upload')}
      />
    )
  }

  const recs = analysisData.recommendations
  const weakBullets = recs.weak_bullet_improvements || []
  const missingSections = recs.missing_sections || []
  const relevantSkills = recs.relevant_skills || []
  const suggestedProjects = recs.suggested_projects || []
  const summaryTips = recs.summary_improvements || []
  const suitableRoles = recs.suitable_job_roles || []

  const handleRegenerate = async () => {
    setErrorMsg('')
    setIsRefreshing(true)
    try {
      const updated = await getRecommendations({
        resumeId: analysisData.resume_id,
        resumeText: analysisData.raw_text,
        jobDescription: jobDescription || '',
        fileName: analysisData.file_name,
      })
      if (typeof onRecommendationsUpdated === 'function') {
        onRecommendationsUpdated(updated.recommendations)
      }
    } catch (error) {
      setErrorMsg(extractErrorMessage(error, 'Could not refresh recommendations.'))
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Sparkles size={19} color="#0d9488" />
              Tailored AI Recommendations for {analysisData.file_name}
            </h2>
            <p className="card-subtitle">
              Generated directly from your parsed resume text, bullet phrasing, section structure, and detected skills.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleRegenerate} disabled={isRefreshing}>
            {isRefreshing ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
            Refresh Suggestions
          </button>
        </div>

        {errorMsg && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>{errorMsg}</div>
          </div>
        )}

        <div className="grid-2" style={{ marginTop: 12 }}>
          <div style={{ padding: 16, borderRadius: 12, background: '#f0fdfa', border: '1px solid #99f6e4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#115e59', marginBottom: 10 }}>
              <Briefcase size={17} />
              Suitable Job Roles Based on Your Profile
            </div>
            <div className="chip-list">
              {suitableRoles.length > 0 ? (
                suitableRoles.map((role) => (
                  <span key={role.role || role} className="chip chip-purple">
                    {role.role || role} {role.fit_score ? `(${role.fit_score}% fit)` : ''}
                  </span>
                ))
              ) : (
                <span style={{ color: '#64748b', fontSize: '0.88rem' }}>Add technical skills to match target roles.</span>
              )}
            </div>
          </div>

          <div style={{ padding: 16, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
              <Layers size={17} color="#0d9488" />
              Missing Resume Sections
            </div>
            {missingSections.length > 0 ? (
              <div className="chip-list">
                {missingSections.map((sec) => (
                  <span key={sec} className="chip chip-red">
                    Missing: {sec}
                  </span>
                ))}
              </div>
            ) : (
              <span className="chip chip-green">All essential resume sections detected!</span>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <FileWarning size={18} color="#f59e0b" />
              Weak Bullet Point Improvements ({weakBullets.length})
            </h3>
            <p className="card-subtitle">Action-verb + quantified-impact guidance for lines detected in your resume</p>
          </div>
        </div>

        {weakBullets.length > 0 ? (
          <div className="stack-md">
            {weakBullets.map((item, idx) => (
              <div key={idx} style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.84rem', color: '#991b1b', marginBottom: 6 }}>
                  <strong>Detected line:</strong> &ldquo;{item.original}&rdquo;
                </div>
                <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: 6 }}>
                  <strong>Issue:</strong> {item.issue}
                </div>
                <div style={{ fontSize: '0.88rem', color: '#065f46', fontWeight: 500 }}>
                  <strong>How to strengthen:</strong> {item.suggestion}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#065f46', fontSize: '0.9rem' }}>
            Your action bullets already use strong verbs or quantified outcomes—great work!
          </p>
        )}
      </div>

      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <FileEdit size={18} color="#0d9488" />
              Professional Summary Coaching
            </h3>
          </div>
          <ul className="clean-list">
            {summaryTips.map((tip, idx) => (
              <li key={idx}>
                <span style={{ color: '#0d9488', fontWeight: 700 }}>•</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Relevant Skills to Prioritize</h3>
          </div>
          <div className="chip-list">
            {relevantSkills.length > 0 ? (
              relevantSkills.map((skill) => (
                <span key={skill} className="chip chip-amber">
                  + {skill}
                </span>
              ))
            ) : (
              <span className="chip chip-green">Strong alignment across core skills.</span>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <FolderGit2 size={18} color="#0d9488" />
              Suggested Portfolio Projects
            </h3>
          </div>
          <ul className="clean-list">
            {suggestedProjects.map((proj, idx) => (
              <li key={idx}>
                <span style={{ color: '#0d9488', fontWeight: 700 }}>→</span>
                <span>{proj}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default RecommendationsPage
