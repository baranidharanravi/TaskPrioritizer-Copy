import { useEffect, useState } from 'react'
import Layout from '../../components/Layout.jsx'
import api from '../../api/axios.js'

const fmtDT = d =>
  d
    ? new Date(d).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '--'

export default function RequestsPage () {
  const [delegations, setDelegations] = useState([])
  const [drops, setDrops] = useState([])
  const [tab, setTab] = useState('delegations')
  const [msg, setMsg] = useState(null)

  // confirm: { type: 'delegation' | 'drop', id, approve }
  const [confirm, setConfirm] = useState(null)
  const [loading, setLoading] = useState(false)

  /* ───────────────── LOAD DATA ───────────────── */

  const load = async () => {
    try {
      const res = await api.get('/manager/pending-requests')
      setDelegations(res.data.delegations || [])
      setDrops(res.data.drops || [])
    } catch (err) {
      setMsg({
        type: 'danger',
        text: err.response?.data?.message || 'Failed to load requests.',
      })
    }
  }

  useEffect(() => {
    load()
  }, [])

  /* ───────────────── APPROVE / REJECT ───────────────── */

  const doAction = async () => {
    if (!confirm) return
    setLoading(true)

    try {
      if (confirm.type === 'delegation') {
        await api.post(`/manager/delegations/${confirm.id}/approve`, {
          approve: confirm.approve,
        })
      } else {
        await api.post(`/manager/drops/${confirm.id}/approve`, {
          approve: confirm.approve,
        })
      }

      setMsg({
        type: confirm.approve ? 'success' : 'warning',
        text: confirm.approve
          ? 'Request approved successfully.'
          : 'Request rejected.',
      })

      await load()
    } catch (err) {
      setMsg({
        type: 'danger',
        text: err.response?.data?.message || 'Action failed.',
      })
    } finally {
      setConfirm(null)
      setLoading(false)
    }
  }

  /* ───────────────── COUNTS ───────────────── */

  const pendDel = delegations.filter(r => r.status === 'PENDING').length
  const pendDrop = drops.filter(r => r.status === 'PENDING').length

  /* ───────────────── TABLE RENDER ───────────────── */

  const renderTable = (rows, type) => (
    <div className="bg-white rounded-3 shadow-sm">
      <div className="table-responsive">
        <table className="table table-hover mb-0" style={{ fontSize: '0.87rem' }}>
          <thead className="table-light">
            <tr>
              <th>Task</th>
              <th>Requested By</th>
              <th>Reason</th>
              <th>Requested At</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!rows.length ? (
              <tr>
                <td colSpan="6" className="text-center text-muted py-4">
                  No {type} requests
                </td>
              </tr>
            ) : (
              rows.map(r => (
                <tr key={r.id}>
                  <td className="fw-semibold" style={{ maxWidth: '140px' }}>
                    {r.task?.title || '--'}
                  </td>
                  <td>{r.requestedBy?.username || '--'}</td>
                  <td
                    className="text-muted"
                    style={{ maxWidth: '220px', fontSize: '0.83rem' }}
                  >
                    {r.reason}
                  </td>
                  <td className="text-muted" style={{ fontSize: '0.82rem' }}>
                    {fmtDT(r.createdAt)}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        r.status === 'PENDING'
                          ? 'bg-warning text-dark'
                          : r.status === 'APPROVED'
                          ? 'bg-success'
                          : 'bg-danger'
                      }`}
                      style={{ fontSize: '0.72rem' }}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td>
                    {r.status === 'PENDING' && (
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-success"
                          style={{ fontSize: '0.73rem' }}
                          onClick={() =>
                            setConfirm({ type, id: r.id, approve: true })
                          }
                        >
                          ✓ Approve
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          style={{ fontSize: '0.73rem' }}
                          onClick={() =>
                            setConfirm({ type, id: r.id, approve: false })
                          }
                        >
                          ✗ Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )

  /* ───────────────── UI ───────────────── */

  return (
    <Layout title="Pending Requests">
      <h5 className="page-title">
        <i className="bi bi-bell-fill me-2" />
        Pending Requests
      </h5>

      {msg && (
        <div className={`alert alert-${msg.type} alert-dismissible py-2`}>
          {msg.text}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMsg(null)}
          />
        </div>
      )}

      {/* Tabs */}
      <div className="d-flex gap-2 mb-3">
        {[
          ['delegations', 'Delegations', pendDel],
          ['drops', 'Drop Requests', pendDrop],
        ].map(([v, l, cnt]) => (
          <button
            key={v}
            className={`btn btn-sm ${
              tab === v ? 'btn-primary' : 'btn-outline-secondary'
            }`}
            style={{ borderRadius: '20px' }}
            onClick={() => setTab(v)}
          >
            {l}
            {cnt > 0 && (
              <span className="badge bg-danger ms-1">
                {cnt}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'delegations'
        ? renderTable(delegations, 'delegation')
        : renderTable(drops, 'drop')}

      {/* ✅ CONFIRM MODAL — opens over page */}
      {confirm && (
        <>
          {/* Overlay */}
          <div
            onClick={() => setConfirm(null)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.55)',
              zIndex: 1050,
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
              maxWidth: '380px',
              width: '100%',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div className="card shadow-lg">
              <div className="card-body text-center p-4">
                <i
                  className={`bi bi-${
                    confirm.approve
                      ? 'check-circle-fill text-success'
                      : 'x-circle-fill text-danger'
                  }`}
                  style={{
                    fontSize: '2.5rem',
                    display: 'block',
                    marginBottom: '0.75rem',
                  }}
                />
                <h6 className="fw-bold">
                  {confirm.approve ? 'Approve' : 'Reject'} Request?
                </h6>
                <p className="text-muted small">
                  {confirm.approve
                    ? 'The task will be updated based on approval.'
                    : 'The request will be rejected.'}
                </p>
                <div className="d-flex gap-2 justify-content-center">
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setConfirm(null)}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    className={`btn btn-sm btn-${
                      confirm.approve ? 'success' : 'danger'
                    }`}
                    onClick={doAction}
                    disabled={loading}
                  >
                    {loading ? 'Processing...' : 'Confirm'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}
