import React from 'react'
import {
  ArrowRight,
  UploadCloud,
  ShieldCheck,
  Cpu,
  Target,
  Sparkles,
  FileCheck2,
  CheckCircle2,
} from 'lucide-react'

const FEATURES = [
  {
    icon: FileCheck2,
    title: 'Real PDF & DOCX Parsing',
    desc: 'Extracts contact details, education, experience, projects, certifications, and skills using PyMuPDF and python-docx.',
  },
  {
    icon: ShieldCheck,
    title: 'Explainable ATS Scoring',
    desc: 'Evaluates resume structure, keyword density, measurable achievements, and formatting with clear score breakdowns.',
  },
  {
    icon: Cpu,
    title: 'NLP Skill Taxonomy',
    desc: 'Categorizes programming languages, frontend, backend, databases, frameworks, DevOps tools, and soft skills.',
  },
  {
    icon: Target,
    title: 'TF-IDF Job Matching',
    desc: 'Computes real TF-IDF + cosine similarity against any job description to surface matched and missing keywords.',
  },
]

function LandingPage({ onNavigate, backendHealth }) {
  const apiReady = backendHealth?.status === 'ok'

  return (
    <div className="stack-lg">
      <section className="hero-card">
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            borderRadius: 999,
            background: 'rgba(20, 184, 166, 0.2)',
            border: '1px solid rgba(45, 212, 191, 0.4)',
            fontSize: '0.82rem',
            fontWeight: 600,
            color: '#ccfbf1',
            marginBottom: 18,
          }}
        >
          <Sparkles size={15} />
          Full-Stack NLP &amp; TF-IDF Resume Intelligence
        </div>

        <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.9rem)', fontWeight: 800, lineHeight: 1.15, maxWidth: 780 }}>
          Analyze, Benchmark, and Tailor Your Resume with Real AI &amp; NLP — Zero API Keys Required
        </h1>
        <p style={{ marginTop: 16, fontSize: '1.05rem', color: '#cbd5e1', maxWidth: 700, lineHeight: 1.6 }}>
          ResumeIQ parses real PDF and DOCX resumes on a FastAPI backend, evaluates ATS readiness with transparent
          criteria, extracts categorized technical skills, and matches candidates against target job descriptions
          using Scikit-learn TF-IDF and Cosine Similarity.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26 }}>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('upload')}>
            <UploadCloud size={18} />
            Upload &amp; Analyze Resume
          </button>
          <button type="button" className="btn btn-outline-light" onClick={() => onNavigate('dashboard')}>
            Open Analytics Dashboard
            <ArrowRight size={17} />
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 22, marginTop: 28, fontSize: '0.86rem', color: '#e2e8f0' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <CheckCircle2 size={16} color="#34d399" />
            {apiReady ? 'FastAPI Engine Connected' : 'Ready for FastAPI Backend'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <CheckCircle2 size={16} color="#34d399" />
            Privacy-First (No Permanent File Storage)
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <CheckCircle2 size={16} color="#34d399" />
            Optional MongoDB Persistence
          </span>
        </div>
      </section>

      <div className="grid-4">
        {FEATURES.map((feat) => {
          const Icon = feat.icon
          return (
            <div key={feat.title} className="card">
              <div className="stat-icon icon-purple" style={{ marginBottom: 14 }}>
                <Icon size={22} />
              </div>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 8 }}>{feat.title}</h3>
              <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.55 }}>{feat.desc}</p>
            </div>
          )
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">How ResumeIQ Works</h2>
            <p className="card-subtitle">Four transparent stages from document upload to job-ready recommendations</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('upload')}>
            Start Now
          </button>
        </div>

        <div className="grid-4">
          {[
            { step: '01', title: 'Upload PDF / DOCX', text: 'Validated locally and sent via FormData to FastAPI.' },
            { step: '02', title: 'Extract Structure', text: 'Parses contact info, sections, skills, and experience.' },
            { step: '03', title: 'Score & Match', text: 'Computes explainable ATS score and TF-IDF similarity.' },
            { step: '04', title: 'Actionable Fixes', text: 'Pinpoints weak bullets, missing sections, and role fit.' },
          ].map((item) => (
            <div
              key={item.step}
              style={{
                padding: 16,
                borderRadius: 12,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0d9488', marginBottom: 6 }}>
                STEP {item.step}
              </div>
              <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>{item.title}</div>
              <div style={{ fontSize: '0.84rem', color: '#475569', lineHeight: 1.45 }}>{item.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default LandingPage
