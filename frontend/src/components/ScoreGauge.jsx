import React from 'react'

function ScoreGauge({ score = 0, label = 'Estimated ATS Score', size = 160 }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0))
  const strokeWidth = 13
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (safeScore / 100) * circumference

  let color = '#ef4444'
  let tier = 'Needs Work'
  if (safeScore >= 80) {
    color = '#10b981'
    tier = 'Strong Match'
  } else if (safeScore >= 60) {
    color = '#0d9488'
    tier = 'Good Baseline'
  } else if (safeScore >= 40) {
    color = '#f59e0b'
    tier = 'Fair / Improvable'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
            {Math.round(safeScore)}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>/ 100</span>
        </div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>{label}</div>
        <div style={{ fontSize: '0.78rem', fontWeight: 600, color }}>{tier}</div>
      </div>
    </div>
  )
}

export default ScoreGauge
