import React, { useRef, useState } from 'react'
import {
  UploadCloud,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react'
import { uploadResume, analyzeResume, extractErrorMessage } from '../services/api'

const ALLOWED_EXTENSIONS = ['.pdf', '.docx']
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

function UploadPage({ onAnalysisComplete, onDeleteResume, onNavigate, currentResume }) {
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [processingStage, setProcessingStage] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const validateFile = (file) => {
    if (!file) return 'Please choose a resume file.'
    const lowerName = file.name.toLowerCase()
    const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
    if (!hasAllowedExt) {
      return 'Unsupported format. Please upload a PDF (.pdf) or Word (.docx) file.'
    }
    if (file.size === 0) {
      return 'The selected file is empty (0 bytes). Please choose a valid resume.'
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return 'File exceeds the 10 MB size limit. Please upload a smaller file.'
    }
    return ''
  }

  const handleFileSelection = (file) => {
    setErrorMsg('')
    setSuccessMsg('')
    setUploadProgress(0)
    const validationError = validateFile(file)
    if (validationError) {
      setSelectedFile(null)
      setErrorMsg(validationError)
      return
    }
    setSelectedFile(file)
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setUploadProgress(0)
    setProcessingStage('')
    setErrorMsg('')
    setSuccessMsg('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    const droppedFile = event.dataTransfer?.files?.[0]
    if (droppedFile) {
      handleFileSelection(droppedFile)
    }
  }

  const handleUploadAndAnalyze = async () => {
    if (!selectedFile) {
      setErrorMsg('Please select a PDF or DOCX resume before analyzing.')
      return
    }

    setErrorMsg('')
    setSuccessMsg('')
    setIsProcessing(true)
    setUploadProgress(0)
    setProcessingStage('Uploading resume to FastAPI backend...')

    try {
      const uploadResult = await uploadResume(selectedFile, (pct) => {
        setUploadProgress(pct)
      })

      setUploadProgress(100)
      setProcessingStage('Running NLP skill extraction, ATS scoring, and AI analysis...')

      const analysisResult = await analyzeResume({
        resumeId: uploadResult.resume_id,
        resumeText: uploadResult.raw_text,
        fileName: uploadResult.file_name,
        jobDescription: jobDescription.trim(),
      })

      onAnalysisComplete(analysisResult, jobDescription.trim())
      setSuccessMsg(
        `Successfully parsed and analyzed "${analysisResult.file_name}". All dashboards and reports are ready.`
      )
      setProcessingStage('Complete')
    } catch (error) {
      setErrorMsg(extractErrorMessage(error, 'Failed to upload and analyze resume.'))
      setProcessingStage('')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="stack-lg">
      <div className="grid-sidebar-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Upload Resume (PDF or DOCX)</h2>
              <p className="card-subtitle">
                Your file is parsed directly by Python (PyMuPDF / python-docx). Original files are not saved permanently.
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFileSelection(file)
            }}
          />

          <div
            className={`dropzone ${isDragging ? 'dragging' : ''}`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                fileInputRef.current?.click()
              }
            }}
          >
            <div className="empty-state-icon" style={{ marginBottom: 12 }}>
              <UploadCloud size={28} />
            </div>
            <h3 style={{ color: '#0f172a', fontSize: '1.05rem', marginBottom: 6 }}>
              Drag &amp; drop your resume here, or click to browse
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.86rem' }}>
              Supports <strong>.PDF</strong> and <strong>.DOCX</strong> files up to 10 MB
            </p>
          </div>

          {selectedFile && (
            <div
              style={{
                marginTop: 16,
                padding: '14px 16px',
                borderRadius: 12,
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <div className="stat-icon icon-purple" style={{ width: 38, height: 38 }}>
                  <FileText size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      color: '#0f172a',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {selectedFile.name}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    {(selectedFile.size / 1024).toFixed(1)} KB • Ready to upload
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-danger-soft"
                onClick={handleRemoveFile}
                disabled={isProcessing}
                style={{ padding: '7px 12px' }}
              >
                <Trash2 size={15} />
                Remove
              </button>
            </div>
          )}

          {(isProcessing || uploadProgress > 0) && (
            <div style={{ marginTop: 16 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.83rem',
                  color: '#475569',
                  marginBottom: 6,
                }}
              >
                <span>{processingStage || 'Upload progress'}</span>
                <strong>{uploadProgress}%</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="alert alert-error" style={{ marginTop: 16 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>{errorMsg}</div>
            </div>
          )}

          {successMsg && (
            <div className="alert alert-success" style={{ marginTop: 16 }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div>{successMsg}</div>
                <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary" onClick={() => onNavigate('analysis')}>
                    View Resume Analysis
                    <ArrowRight size={15} />
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => onNavigate('ats')}>
                    View ATS Score
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Optional Target Job Description</h2>
              <p className="card-subtitle">
                Paste a job description to include JD relevance in your initial analysis (or match later).
              </p>
            </div>
          </div>

          <textarea
            className="textarea-field"
            rows={9}
            placeholder="Paste target role requirements here (e.g., Python, FastAPI, React, MongoDB, REST APIs, Docker, Agile...)"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            disabled={isProcessing}
          />

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {jobDescription.trim() ? `${jobDescription.trim().split(/\s+/).length} words entered` : 'Optional'}
            </span>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleUploadAndAnalyze}
              disabled={!selectedFile || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 size={17} className="spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <UploadCloud size={17} />
                  Upload &amp; Run AI Analysis
                </>
              )}
            </button>
          </div>

          {currentResume && (
            <div className="alert alert-info" style={{ marginTop: 18, justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  Currently loaded resume: <strong>{currentResume.file_name}</strong> (ATS:{' '}
                  {Math.round(currentResume.ats_score?.overall_score || 0)}/100). Uploading a new file replaces the active
                  workspace session.
                </div>
              </div>
              {typeof onDeleteResume === 'function' && (
                <button
                  type="button"
                  className="btn btn-danger-soft"
                  style={{ padding: '7px 12px', flexShrink: 0 }}
                  onClick={async () => {
                    await onDeleteResume(currentResume.resume_id)
                    handleRemoveFile()
                  }}
                  disabled={isProcessing}
                >
                  <Trash2 size={15} />
                  Delete Uploaded
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UploadPage
