import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ResumeIQ ErrorBoundary caught error:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' })
    if (typeof this.props.onReset === 'function') {
      this.props.onReset()
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card" style={{ maxWidth: 640, margin: '48px auto' }}>
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Something went wrong while rendering this view.</strong>
              <p style={{ marginTop: 6 }}>{this.state.errorMessage}</p>
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={this.handleReset}>
            <RefreshCw size={16} />
            Recover View
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
