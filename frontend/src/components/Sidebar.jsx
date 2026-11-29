import React from 'react'
import {
  LayoutDashboard,
  UploadCloud,
  FileSearch,
  Award,
  Cpu,
  Target,
  Sparkles,
  History,
  Home,
  BrainCircuit,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'landing', label: 'Overview', icon: Home, section: 'Workspace' },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'Workspace' },
  { id: 'upload', label: 'Resume Upload', icon: UploadCloud, section: 'Analysis Flow' },
  { id: 'analysis', label: 'Resume Analysis', icon: FileSearch, section: 'Analysis Flow' },
  { id: 'ats', label: 'ATS Score', icon: Award, section: 'Analysis Flow' },
  { id: 'skills', label: 'Skills Analysis', icon: Cpu, section: 'Analysis Flow' },
  { id: 'match', label: 'JD Matching', icon: Target, section: 'Intelligence' },
  { id: 'recommendations', label: 'AI Recommendations', icon: Sparkles, section: 'Intelligence' },
  { id: 'history', label: 'Analysis History', icon: History, section: 'Intelligence' },
]

function Sidebar({ activePage, onNavigate, backendHealth, historyCount, isOpen, onClose }) {
  const sections = ['Workspace', 'Analysis Flow', 'Intelligence']

  const apiOnline = backendHealth?.status === 'ok'
  const dbEnabled = Boolean(backendHealth?.mongodb?.connected)

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <BrainCircuit size={22} />
          </div>
          <div>
            <div className="brand-title">ResumeIQ</div>
            <div className="brand-subtitle">AI Resume Analyzer</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {sections.map((section) => (
            <React.Fragment key={section}>
              <div className="nav-section-label">{section}</div>
              {NAV_ITEMS.filter((item) => item.section === section).map((item) => {
                const Icon = item.icon
                const isActive = activePage === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      onNavigate(item.id)
                      onClose()
                    }}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {item.id === 'history' && historyCount > 0 && (
                      <span className="nav-badge">{historyCount}</span>
                    )}
                  </button>
                )
              })}
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="status-pill-row">
            <span>
              <span className={`dot ${apiOnline ? 'dot-green' : 'dot-red'}`} />
              FastAPI Backend
            </span>
            <strong>{apiOnline ? 'Online' : 'Offline'}</strong>
          </div>
          <div className="status-pill-row">
            <span>
              <span className={`dot ${dbEnabled ? 'dot-green' : 'dot-amber'}`} />
              MongoDB Storage
            </span>
            <strong>{dbEnabled ? 'Connected' : 'Optional / Off'}</strong>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
