import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import api from '../../api/axios'

/* ───────────────── Constants ───────────────── */

const QUADRANTS = {
  Q1_DO_FIRST: 'Q1 Do First',
  Q2_SCHEDULE: 'Q2 Schedule',
  Q3_DELEGATE: 'Q3 Delegate',
  Q4_ELIMINATE: 'Q4 Eliminate',
}

const STATUS = {
  CREATED: 'Created',
  IN_PROGRESS: 'In Progress',
  BLOCKED: 'Blocked',
  COMPLETED: 'Completed',
}

/* ✅ Same colors as PriorityPage */

const Q_COLOR = {
  Q1_DO_FIRST: '#e01950',
  Q2_SCHEDULE: '#27235c',
  Q3_DELEGATE: '#97247e',
  Q4_ELIMINATE: '#6c757d',
}

const S_BSC = {
  CREATED: 'secondary',
  IN_PROGRESS: 'primary',
  BLOCKED: 'danger',
  COMPLETED: 'success',
}

/* ───────────────── Helpers ───────────────── */

const fmt = d => (d ? new Date(d).toLocaleString('en-IN') : '--')

/* ───────────────── Component ───────────────── */

export default function MyTasksPage() {
  const [tasks, setTasks] = useState([])
  const [filters, setFilters] = useState({
    quadrant: 'ALL',
    status: 'ALL',
    search: '',
  })

  const [modal, setModal] = useState({ type: null, task: null })
  const [status, setStatus] = useState('')
  const [reason, setReason] = useState('')
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  /* ─────────── API ─────────── */

  const loadTasks = async () => {
    try {
      const res = await api.get('/developer/tasks')
      setTasks(res.data)
    } catch {
      setMsg({ type: 'danger', text: 'Failed to load tasks' })
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  /* ─────────── Status Update ─────────── */

  const updateStatus = async e => {
    e.preventDefault()
    if (!status) return

    if (status === 'BLOCKED' && !reason.trim()) {
      setMsg({ type: 'danger', text: 'Reason required for Blocked status' })
      return
    }

    try {
      setLoading(true)
      await api.patch(`/developer/tasks/${modal.task.id}/status`, {
        status,
        reason: reason || undefined,
      })
      setMsg({ type: 'success', text: 'Status updated successfully' })
      closeModal()
      loadTasks()
    } catch (err) {
      setMsg({
        type: 'danger',
        text: err.response?.data?.message || 'Status update failed',
      })
    } finally {
      setLoading(false)
    }
  }

  const openModal = (type, task) => {
    setModal({ type, task })
    setStatus(task?.status || '')
    setReason('')
  }

  const closeModal = () => setModal({ type: null, task: null })

  /* ─────────── Filtering ─────────── */

  const filtered = tasks.filter(t => {
    if (filters.quadrant !== 'ALL' && t.quadrant !== filters.quadrant)
      return false
    if (filters.status !== 'ALL' && t.status !== filters.status) return false
    if (
      filters.search &&
      !t.title.toLowerCase().includes(filters.search.toLowerCase())
    )
      return false
    return true
  })

  /* ─────────── UI ─────────── */

  return (
    <Layout title="My Tasks">
      <h4 className="mb-3">My Tasks ({tasks.length})</h4>

      {msg && (
        <div className={`alert alert-${msg.type}`}>{msg.text}</div>
      )}

      {/* Filters */}
      <div className="d-flex gap-2 mb-3 flex-wrap">
        <select
          className="form-select w-auto"
          value={filters.quadrant}
          onChange={e =>
            setFilters(f => ({ ...f, quadrant: e.target.value }))
          }
        >
          <option value="ALL">All Quadrants</option>
          {Object.keys(QUADRANTS).map(q => (
            <option key={q} value={q}>
              {QUADRANTS[q]}
            </option>
          ))}
        </select>

        <select
          className="form-select w-auto"
          value={filters.status}
          onChange={e =>
            setFilters(f => ({ ...f, status: e.target.value }))
          }
        >
          <option value="ALL">All Status</option>
          {Object.keys(STATUS).map(s => (
            <option key={s} value={s}>
              {STATUS[s]}
            </option>
          ))}
        </select>

        <input
          className="form-control w-25"
          placeholder="Search"
          value={filters.search}
          onChange={e =>
            setFilters(f => ({ ...f, search: e.target.value }))
          }
        />
      </div>

      {/* Task Cards */}
      {filtered.map(t => (
        <div key={t.id} className="card mb-2 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h6 className="fw-bold mb-1">{t.title}</h6>
                <div className="text-muted small">{t.description}</div>
              </div>

              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => openModal('status', t)}
              >
                Update Status
              </button>
            </div>

            {/* ✅ Colored badges */}
            <div className="mt-2">
              <span
                className="badge text-white me-2"
                style={{ background: Q_COLOR[t.quadrant] }}
              >
                {QUADRANTS[t.quadrant]}
              </span>

              <span className={`badge bg-${S_BSC[t.status]}`}>
                {STATUS[t.status]}
              </span>
            </div>

            <div className="small text-muted mt-2">
              Due: {fmt(t.deadline)}
            </div>
          </div>
        </div>
      ))}

      {/* Status Modal */}
      {modal.type === 'status' && (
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
              width: '100%',
              maxWidth: '400px',
            }}
            onClick={e => e.stopPropagation()}
          >
            <form className="card shadow-lg" onSubmit={updateStatus}>
              <div className="card-header fw-bold">
                Update Status
                <button
                  type="button"
                  className="btn-close float-end"
                  onClick={closeModal}
                />
              </div>

              <div className="card-body">
                <label className="form-label fw-semibold">Status</label>

                <select
                  className="form-select"
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  {Object.keys(STATUS).map(s => (
                    <option key={s} value={s} disabled={s === 'CREATED'}>
                      {STATUS[s]}
                    </option>
                  ))}
                </select>

                {status === 'BLOCKED' && (
                  <textarea
                    className="form-control mt-3"
                    placeholder="Reason for blocking"
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    required
                  />
                )}
              </div>

              <div className="card-footer d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button className="btn btn-primary" disabled={loading}>
                  {loading ? 'Updating…' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </Layout>
  )
}