import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'

/* ───────── Helpers ───────── */

const scoreColor = s =>
  s >= 80 ? '#198754' : s >= 50 ? '#f59e0b' : '#e01950'

/* ───────── Component ───────── */

export default function ManagerDashboard() {
  const [dash, setDash] = useState(null)
  const [teamProd, setTeamProd] = useState(null)
  const [pendingCount, setPendingCount] = useState(0)

  const [weekOffset, setWeekOffset] = useState(0)
  const [devTrend, setDevTrend] = useState(null)
  const [msg, setMsg] = useState(null)

  /* ───────── Dashboard ───────── */

  const loadDashboard = async () => {
    try {
      const r = await api.get('/manager/dashboard')
      setDash(r.data)
    } catch (err) {
      setMsg({ type: 'danger', text: 'Failed to load dashboard' })
    }
  }

  /* ───────── Pending Requests ───────── */

  const loadPendingRequests = async () => {
    try {
      const r = await api.get('/manager/pending-requests')
      const delegations = r.data?.delegations?.length || 0
      const drops = r.data?.drops?.length || 0
      setPendingCount(delegations + drops)
    } catch {
      setPendingCount(0)
    }
  }

  /* ───────── Team Productivity ───────── */

  const loadTeamProductivity = async () => {
    try {
      const r = await api.get(
        `/manager/productivity?weekOffset=${weekOffset}`
      )
      setTeamProd(r.data)
    } catch {
      setTeamProd(null)
    }
  }

  /* ───────── Lifecycle ───────── */

  useEffect(() => {
    loadDashboard()
    loadPendingRequests()

    const id = setInterval(() => {
      loadDashboard()
      loadPendingRequests()
    }, 15000)

    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    loadTeamProductivity()
  }, [weekOffset])

  /* ───────── Trend ───────── */

  const showTrend = async developerId => {
    try {
      const r = await api.get(
        `/manager/productivity/${developerId}?weeks=4`
      )
      setDevTrend(r.data)
    } catch {}
  }

  /* ───────── Loading ───────── */

  if (!dash) {
    return (
      <Layout title="Manager Dashboard">
        <div className="text-center py-5">
          <span className="spinner-border" style={{ color: '#27235c' }} />
        </div>
      </Layout>
    )
  }

  /* ───────── Stats ───────── */

  const stats = [
    { label: 'Total Tasks', value: dash.totalTasks, color: '#27235c' },
    { label: 'Completed', value: dash.completedTasks, color: '#198754' },
    { label: 'In Progress', value: dash.inProgressTasks, color: '#27235c' },
    { label: 'Blocked', value: dash.blockedTasks, color: '#e01950' },
    { label: 'Overdue', value: dash.overdueTasks, color: '#f59e0b' },
    {
      label: 'Pending Requests',
      value: pendingCount,
      color: '#97247e',
    },
  ]

  return (
    <>
      <Layout title="Manager Dashboard">
        <h6 className="mb-3 page-heading">
          <i className="bi bi-speedometer2 me-2" />
          Dashboard
        </h6>

        {msg && (
          <div className="alert alert-danger py-2">
            {msg.text}
            <button className="btn-close" onClick={() => setMsg(null)} />
          </div>
        )}

        {/* ───── Stats ───── */}
        <div className="row g-3 mb-4">
          {stats.map(s => (
            <div className="col-6 col-md-4 col-xl-2" key={s.label}>
              <div className="stat-box">
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ color: s.color }}>
                  {s.value}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ───── Team Productivity ───── */}
        <div className="section-box mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <strong className="section-title">Team Productivity</strong>

            <select
              className="form-select form-select-sm"
              style={{ width: 140 }}
              value={weekOffset}
              onChange={e => setWeekOffset(Number(e.target.value))}
            >
              <option value={0}>This Week</option>
              <option value={1}>Last Week</option>
              <option value={2}>2 Weeks Ago</option>
              <option value={3}>3 Weeks Ago</option>
            </select>
          </div>

          <div className="table-responsive">
            <table className="table table-sm table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Developer</th>
                  <th>Score</th>
                  <th>Grade</th>
                  <th>Done</th>
                  <th>On Time</th>
                  <th>Blocked</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {!teamProd?.developerScores?.length ? (
                  <tr>
                    <td colSpan="8" className="text-center text-muted py-3">
                      No data
                    </td>
                  </tr>
                ) : (
                  teamProd.developerScores.map(d => (
                    <tr key={d.developerId}>
                      <td className="fw-semibold">#{d.rank}</td>
                      <td>{d.username}</td>
                      <td style={{ color: scoreColor(d.score) }}>
                        {d.score}
                      </td>
                      <td>
                        <span
                          className="badge"
                          style={{
                            background: scoreColor(d.score),
                            color: '#fff',
                          }}
                        >
                          {d.grade}
                        </span>
                      </td>
                      <td>{d.tasksCompletedThisWeek}</td>
                      <td>{d.tasksCompletedOnTime}</td>
                      <td
                        style={{
                          color:
                            d.blockedOccurrences > 0 ? '#e01950' : '',
                        }}
                      >
                        {d.blockedOccurrences}
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => showTrend(d.developerId)}
                        >
                          Trend
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Layout>
{/* ✅ Trend Modal — FIXED (same pattern as earlier working modal) */}
{devTrend && (
  <>
    {/* Overlay */}
    <div
      onClick={() => setDevTrend(null)}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.55)',
        zIndex: 1050
      }}
    />

    {/* Modal */}
    <div
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 1051,
        width: '100%',
        maxWidth: '520px'
      }}
    >
      <div className="card shadow-lg">
        <div className="card-header modal-header-custom">
          <strong>{devTrend.username} – 4 Week Trend</strong>
          <button
            className="btn-close btn-close-white float-end"
            onClick={() => setDevTrend(null)}
          />
        </div>

        <div className="card-body">
          {(devTrend.weeklyScores || []).map((w, i) => (
            <div key={i} className="d-flex align-items-center mb-2">
              <small className="text-muted me-2">
                {w.weekStart}
              </small>

              <div className="flex-fill">
                <div className="progress-bar-bg">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${w.score}%`,
                      background: scoreColor(w.score)
                    }}
                  />
                </div>
              </div>

              <small
                className="ms-2 fw-semibold"
                style={{ color: scoreColor(w.score) }}
              >
                {w.score}
              </small>
            </div>
          ))}
        </div>
      </div>
    </div>
  </>
)}
      {/* ───────── Styles (UNCHANGED) ───────── */}
      <style>{`
        :root { --blue: #27235c; }

        .page-heading { color: var(--blue); }

        .stat-box {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          padding: 0.75rem;
        }

        .stat-label {
          font-size: 0.75rem;
          color: #6b7280;
        }

        .stat-value {
          font-size: 1.1rem;
          font-weight: 600;
        }

        .section-box {
          background: #fff;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          padding: 1rem;
        }

        .section-title {
          color: var(--blue);
          font-size: 0.9rem;
        }

        .modal-header-custom {
          background: var(--blue);
          color: #fff;
        }

        .progress-bar-bg {
          height: 6px;
          background: #e5e7eb;
          border-radius: 4px;
        }

        .progress-bar-fill {
          height: 100%;
          border-radius: 4px;
        }
      `}</style>
    </>
  )
}