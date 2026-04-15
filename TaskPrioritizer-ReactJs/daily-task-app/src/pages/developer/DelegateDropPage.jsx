import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'

/* ───────────────── Constants ───────────────── */

const Q_COLOR = {
  Q1_DO_FIRST: '#e01950',
  Q2_SCHEDULE: '#27235c',
  Q3_DELEGATE: '#97247e',
  Q4_ELIMINATE: '#6c757d'
}

const Q_LABEL = {
  Q1_DO_FIRST: 'Q1',
  Q2_SCHEDULE: 'Q2',
  Q3_DELEGATE: 'Q3',
  Q4_ELIMINATE: 'Q4'
}

const STATUS_LABEL = {
  CREATED: 'Created',
  IN_PROGRESS: 'In Progress',
  BLOCKED: 'Blocked',
  COMPLETED: 'Completed'
}

/* ───────────────── Component ───────────────── */

export default function DelegateDropPage () {
  const [tasks, setTasks] = useState([])
  const [msg, setMsg] = useState(null)

  const [delTaskId, setDelTaskId] = useState('')
  const [delReason, setDelReason] = useState('')
  const [dropTaskId, setDropTaskId] = useState('')
  const [dropReason, setDropReason] = useState('')

  const [delegating, setDelegating] = useState(false)
  const [dropping, setDropping] = useState(false)

  /* ───────────────── Load Tasks ───────────────── */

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

  /* ───────────────── Helpers ───────────────── */

  const activeTasks = tasks.filter(
    t => t.status !== 'COMPLETED' && !t.dropped
  )

  const taskPreview = taskId => {
    const t = tasks.find(x => x.id === Number(taskId))
    if (!t) return null

    return (
      <div className="bg-light border rounded p-2 mt-2 small">
        <div className="fw-bold">{t.title}</div>
        <div className="d-flex gap-1 mt-1 flex-wrap">
          <span
            className="badge text-white"
            style={{ background: Q_COLOR[t.quadrant] }}
          >
            {Q_LABEL[t.quadrant]}
          </span>
          <span className="badge bg-secondary">
            {STATUS_LABEL[t.status]}
          </span>
        </div>
        {t.description && (
          <div className="text-muted mt-1">{t.description}</div>
        )}
      </div>
    )
  }

  const autoClearMsg = () =>
    setTimeout(() => setMsg(null), 4000)

  /* ───────────────── Delegate ───────────────── */

  const submitDelegation = async e => {
    e.preventDefault()

    if (!delTaskId || !delReason.trim()) {
      setMsg({ type: 'danger', text: 'Task and reason are required.' })
      return
    }

    try {
      setDelegating(true)
      await api.post(`/developer/tasks/${delTaskId}/delegate`, {
        reason: delReason
      })

      setMsg({
        type: 'success',
        text: 'Delegation request submitted successfully.'
      })

      setDelTaskId('')
      setDelReason('')
      loadTasks()
      autoClearMsg()
    } catch (err) {
      setMsg({
        type: 'danger',
        text:
          err.response?.data?.message ||
          'A delegation request is already pending for this task.'
      })
    } finally {
      setDelegating(false)
    }
  }

  /* ───────────────── Drop ───────────────── */

  const submitDrop = async e => {
    e.preventDefault()

    if (!dropTaskId || !dropReason.trim()) {
      setMsg({ type: 'danger', text: 'Task and reason are required.' })
      return
    }

    try {
      setDropping(true)
      await api.post(`/developer/tasks/${dropTaskId}/drop`, {
        reason: dropReason
      })

      setMsg({
        type: 'success',
        text: 'Drop request submitted successfully.'
      })

      setDropTaskId('')
      setDropReason('')
      loadTasks()
      autoClearMsg()
    } catch (err) {
      setMsg({
        type: 'danger',
        text:
          err.response?.data?.message ||
          'A drop request is already pending for this task.'
      })
    } finally {
      setDropping(false)
    }
  }

  /* ───────────────── UI ───────────────── */

  return (
    <Layout title="Delegate / Drop">
      <h5 className="page-title mb-3">
        Delegate & Drop Requests
      </h5>

      {msg && (
        <div className={`alert alert-${msg.type}`}>
          {msg.text}
        </div>
      )}

      <div className="row g-4">
        {/* ── Delegate ── */}
        <div className="col-md-6">
          <form
            onSubmit={submitDelegation}
            className="card shadow-sm p-4 h-100"
          >
            <h6 className="fw-bold mb-3">Request Delegation</h6>

            <select
              className="form-select"
              value={delTaskId}
              onChange={e => setDelTaskId(e.target.value)}
            >
              <option value="">Select a task</option>
              {activeTasks.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>

            {taskPreview(delTaskId)}

            <textarea
              className="form-control mt-3"
              rows={4}
              placeholder="Reason for delegation"
              value={delReason}
              onChange={e => setDelReason(e.target.value)}
            />

            <button
              className="btn btn-warning w-100 mt-3"
              disabled={delegating}
            >
              {delegating ? 'Submitting...' : 'Submit Delegation'}
            </button>
          </form>
        </div>

        {/* ── Drop ── */}
        <div className="col-md-6">
          <form
            onSubmit={submitDrop}
            className="card shadow-sm p-4 h-100"
          >
            <h6 className="fw-bold mb-3">Request Drop</h6>

            <select
              className="form-select"
              value={dropTaskId}
              onChange={e => setDropTaskId(e.target.value)}
            >
              <option value="">Select a task</option>
              {activeTasks.map(t => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>

            {taskPreview(dropTaskId)}

            <textarea
              className="form-control mt-3"
              rows={4}
              placeholder="Reason for dropping"
              value={dropReason}
              onChange={e => setDropReason(e.target.value)}
            />

            <button
              className="btn btn-danger w-100 mt-3"
              disabled={dropping}
            >
              {dropping ? 'Submitting...' : 'Submit Drop'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  )
}