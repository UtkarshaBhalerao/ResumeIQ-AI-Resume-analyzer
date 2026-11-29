import React, { useState, useEffect } from 'react'
import { Target, Loader2, AlertCircle, CheckCircle2, XCircle, Sparkles } from 'lucide-react'
import ScoreGauge from '../components/ScoreGauge'
import EmptyResumeState from '../components/EmptyResumeState'
import { matchJobDescription, extractErrorMessage } from '../services/api'

function JobMatchPage({ analysisData, initialJobDescription, initialMatchResult, onMatchComplete, onNavigate }) {
  const [jobDescription, setJobDescription] = useState(initialJobDescription || '')
  const [matchResult, setMatchResult] = useState(initialMatchResult || null)
  const [isMatching, setIsMatching] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    setJobDescription(initialJobDescription || '')
  }, [initialJobDescription])

  useEffect(() => {
    setMatchResult(initialMatchResult || null)
  }, [initialMatchResult])

  if (!analysisData) {
    return (
      <EmptyResumeState
        title="Upload a Resume to Match Against a Job Description"
        description="Once you upload your resume, paste any target job description here to compute TF-IDF + cosine similarity and keyword gaps."
        onUploadClick={() => onNavigate('upload')}
      />
    )
  }

  const handleRunMatch = async () => {
    const trimmed = jobDescription.trim()
    if (trimmed.length < 20) {
      setErrorMsg('Please paste a job description with at least 20 characters for accurate TF-IDF comparison.')
      return
    }

    setErrorMsg('')
    setIsMatching(true)
    try {
      const result = await matchJobDescription({
        resumeId: analysisData.resume_id,
        resumeText: analysisData.raw_text,
        jobDescription: trimmed,
        fileName: analysisData.file_name,
      })
      setMatchResult(result)
      if (typeof onMatchComplete === 'function') {
        onMatchComplete(result, trimmed)
      }
    } catch (error) {
      setErrorMsg(extractErrorMessage(error, 'Failed to compare resume against the job description.'))
    } finally {
      setIsMatching(false)
    }
  }

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Target size={19} color="#0d9488" />
              Job Description Matcher (TF-IDF + Cosine Similarity)
            </h2>
            <p className="card-subtitle">
              Comparing against: <strong>{analysisData.file_name}</strong>
            </p>
          </div>
        </div>

        <textarea
          className="textarea-field"
          rows={7}
          placeholder="Paste the full job description (responsibilities, required skills, qualifications)..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          disabled={isMatching}
        />

        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
            Uses Scikit-learn TF-IDF vectorization, cosine similarity, and technical keyword extraction.
          </span>
          <button type="button" className="btn btn-primary" onClick={handleRunMatch} disabled={isMatching}>
            {isMatching ? (
              <>
                <Loader2 size={17} className="spin" />
                Matching...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                Run Job Match
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="alert alert-error" style={{ marginTop: 14 }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>{errorMsg}</div>
          </div>
        )}
      </div>

      {matchResult && (
        <>
          <div className="grid-sidebar-layout">
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              <ScoreGauge score={matchResult.match_percentage} label="Resume-to-JD Match" size={180} />
              <div style={{ display: 'flex', gap: 16, fontSize: '0.84rem', color: '#475569' }}>
                <span>
                  TF-IDF Cosine: <strong>{Math.round(matchResult.cosine_similarity_pct || 0)}%</strong>
                </span>
                <span>
                  Keyword Overlap: <strong>{Math.round(matchResult.keyword_match_pct || 0)}%</strong>
                </span>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Tailoring Recommendations</h3>
              </div>
              <ul className="clean-list">
                {(matchResult.recommendations || []).map((rec, idx) => (
                  <li key={idx}>
                    <Sparkles size={16} color="#0d9488" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid-3">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">
                  <CheckCircle2 size={18} color="#10b981" />
                  Matched Keywords ({(matchResult.matched_keywords || []).length})
                </h3>
              </div>
              <div className="chip-list">
                {(matchResult.matched_keywords || []).length > 0 ? (
                  matchResult.matched_keywords.map((kw) => (
                    <span key={kw} className="chip chip-green">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span style={{ color: '#64748b', fontSize: '0.88rem' }}>No direct keyword matches found.</span>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">
                  <XCircle size={18} color="#ef4444" />
                  Missing Keywords ({(matchResult.missing_keywords || []).length})
                </h3>
              </div>
              <div className="chip-list">
                {(matchResult.missing_keywords || []).length > 0 ? (
                  matchResult.missing_keywords.map((kw) => (
                    <span key={kw} className="chip chip-red">
                      {kw}
                    </span>
                  ))
                ) : (
                  <span className="chip chip-green">All major JD keywords covered!</span>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Skill Gaps ({(matchResult.skill_gaps || []).length})</h3>
              </div>
              <div className="chip-list">
                {(matchResult.skill_gaps || []).length > 0 ? (
                  matchResult.skill_gaps.map((skill) => (
                    <span key={skill} className="chip chip-amber">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="chip chip-green">No critical skill gaps detected!</span>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default JobMatchPage
