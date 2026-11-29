import React, { useState, useEffect, useCallback } from 'react'
import { Menu, UploadCloud, FileCheck2, AlertTriangle, Trash2 } from 'lucide-react'
import Sidebar from './components/Sidebar'
import ErrorBoundary from './components/ErrorBoundary'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import UploadPage from './pages/UploadPage'
import AnalysisPage from './pages/AnalysisPage'
import AtsScorePage from './pages/AtsScorePage'
import SkillsPage from './pages/SkillsPage'
import JobMatchPage from './pages/JobMatchPage'
import RecommendationsPage from './pages/RecommendationsPage'
import HistoryPage from './pages/HistoryPage'
import { checkHealth, getAnalysisHistory, deleteResume, extractErrorMessage } from './services/api'

const PAGE_META = {
  landing: {
    title: 'Welcome to ResumeIQ',
    subtitle: 'AI-powered resume parsing, explainable ATS scoring, and job matching',
  },
  dashboard: {
    title: 'Analytics Dashboard',
    subtitle: 'Overview of analyzed resumes, ATS benchmarks, and extracted skills',
  },
  upload: {
    title: 'Resume Upload',
    subtitle: 'Upload a PDF or DOCX resume for real Python NLP & ATS analysis',
  },
  analysis: {
    title: 'Resume Analysis',
    subtitle: 'Structured extraction of contact details, education, projects, and experience',
  },
  ats: {
    title: 'ATS Score Breakdown',
    subtitle: 'Explainable readiness score across sections, skills, keywords, and formatting',
  },
  skills: {
    title: 'Skills Analysis',
    subtitle: 'Categorized technical and soft skills with actionable skill gaps',
  },
  match: {
    title: 'Job Description Matching',
    subtitle: 'Compare your resume against any job posting using TF-IDF & cosine similarity',
  },
  recommendations: {
    title: 'AI Recommendations',
    subtitle: 'Tailored bullet improvements, missing sections, project ideas, and role fit',
  },
  history: {
    title: 'Analysis History',
    subtitle: 'Review and reload previously analyzed resumes',
  },
}

function App() {
  const [activePage, setActivePage] = useState('landing')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [backendHealth, setBackendHealth] = useState(null)
  const [apiError, setApiError] = useState('')
  const [analysisData, setAnalysisData] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [matchResult, setMatchResult] = useState(null)
  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)

  const loadInitialStatus = useCallback(async () => {
    setHistoryLoading(true)
    try {
      const [healthRes, historyRes] = await Promise.all([
        checkHealth(),
        getAnalysisHistory(25),
      ])
      setBackendHealth(healthRes)
      setHistory(Array.isArray(historyRes?.items) ? historyRes.items : [])
      setApiError('')
    } catch (error) {
      setBackendHealth(null)
      setApiError(
        extractErrorMessage(
          error,
          'Backend API is unreachable. Start FastAPI on http://127.0.0.1:8000.'
        )
      )
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  useEffect(() => {
    loadInitialStatus()
  }, [loadInitialStatus])

  const refreshHistory = useCallback(async () => {
    setHistoryLoading(true)
    try {
      const historyRes = await getAnalysisHistory(25)
      setHistory(Array.isArray(historyRes?.items) ? historyRes.items : [])
      setApiError('')
    } catch (error) {
      setApiError(extractErrorMessage(error, 'Failed to load analysis history.'))
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  const handleAnalysisComplete = (result, usedJobDesc = '') => {
    setAnalysisData(result)
    setJobDescription(usedJobDesc)
    setMatchResult(result?.job_match || null)
    refreshHistory()
  }

  const handleMatchComplete = (result, usedJobDesc) => {
    setMatchResult(result)
    setJobDescription(usedJobDesc)
    setAnalysisData((prev) => (prev ? { ...prev, job_match: result } : prev))
    refreshHistory()
  }

  const handleRecommendationsUpdated = (newRecs) => {
    if (!newRecs) return
    setAnalysisData((prev) => (prev ? { ...prev, recommendations: newRecs } : prev))
  }

  const handleSelectHistoryItem = (item) => {
    setAnalysisData(item)
    setMatchResult(item?.job_match || null)
    setActivePage('analysis')
  }

  const handleDeleteResume = async (resumeId) => {
    if (!resumeId) return
    try {
      await deleteResume(resumeId)
      setApiError('')
    } catch (error) {
      // If record only existed in local UI state (404), still clear active view
      if (error?.response?.status !== 404) {
        setApiError(extractErrorMessage(error, 'Failed to delete resume analysis.'))
        return
      }
    }

    if (analysisData?.resume_id === resumeId) {
      setAnalysisData(null)
      setMatchResult(null)
      setJobDescription('')
    }
    refreshHistory()
  }

  const currentMeta = PAGE_META[activePage] || PAGE_META.landing

  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return <LandingPage onNavigate={setActivePage} backendHealth={backendHealth} />
      case 'dashboard':
        return (
          <DashboardPage
            analysisData={analysisData}
            history={history}
            backendHealth={backendHealth}
            onNavigate={setActivePage}
          />
        )
      case 'upload':
        return (
          <UploadPage
            onAnalysisComplete={handleAnalysisComplete}
            onDeleteResume={handleDeleteResume}
            onNavigate={setActivePage}
            currentResume={analysisData}
          />
        )
      case 'analysis':
        return <AnalysisPage analysisData={analysisData} onNavigate={setActivePage} />
      case 'ats':
        return <AtsScorePage analysisData={analysisData} onNavigate={setActivePage} />
      case 'skills':
        return <SkillsPage analysisData={analysisData} onNavigate={setActivePage} />
      case 'match':
        return (
          <JobMatchPage
            analysisData={analysisData}
            initialJobDescription={jobDescription}
            initialMatchResult={matchResult}
            onMatchComplete={handleMatchComplete}
            onNavigate={setActivePage}
          />
        )
      case 'recommendations':
        return (
          <RecommendationsPage
            analysisData={analysisData}
            jobDescription={jobDescription}
            onRecommendationsUpdated={handleRecommendationsUpdated}
            onNavigate={setActivePage}
          />
        )
      case 'history':
        return (
          <HistoryPage
            history={history}
            isLoading={historyLoading}
            backendHealth={backendHealth}
            onRefresh={refreshHistory}
            onSelectAnalysis={handleSelectHistoryItem}
            onDeleteAnalysis={handleDeleteResume}
            onNavigate={setActivePage}
          />
        )
      default:
        return <LandingPage onNavigate={setActivePage} backendHealth={backendHealth} />
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        backendHealth={backendHealth}
        historyCount={history.length}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <div className="topbar-title">{currentMeta.title}</div>
              <div className="topbar-subtitle">{currentMeta.subtitle}</div>
            </div>
          </div>

          <div className="topbar-actions">
            {analysisData?.file_name && (
              <span className="active-resume-chip" title={analysisData.file_name}>
                <FileCheck2 size={15} />
                {analysisData.file_name}
                <button
                  type="button"
                  onClick={() => handleDeleteResume(analysisData.resume_id)}
                  title="Delete uploaded resume"
                  aria-label="Delete uploaded resume"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fecaca',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '0 2px',
                    marginLeft: 4,
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </span>
            )}
            <button type="button" className="btn btn-primary" onClick={() => setActivePage('upload')}>
              <UploadCloud size={16} />
              Upload Resume
            </button>
          </div>
        </header>

        <main className="page-content">
          {apiError && (
            <div className="alert alert-error" style={{ marginBottom: 20 }}>
              <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>
                <strong>Backend Connection Warning:</strong> {apiError}
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                onClick={loadInitialStatus}
              >
                Retry
              </button>
            </div>
          )}

          <ErrorBoundary onReset={() => setActivePage('dashboard')}>
            {renderPage()}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}

export default App
