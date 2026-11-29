import React from 'react'
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Award,
  FileText,
  CheckCircle2,
} from 'lucide-react'
import EmptyResumeState from '../components/EmptyResumeState'

function AnalysisPage({ analysisData, onNavigate }) {
  if (!analysisData) {
    return (
      <EmptyResumeState
        title="No Parsed Resume Data"
        description="Upload a PDF or DOCX resume to inspect extracted contact info, education, work experience, projects, and certifications."
        onUploadClick={() => onNavigate('upload')}
      />
    )
  }

  const parsed = analysisData.parsed_resume || {}
  const stats = analysisData.document_stats || {}
  const technicalSkills = parsed.technical_skills || []
  const softSkills = parsed.soft_skills || []
  const education = parsed.education || []
  const experience = parsed.work_experience || []
  const projects = parsed.projects || []
  const certifications = parsed.certifications || []

  return (
    <div className="stack-lg">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <User size={19} color="#0d9488" />
              Candidate Profile &amp; Contact Extraction
            </h2>
            <p className="card-subtitle">Parsed directly from {analysisData.file_name}</p>
          </div>
          <span className="chip chip-purple">
            {stats.word_count || 0} words • {stats.line_count || 0} lines
          </span>
        </div>

        <div className="grid-3">
          <div style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>FULL NAME</div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: 4 }}>
              {parsed.full_name || 'Not clearly detected'}
            </div>
          </div>

          <div style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600, display: 'flex', gap: 5, alignItems: 'center' }}>
              <Mail size={13} /> EMAIL
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 600, marginTop: 4, wordBreak: 'break-word' }}>
              {parsed.email || 'Not detected'}
            </div>
          </div>

          <div style={{ padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600, display: 'flex', gap: 5, alignItems: 'center' }}>
              <Phone size={13} /> PHONE
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 600, marginTop: 4 }}>
              {parsed.phone || 'Not detected'}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <GraduationCap size={18} color="#0d9488" />
              Education ({education.length})
            </h3>
          </div>
          {education.length > 0 ? (
            <ul className="clean-list">
              {education.map((item, idx) => (
                <li key={idx}>
                  <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>No explicit education lines extracted.</p>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Award size={18} color="#0d9488" />
              Certifications ({certifications.length})
            </h3>
          </div>
          {certifications.length > 0 ? (
            <ul className="clean-list">
              {certifications.map((item, idx) => (
                <li key={idx}>
                  <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>No certifications section or entries detected.</p>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Briefcase size={18} color="#0d9488" />
              Work Experience ({experience.length})
            </h3>
          </div>
          {experience.length > 0 ? (
            <ul className="clean-list">
              {experience.map((item, idx) => (
                <li key={idx}>
                  <span style={{ color: '#0d9488', fontWeight: 700 }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              No dedicated work experience entries extracted. Consider adding an Experience or Internships section.
            </p>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <FolderGit2 size={18} color="#0d9488" />
              Projects ({projects.length})
            </h3>
          </div>
          {projects.length > 0 ? (
            <ul className="clean-list">
              {projects.map((item, idx) => (
                <li key={idx}>
                  <span style={{ color: '#0d9488', fontWeight: 700 }}>•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              No dedicated Projects section detected. Adding 2–3 technical projects strengthens fresher &amp; developer resumes.
            </p>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <FileText size={18} color="#0d9488" />
            Extracted Skills Summary
          </h3>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('skills')}>
            Open Detailed Skills Breakdown
          </button>
        </div>

        <div className="stack-md">
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 8 }}>
              TECHNICAL SKILLS ({technicalSkills.length})
            </div>
            <div className="chip-list">
              {technicalSkills.length > 0 ? (
                technicalSkills.map((skill) => (
                  <span key={skill} className="chip chip-purple">
                    {skill}
                  </span>
                ))
              ) : (
                <span style={{ color: '#64748b', fontSize: '0.88rem' }}>No technical skills matched.</span>
              )}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: 8 }}>
              SOFT SKILLS ({softSkills.length})
            </div>
            <div className="chip-list">
              {softSkills.length > 0 ? (
                softSkills.map((skill) => (
                  <span key={skill} className="chip chip-green">
                    {skill}
                  </span>
                ))
              ) : (
                <span style={{ color: '#64748b', fontSize: '0.88rem' }}>No soft skills explicitly matched.</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnalysisPage
