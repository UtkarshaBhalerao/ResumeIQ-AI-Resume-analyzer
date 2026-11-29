import axios from 'axios'

// Use VITE_API_URL if defined; otherwise use relative '/api' so Vite proxy handles dev requests cleanly
const API_BASE_URL = import.meta.env.VITE_API_URL || ''

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
})

/**
 * Extract a readable error message from an Axios error or backend response.
 */
export function extractErrorMessage(error, fallback = 'An unexpected error occurred.') {
  if (!error) return fallback
  if (error.response) {
    const data = error.response.data
    if (typeof data === 'string' && data.trim()) return data
    if (data && typeof data.detail === 'string') return data.detail
    if (data && Array.isArray(data.detail)) {
      return data.detail.map((d) => d.msg || JSON.stringify(d)).join(', ')
    }
    if (data && typeof data.message === 'string') return data.message
    return `Server error (${error.response.status})`
  }
  if (error.request) {
    return 'Cannot reach the ResumeIQ backend API. Ensure FastAPI is running on http://127.0.0.1:8000.'
  }
  return error.message || fallback
}

export async function checkHealth() {
  const response = await apiClient.get('/api/health')
  return response.data
}

export async function uploadResume(file, onUploadProgress) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiClient.post('/api/resume/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        onUploadProgress(percent)
      }
    },
  })
  return response.data
}

export async function analyzeResume({ resumeId, resumeText, fileName, jobDescription = '' }) {
  const response = await apiClient.post('/api/analyze-resume', {
    resume_id: resumeId || null,
    resume_text: resumeText || '',
    file_name: fileName || 'Uploaded Resume',
    job_description: jobDescription || '',
  })
  return response.data
}

export async function matchJobDescription({ resumeId, resumeText, jobDescription, fileName = '' }) {
  const response = await apiClient.post('/api/resume/match', {
    resume_id: resumeId || null,
    resume_text: resumeText || '',
    job_description: jobDescription,
    file_name: fileName,
  })
  return response.data
}

export async function getRecommendations({ resumeId, resumeText, jobDescription = '', fileName = '' }) {
  const response = await apiClient.post('/api/resume/recommendations', {
    resume_id: resumeId || null,
    resume_text: resumeText || '',
    job_description: jobDescription || '',
    file_name: fileName,
  })
  return response.data
}

export async function getAnalysisHistory(limit = 25) {
  const response = await apiClient.get('/api/resume/history', {
    params: { limit },
  })
  return response.data
}

export async function deleteResume(resumeId) {
  const response = await apiClient.delete(`/api/resume/${encodeURIComponent(resumeId)}`)
  return response.data
}
