import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'

/* -------------------------------- Utilities -------------------------------- */

const scoreColor = s =>
  s >= 80 ? '#198754' :
  s >= 50 ? '#f59e0b' :
  '#e01950'

const normalizeScore = s =>
  s <= 1 ? Math.round(s * 100) : Math.round(s)

const formatDate = d =>
  d ? new Date(d).toLocaleDateString() : '—'

/* -------------------------------- Component -------------------------------- */

export default function TeamPage () {
  const [developers, setDevelopers] = useState([])
  const [selected, setSelected] = useState(null)
  const [weekScore, setWeekScore] = useState(null)
  const [msg, setMsg] = useState(null)

  const [showAdd, setShowAdd] = useState(false)
  const [developerId, setDeveloperId] = useState('')

  /* ------------------------------ Load developers ------------------------------ */

  const loadDevelopers = async () => {
    try {
      const res = await api.get('/manager/developers')
      setDevelopers(res.data || [])
    } catch (err) {
      console.error('Failed to load developers', err)
    }
  }

  useEffect(() => {
    loadDevelopers()
  }, [])

  /* -------------------------- Select developer & productivity -------------------------- */

  const selectDev = async (dev) => {
    if (selected?.id === dev.id) {
      setSelected(null)
      setWeekScore(null)
      return
    }

    setSelected(dev)
    setWeekScore(null)

    try {
      const res = await api.get(`/manager/productivity/${dev.id}?weeks=1`)
      const data = res.data
      setWeekScore(Array.isArray(data?.weeklyScores) ? data.weeklyScores[0] : null)
    } catch {
      setWeekScore(null)
    }
  }

  /* ------------------------------ Add developer ------------------------------ */

  const handleAdd = async (e) => {
    e.preventDefault()
    try {
      await api.post('/manager/developers', {
        developerId: Number(developerId)
      })
      setMsg({ type: 'success', text: 'Developer added to team' })
      setShowAdd(false)
      setDeveloperId('')
      loadDevelopers()
    } catch (err) {
      setMsg({
        type: 'danger',
        text: err.response?.data?.message || 'Failed to add developer'
      })
    }
  }

  const score = weekScore ? normalizeScore(weekScore.score) : 0

  /* -------------------------------- Render -------------------------------- */

  return (
    <Layout title="Team">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="page-title mb-0">
          <i className="bi bi-people-fill me-2" />
          Team Developers
        </h5>
        <button
          className="btn btn-sm btn-purple"
          onClick={() => setShowAdd(true)}
        >
          <i className="bi bi-person-plus-fill me-1" />
          Add Developer
        </button>
      </div>

      {/* Message */}
      {msg && (
        <div className={`alert alert-${msg.type} py-2`}>
          {msg.text}
          <button className="btn-close" onClick={() => setMsg(null)} />
        </div>
      )}

      <div className="row g-4">
        {/* Developer List */}
        <div className={selected ? 'col-lg-7' : 'col-12'}>
          <div className="card shadow-sm">
            <div className="card-header fw-semibold">
              Developers
            </div>
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Email</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {!developers.length ? (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-4">
                      No developers in team
                    </td>
                  </tr>
                ) : developers.map(d => (
                  <tr
                    key={d.id}
                    className={selected?.id === d.id ? 'table-active' : ''}
                  >
                    <td>{d.id}</td>
                    <td className="fw-semibold">
                      <i className="bi bi-person-circle me-2 text-primary" />
                      {d.username}
                    </td>
                    <td>{d.email}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => selectDev(d)}
                      >
                        {selected?.id === d.id ? 'Hide' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Productivity Panel */}
        {selected && (
          <div className="col-lg-5">
            <div className="card shadow-sm">
              <div
                className="card-header text-white"
                style={{ background: '#97247e' }}
              >
                {selected.username} – Weekly Productivity
              </div>
              <div className="card-body">
                {weekScore ? (
                  <>
                    <div
                      className="display-6 fw-bold"
                      style={{ color: scoreColor(score) }}
                    >
                      {score}
                    </div>

                    <span
                      className="badge mb-2"
                      style={{ background: scoreColor(score), color: '#fff' }}
                    >
                      {weekScore.grade}
                    </span>

                    <div className="text-muted small mb-3">
                      {formatDate(weekScore.weekStart)} – {formatDate(weekScore.weekEnd)}
                    </div>

                    <div className="progress mb-3" style={{ height: 6 }}>
                      <div
                        className="progress-bar"
                        style={{
                          width: `${score}%`,
                          background: scoreColor(score)
                        }}
                      />
                    </div>

                    <div className="row text-center g-2">
                      {[
                        ['Assigned', weekScore.totalAssignedTasks],
                        ['Completed', weekScore.tasksCompletedThisWeek],
                        ['On Time', weekScore.tasksCompletedOnTime],
                        ['Blocked', weekScore.blockedOccurrences],
                      ].map(([label, value]) => (
                        <div key={label} className="col-6">
                          <div className="fw-bold">{value}</div>
                          <div className="small text-muted">{label}</div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-center text-muted">
                    No productivity data available
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ✅ Add Developer Modal */}
      {showAdd && (
        <>
          <div
            onClick={() => setShowAdd(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 1050
            }}
          />

          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1051,
              maxWidth: '360px',
              width: '100%'
            }}
            onClick={e => e.stopPropagation()}
          >
            <form onSubmit={handleAdd} className="card shadow-lg">
              <div
                className="card-header text-white fw-bold"
                style={{ background: '#97247e' }}
              >
                Add Developer
              </div>
              <div className="card-body">
                <label className="form-label fw-semibold">
                  Developer User ID
                </label>
                <input
                  type="number"
                  className="form-control"
                  value={developerId}
                  onChange={e => setDeveloperId(e.target.value)}
                  required
                />
              </div>
              <div className="card-footer d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-secondary w-50"
                  onClick={() => setShowAdd(false)}
                >
                  Cancel
                </button>
                <button className="btn btn-purple w-50">
                  Add
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </Layout>
  )
}

