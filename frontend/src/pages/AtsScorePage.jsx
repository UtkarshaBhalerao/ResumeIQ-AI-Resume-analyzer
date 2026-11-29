import React from 'react'
import { CheckCircle2, AlertTriangle, Info, Lightbulb } from 'lucide-react'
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
import EmptyResumeState from '../components/EmptyResumeState'

function AtsScorePage({ analysisData, onNavigate }) {
  if (!analysisData?.ats_score) {
    return (
      <EmptyResumeState
        title="No ATS Score Calculated Yet"
        description="Upload your resume to get an explainable ATS readiness score across sections, skills, keywords, formatting, and relevance."
        onUploadClick={() => onNavigate('upload')}
      />
    )
  }

  const ats = analysisData.ats_score
  const breakdown = Array.isArray(ats.breakdown) ? ats.breakdown : []
  const strengths = Array.isArray(ats.strengths) ? ats.strengths : []
  const weaknesses = Array.isArray(ats.weaknesses) ? ats.weaknesses : []
  const suggestions = Array.isArray(ats.suggestions) ? ats.suggestions : []

  const chartData = breakdown.map((item) => ({
    name: item.category,
    score: item.score,
    max: item.max_score,
    pct: item.max_score > 0 ? Math.round((item.score / item.max_score) * 100) : 0,
  }))

  return (
    <div className="stack-lg">
      <div className="alert alert-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Explainable Estimate Disclaimer:</strong> {ats.disclaimer || 'This score is an explainable heuristic estimate of resume structure, content completeness, and keyword alignment—not an official score from any specific employer ATS.'}
        </div>
      </div>

      <div className="grid-sidebar-layout">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <ScoreGauge score={ats.overall_score} label={analysisData.file_name || 'Estimated ATS Score'} size={190} />
          <p style={{ textAlign: 'center', fontSize: '0.88rem', color: '#475569', maxWidth: 380, lineHeight: 1.5 }}>
            {ats.summary}
          </p>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Category Breakdown (% of Category Max)</h2>
              <p className="card-subtitle">How each evaluation criterion contributes to your total score</p>
            </div>
          </div>

          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 24, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis dataKey="name" type="category" width={130} tick={{ fill: '#0f172a', fontSize: 12 }} />
                <Tooltip formatter={(val) => [`${val}%`, 'Achievement']} />
                <Bar dataKey="pct" fill="#0d9488" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Detailed Scoring Rubric</h3>
        </div>
        <div className="stack-md">
          {breakdown.map((item) => {
            const pct = item.max_score > 0 ? Math.round((item.score / item.max_score) * 100) : 0
            return (
              <div key={item.category} style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong style={{ color: '#0f172a' }}>{item.category}</strong>
                  <span style={{ fontWeight: 700, color: '#0d9488' }}>
                    {item.score} / {item.max_score} pts ({pct}%)
                  </span>
                </div>
                <div className="progress-track" style={{ marginBottom: 8 }}>
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div style={{ fontSize: '0.84rem', color: '#475569' }}>{item.reason}</div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <CheckCircle2 size={18} color="#10b981" />
              Strengths
            </h3>
          </div>
          <ul className="clean-list">
            {strengths.length > 0 ? (
              strengths.map((item, idx) => (
                <li key={idx}>
                  <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li style={{ color: '#64748b' }}>No major strengths highlighted yet.</li>
            )}
          </ul>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <AlertTriangle size={18} color="#f59e0b" />
              Weaknesses
            </h3>
          </div>
          <ul className="clean-list">
            {weaknesses.length > 0 ? (
              weaknesses.map((item, idx) => (
                <li key={idx}>
                  <AlertTriangle size={16} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li style={{ color: '#10b981' }}>No critical weaknesses detected.</li>
            )}
          </ul>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Lightbulb size={18} color="#0d9488" />
              Improvement Suggestions
            </h3>
          </div>
          <ul className="clean-list">
            {suggestions.length > 0 ? (
              suggestions.map((item, idx) => (
                <li key={idx}>
                  <Lightbulb size={16} color="#0d9488" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{item}</span>
                </li>
              ))
            ) : (
              <li style={{ color: '#64748b' }}>Keep tailoring keywords for each target role.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}

export default AtsScorePage
