import React from 'react'
import { Cpu, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import EmptyResumeState from '../components/EmptyResumeState'

const PIE_COLORS = ['#0d9488', '#0284c7', '#14b8a6', '#10b981', '#f59e0b', '#06b6d4', '#64748b']

function SkillsPage({ analysisData, onNavigate }) {
  if (!analysisData?.skills_analysis) {
    return (
      <EmptyResumeState
        title="No Skills Analysis Available"
        description="Upload a resume first to detect programming languages, frameworks, databases, tools, soft skills, and skill gaps."
        onUploadClick={() => onNavigate('upload')}
      />
    )
  }

  const skills = analysisData.skills_analysis
  const categories = skills.categories || {}
  const detected = skills.detected_skills || []
  const missing = skills.missing_skills || []
  const skillsToImprove = skills.skills_to_improve || []

  const pieData = Object.entries(categories)
    .map(([name, items]) => ({
      name,
      value: Array.isArray(items) ? items.length : 0,
    }))
    .filter((d) => d.value > 0)

  return (
    <div className="stack-lg">
      <div className="grid-3">
        <div className="card stat-card">
          <div>
            <div className="stat-label">Detected Skills</div>
            <div className="stat-value">{detected.length}</div>
            <div className="stat-hint">Verified in your resume text</div>
          </div>
          <div className="stat-icon icon-purple">
            <Cpu size={22} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-label">Recommended Additions</div>
            <div className="stat-value">{missing.length}</div>
            <div className="stat-hint">High-value complementary skills</div>
          </div>
          <div className="stat-icon icon-amber">
            <AlertCircle size={22} />
          </div>
        </div>

        <div className="card stat-card">
          <div>
            <div className="stat-label">Primary Domain Focus</div>
            <div className="stat-value" style={{ fontSize: '1.15rem', marginTop: 10 }}>
              {skills.inferred_domain || 'Software Engineering'}
            </div>
            <div className="stat-hint">Inferred from skill distribution</div>
          </div>
          <div className="stat-icon icon-emerald">
            <TrendingUp size={22} />
          </div>
        </div>
      </div>

      <div className="grid-sidebar-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Skill Categories Breakdown</h2>
              <p className="card-subtitle">All recognized skills grouped by technical &amp; soft category</p>
            </div>
          </div>

          <div className="stack-md">
            {Object.entries(categories).map(([categoryName, items]) => (
              <div key={categoryName} style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong style={{ color: '#0f172a', fontSize: '0.92rem' }}>{categoryName}</strong>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0d9488' }}>
                    {Array.isArray(items) ? items.length : 0} found
                  </span>
                </div>
                <div className="chip-list">
                  {Array.isArray(items) && items.length > 0 ? (
                    items.map((skill) => (
                      <span key={skill} className="chip chip-purple">
                        <CheckCircle2 size={12} />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: '0.83rem', color: '#64748b' }}>None detected in this category</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="stack-lg">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Skill Mix Chart</h3>
            </div>
            {pieData.length > 0 ? (
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p style={{ color: '#64748b' }}>Not enough skills detected to render distribution chart.</p>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Missing &amp; High-Impact Skills to Add</h3>
                <p className="card-subtitle">Based on your inferred profile ({skills.inferred_domain})</p>
              </div>
            </div>
            <div className="chip-list" style={{ marginBottom: 16 }}>
              {missing.length > 0 ? (
                missing.map((skill) => (
                  <span key={skill} className="chip chip-amber">
                    + {skill}
                  </span>
                ))
              ) : (
                <span className="chip chip-green">Great coverage across core skills!</span>
              )}
            </div>

            {skillsToImprove.length > 0 && (
              <>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 8 }}>
                  RECOMMENDED FOCUS AREAS
                </div>
                <ul className="clean-list">
                  {skillsToImprove.map((tip, idx) => (
                    <li key={idx}>
                      <span style={{ color: '#0d9488', fontWeight: 700 }}>→</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SkillsPage
