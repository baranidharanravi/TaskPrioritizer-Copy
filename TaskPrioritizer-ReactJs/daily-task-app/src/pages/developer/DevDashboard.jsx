import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'

const sc = (s) => (s >= 80 ? '#198754' : s >= 50 ? '#f59e0b' : '#e01950')

export default function DevDashboard() {
  const [dash, setDash] = useState(null)
  const [prod, setProd] = useState(null)

  useEffect(() => {
    api.get('/developer/dashboard')
      .then((r) => setDash(r.data))
      .catch((e) => console.error('Dashboard error', e))

    api.get('/developer/productivity?weeks=4')
      .then((r) => setProd(r.data))
      .catch((e) => console.error('Productivity error', e))
  }, [])

  if (!dash) {
    return (
      <Layout title="My Dashboard">
        <div className="text-center py-5">
          <span className="spinner-border" style={{ color: '#27235c' }} />
        </div>
      </Layout>
    )
  }

  /* ───────────── MAP BACKEND → UI (KEY FIX) ───────────── */

  const byStatus = dash.byStatus || {}
  const byQuadrant = dash.byQuadrant || {}

  const stats = [
    {
      label: 'Total Tasks',
      value: dash.totalTasks ?? 0,
      color: '#27235c',
      icon: 'bi-list-task',
    },
    {
      label: 'In Progress',
      value: byStatus.IN_PROGRESS ?? 0,
      color: '#0ea5e9',
      icon: 'bi-arrow-repeat',
    },
    {
      label: 'Blocked',
      value: byStatus.BLOCKED ?? 0,
      color: '#e01950',
      icon: 'bi-slash-circle',
    },
    {
      label: 'Completed',
      value: byStatus.COMPLETED ?? 0,
      color: '#198754',
      icon: 'bi-check-circle',
    },
  ]

  const qItems = [
    ['Q1_DO_FIRST', 'Q1 Do First', '#e01950'],
    ['Q2_SCHEDULE', 'Q2 Schedule', '#27235c'],
    ['Q3_DELEGATE', 'Q3 Delegate', '#97247e'],
    ['Q4_ELIMINATE', 'Q4 Eliminate', '#6c757d'],
  ]

  const totalQ = Object.values(byQuadrant).reduce((a, b) => a + b, 0)

  const thisWeek =
    prod?.weeklyScores?.length > 0
      ? prod.weeklyScores[prod.weeklyScores.length - 1]
      : null

  /* ───────────── UI (UNCHANGED) ───────────── */

  return (
    <Layout title="My Dashboard">
      <h5 className="page-title">
        <i className="bi bi-speedometer2 me-2" />
        My Dashboard
      </h5>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {stats.map((s) => (
          <div className="col-6 col-md-3" key={s.label}>
            <div className="stat-card" style={{ borderLeftColor: s.color }}>
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                {s.label}
              </div>
              <div className="stat-val mt-1" style={{ color: s.color }}>
                {s.value}
              </div>
              <i className={`bi ${s.icon}`} style={{ color: s.color }} />
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4 mb-4">
        {/* Weekly Productivity */}
        <div className="col-lg-7">
          <div className="bg-white rounded-3 p-4 shadow-sm h-100">
            <h6 className="fw-bold mb-3" style={{ color: '#27235c' }}>
              <i className="bi bi-graph-up me-2" />
              Weekly Productivity
            </h6>

            {!prod?.weeklyScores?.length ? (
              <p className="text-muted small">No data yet.</p>
            ) : (
              [...prod.weeklyScores].reverse().map((w, i) => (
                <div key={i} className="d-flex align-items-center gap-3 mb-3">
                  <div
                    style={{
                      minWidth: '78px',
                      fontSize: '0.75rem',
                      color: '#888',
                    }}
                  >
                    {w.weekStart}
                    <br />
                    <small>to {w.weekEnd}</small>
                  </div>
                  <div className="prod-bar flex-fill" style={{ height: '14px' }}>
                    <div
                      className="prod-fill"
                      style={{
                        width: `${w.score}%`,
                        background: sc(w.score),
                        height: '100%',
                      }}
                    />
                  </div>
                  <span
                    className="fw-bold"
                    style={{ color: sc(w.score), minWidth: '30px' }}
                  >
                    {w.score}
                  </span>
                  <span
                    className="badge"
                    style={{ background: sc(w.score), color: '#fff' }}
                  >
                    {w.grade}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quadrant Distribution */}
        <div className="col-lg-5">
          <div className="bg-white rounded-3 p-4 shadow-sm h-100">
            <h6 className="fw-bold mb-3" style={{ color: '#27235c' }}>
              <i className="bi bi-pie-chart me-2" />
              Task Distribution
            </h6>

            {qItems.map(([key, label, color]) => {
              const val = byQuadrant[key] || 0
              const pct = totalQ ? Math.round((val / totalQ) * 100) : 0

              return (
                <div key={key} className="mb-3">
                  <div className="d-flex justify-content-between small mb-1">
                    <span style={{ color, fontWeight: 500 }}>{label}</span>
                    <span className="text-muted">
                      {val} ({pct}%)
                    </span>
                  </div>
                  <div className="prod-bar">
                    <div
                      className="prod-fill"
                      style={{ width: `${pct}%`, background: color }}
                    />
                  </div>
                </div>
              )
            })}

            <div className="text-center text-muted small mt-2">
              Total: {totalQ} tasks
            </div>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      {thisWeek && (
        <div className="bg-white rounded-3 p-4 shadow-sm">
          <h6 className="fw-bold mb-3" style={{ color: '#27235c' }}>
            <i className="bi bi-trophy me-2" />
            This Week's Score Breakdown
          </h6>

          <div className="row g-3">
            {[
              ['Completion Rate', thisWeek.completionRateScore, 50, '#27235c', 'bi-kanban'],
              ['On-Time Rate', thisWeek.onTimeRateScore, 30, '#198754', 'bi-clock'],
              ['Quality Bonus', thisWeek.qualityBonusScore, 20, '#0ea5e9', 'bi-star'],
              ['Penalties', -thisWeek.penalties, 0, '#e01950', 'bi-dash-circle'],
            ].map(([l, v, max, c, ic]) => (
              <div className="col-6 col-md-3" key={l}>
                <div
                  className="text-center p-3 rounded-3"
                  style={{ background: c + '12', border: `1px solid ${c}25` }}
                >
                  <i className={`bi ${ic}`} style={{ color: c, fontSize: '1.3rem' }} />
                  <div style={{ fontWeight: 800, fontSize: '1.3rem', color: c }}>
                    {v >= 0 ? `+${v}` : v}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#888' }}>
                    {l}
                    {max ? ` / ${max}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  )
}