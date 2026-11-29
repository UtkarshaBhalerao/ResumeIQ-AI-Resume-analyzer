import React from 'react'
import { UploadCloud } from 'lucide-react'

function EmptyResumeState({ title, description, onUploadClick }) {
  return (
    <div className="card">
      <div className="empty-state">
        <div className="empty-state-icon">
          <UploadCloud size={26} />
        </div>
        <h3>{title || 'No Resume Analyzed Yet'}</h3>
        <p>
          {description ||
            'Upload a PDF or DOCX resume to unlock real NLP parsing, estimated ATS scoring, skill extraction, job matching, and tailored recommendations.'}
        </p>
        <button type="button" className="btn btn-primary" onClick={onUploadClick}>
          <UploadCloud size={18} />
          Upload Resume Now
        </button>
      </div>
    </div>
  )
}

export default EmptyResumeState
