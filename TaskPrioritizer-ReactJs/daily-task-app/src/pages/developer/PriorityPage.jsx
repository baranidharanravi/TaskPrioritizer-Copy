import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'

/* ───────── Constants ───────── */

const Q_LABEL = {
  Q1_DO_FIRST: 'Q1 Do First',
  Q2_SCHEDULE: 'Q2 Schedule',
  Q3_DELEGATE: 'Q3 Delegate',
  Q4_ELIMINATE: 'Q4 Eliminate',
}

const Q_COLOR = {
  Q1_DO_FIRST: '#e01950',
  Q2_SCHEDULE: '#27235c',
  Q3_DELEGATE: '#97247e',
  Q4_ELIMINATE: '#6c757d',
}

const Q_CLASS = {
  Q1_DO_FIRST: 'q1',
  Q2_SCHEDULE: 'q2',
  Q3_DELEGATE: 'q3',
  Q4_ELIMINATE: 'q4',
}

const S_LABEL = {
  CREATED: 'Created',
  IN_PROGRESS: 'In Progress',
  BLOCKED: 'Blocked',
  COMPLETED: 'Completed',
}

const S_BSC = {
  CREATED: 'secondary',
  IN_PROGRESS: 'primary',
  BLOCKED: 'danger',
  COMPLETED: 'success',
}

const QUADRANT_OPTIONS = [
  {
    quadrant: 'Q1_DO_FIRST',
    label: 'Q1 — Do First',
    color: '#e01950',
    icon: 'bi-exclamation-circle-fill',
    desc: 'Urgent & Important — Do immediately',
  },
  {
    quadrant: 'Q2_SCHEDULE',
    label: 'Q2 — Schedule',
    color: '#27235c',
    icon: 'bi-calendar-check-fill',
    desc: 'Important, Not Urgent — Plan & schedule',
  },
  {
    quadrant: 'Q3_DELEGATE',
    label: 'Q3 — Delegate',
    color: '#97247e',
    icon: 'bi-person-check-fill',
    desc: 'Urgent, Not Important — Delegate if possible',
  },
  {
    quadrant: 'Q4_ELIMINATE',
    label: 'Q4 — Eliminate',
    color: '#6c757d',
    icon: 'bi-x-circle-fill',
    desc: 'Low priority — Consider dropping',
  },
]

/* ───────── Component ───────── */

export default function PriorityPage() {
  const [tasks, setTasks] = useState([])
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  const [selTask, setSelTask] = useState(null)
  const [quadrant, setQuadrant] = useState('')

  /* ───────── Load Tasks ───────── */

  const loadTasks = async () => {
    try {
      const r = await api.get('/developer/tasks')
      setTasks(r.data || [])
    } catch (err) {
      setMsg({
        type: 'danger',
        text: err.response?.data?.message || 'Failed to load tasks',
      })
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  /* ───────── Modal Handlers ───────── */

  const openModal = task => {
    setSelTask(task)
    setQuadrant('')
  }

  const closeModal = () => {
    setSelTask(null)
    setQuadrant('')
  }

  /* ───────── Priority Override ───────── */

  const handleOverride = async e => {
    e.preventDefault()
    if (!quadrant) return

    setLoading(true)
    try {
      await api.patch(
        `/developer/tasks/${selTask.id}/priority`,
        { quadrant }
      )

      setMsg({
        type: 'success',
        text: `Priority changed to "${Q_LABEL[quadrant]}"`,
      })

      closeModal()
      loadTasks()
    } catch (err) {
      setMsg({
        type: 'danger',
        text: err.response?.data?.message || 'Priority update failed',
      })
    } finally {
      setLoading(false)
    }
  }

  const activeTasks = tasks.filter(t => t.status !== 'COMPLETED')

  /* ───────── UI ───────── */

  return (
    <Layout title="Priority Override">
      <h5 className="page-title mb-3">
        <i className="bi bi-flag-fill me-2" />
        Priority Override
      </h5>

      {msg && (
        <div className={`alert alert-${msg.type} py-2`}>
          {msg.text}
          <button className="btn-close" onClick={() => setMsg(null)} />
        </div>
      )}

      {/* Task Grid */}
      <div className="task-grid">
        {activeTasks.map(t => (
          <div key={t.id} className={`task-card ${Q_CLASS[t.quadrant]}`}>
            {t.quadrantOverridden && (
              <span className="overridden-tag">
                <i className="bi bi-pencil-fill me-1" />
                Overridden
              </span>
            )}

            <div className="fw-semibold mb-1">{t.title}</div>

            <div className="mb-2">
              <span
                className="badge text-white me-1"
                style={{ background: Q_COLOR[t.quadrant] }}
              >
                {Q_LABEL[t.quadrant]}
              </span>

              <span className={`badge bg-${S_BSC[t.status]}`}>
                {S_LABEL[t.status]}
              </span>
            </div>

            <button
              className="btn btn-sm w-100 text-white"
              style={{
                background: 'linear-gradient(135deg,#97247e,#27235c)',
                border: 'none',
              }}
              onClick={() => openModal(t)}
            >
              <i className="bi bi-flag me-1" />
              {t.quadrantOverridden ? 'Change Override' : 'Override Priority'}
            </button>
          </div>
        ))}
      </div>

      {/* Override Modal */}
      {selTask && (
        <>
          <div
            onClick={closeModal}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.55)',
              zIndex: 1050,
            }}
          />

          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1051,
              maxWidth: '900px',
              width: '100%',
            }}
            onClick={e => e.stopPropagation()}
          >
            <form className="card shadow-lg" onSubmit={handleOverride}>
              <div
                className="card-header text-white fw-bold"
                style={{
                  background: 'linear-gradient(135deg,#97247e,#27235c)',
                }}
              >
                <i className="bi bi-flag-fill me-2" />
                Override Priority
              </div>

              <div className="card-body">
                <div className="row g-3">
                  {QUADRANT_OPTIONS.map(q => (
                    <div className="col-md-6" key={q.quadrant}>
                      <label
                        className="border rounded-3 p-3 d-flex gap-3 h-100"
                        style={{
                          cursor: 'pointer',
                          background:
                            quadrant === q.quadrant
                              ? q.color + '22'
                              : '#fff',
                          borderColor:
                            quadrant === q.quadrant
                              ? q.color
                              : '#dee2e6',
                        }}
                      >
                        <input
                          type="radio"
                          className="d-none"
                          name="quadrant"
                          value={q.quadrant}
                          checked={quadrant === q.quadrant}
                          onChange={() => setQuadrant(q.quadrant)}
                        />
                        <i
                          className={`bi ${q.icon}`}
                          style={{ color: q.color, fontSize: '1.6rem' }}
                        />
                        <div>
                          <div
                            className="fw-bold"
                            style={{ color: q.color }}
                          >
                            {q.label}
                          </div>
                          <small className="text-muted">
                            {q.desc}
                          </small>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-footer d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-sm text-white"
                  disabled={!quadrant || loading}
                  style={{
                    background:
                      'linear-gradient(135deg,#97247e,#27235c)',
                    border: 'none',
                  }}
                >
                  {loading ? 'Applying…' : 'Apply Override'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </Layout>
  )
}
``