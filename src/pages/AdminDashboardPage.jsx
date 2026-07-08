import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useAuth } from '../auth/AuthContext.jsx'
import Navbar from '../components/Navbar.jsx'
import Toast from '../components/Toast.jsx'
import { getAdminUsers, inviteUser, blockUser, activateUser, archiveUser, unarchiveUser, deleteUser } from '../api/admin.js'

/* ─── small reusable pieces ─── */

function StatusBadge({ status }) {
  const colors = {
    ACTIVE: 'bg-green-100 text-green-800',
    BLOCKED: 'bg-red-100 text-red-800',
    INVITED: 'bg-yellow-100 text-yellow-800',
    ARCHIVED: 'bg-gray-100 text-gray-600',
  }
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  )
}

StatusBadge.propTypes = {
  status: PropTypes.string,
}

/* ─── Add User Modal ─── */

function AddUserModal({ open, onClose, onSubmit, roleLabel }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!open) return null

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Email is required.')
      return
    }
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setLoading(true)
    try {
      await onSubmit(email.trim())
      setEmail('')
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to add user.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-md rounded-md bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-4 text-lg font-bold text-[var(--color-text)]">Add {roleLabel}</h3>
        <form onSubmit={handleSubmit}>
          <label htmlFor="add-user-email" className="mb-1 block text-sm font-medium text-[var(--color-text)]">Email address</label>
          <input
            id="add-user-email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError('') }}
            placeholder={`Enter ${roleLabel.toLowerCase()} email`}
            className="mb-1 w-full rounded border border-[var(--color-border)] px-3 py-2.5 text-sm outline-none focus:border-[var(--color-border-focus)] focus:ring-1 focus:ring-[var(--color-border-focus)]"
            autoFocus
          />
          {error && <p className="mb-3 text-xs text-[var(--color-error)]">{error}</p>}
          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={() => { setEmail(''); setError(''); onClose() }}
              className="rounded border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-text)] hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50">
              {loading ? 'Sending...' : 'Send Invitation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

AddUserModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  onSubmit: PropTypes.func,
  roleLabel: PropTypes.string,
}

/* ─── Confirm Action Modal ─── */

function ConfirmActionModal({ open, onClose, onConfirm, title, message, confirmLabel, loading }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-sm rounded-md bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="mb-2 text-lg font-bold text-[var(--color-text)]">{title}</h3>
        <p className="mb-5 text-sm text-[var(--color-muted)]">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onClose}
            className="rounded border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-text)] hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className="rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50">
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

ConfirmActionModal.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  onConfirm: PropTypes.func,
  title: PropTypes.string,
  message: PropTypes.string,
  confirmLabel: PropTypes.string,
  loading: PropTypes.bool,
}

/* ─── Users Table ─── */

function UsersTable({ users, onBlock, onActivate, onArchive, onUnarchive, onDelete, loading, roleLabel, currentUserId }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-primary)] border-t-transparent" />
      </div>
    )
  }

  if (!users.length) {
    return (
      <div className="py-16 text-center text-sm text-[var(--color-muted)]">
        No {roleLabel.toLowerCase()}s found.
      </div>
    )
  }

  const isSelf = (u) => u.id === currentUserId

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--color-border)] text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Last Login</th>
            <th className="px-4 py-3">Date Added</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50/60 transition-colors">
              <td className="px-4 py-3 font-medium text-[var(--color-text)]">
                {u.firstName || u.lastName ? `${u.firstName} ${u.lastName}`.trim() : '—'}
              </td>
              <td className="px-4 py-3 text-[var(--color-muted)]">{u.email}</td>
              <td className="px-4 py-3 text-[var(--color-muted)]">{u.lastLoginAt || '—'}</td>
              <td className="px-4 py-3 text-[var(--color-muted)]">{u.createdAt || '—'}</td>
              <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-2">
                  {u.status === 'ACTIVE' && !isSelf(u) && (
                    <button onClick={() => onBlock(u)}
                      className="rounded border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors">
                      Block
                    </button>
                  )}
                  {u.status === 'BLOCKED' && (
                    <button onClick={() => onActivate(u)}
                      className="rounded border border-green-200 bg-green-50 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-100 transition-colors">
                      Activate
                    </button>
                  )}
                  {u.status === 'ARCHIVED' && (
                    <button onClick={() => onUnarchive(u)}
                      className="rounded border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors">
                      Unarchive
                    </button>
                  )}
                  {u.status !== 'ARCHIVED' && !isSelf(u) && (
                    <button onClick={() => onArchive(u)}
                      className="rounded border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                      Archive
                    </button>
                  )}
                  {!isSelf(u) && (
                    <button onClick={() => onDelete(u)}
                      title="Delete user"
                      className="rounded border border-red-200 bg-white p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                      </svg>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

UsersTable.propTypes = {
  users: PropTypes.array,
  onBlock: PropTypes.func,
  onActivate: PropTypes.func,
  onArchive: PropTypes.func,
  onUnarchive: PropTypes.func,
  onDelete: PropTypes.func,
  loading: PropTypes.bool,
  roleLabel: PropTypes.string,
  currentUserId: PropTypes.string,
}

/* ─── Pagination ─── */

function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <button disabled={page === 0} onClick={() => onPageChange(page - 1)}
        className="rounded border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-gray-50 disabled:opacity-40">
        Previous
      </button>
      <span className="text-xs text-[var(--color-muted)]">
        Page {page + 1} of {totalPages}
      </span>
      <button disabled={page >= totalPages - 1} onClick={() => onPageChange(page + 1)}
        className="rounded border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] hover:bg-gray-50 disabled:opacity-40">
        Next
      </button>
    </div>
  )
}

Pagination.propTypes = {
  page: PropTypes.number,
  totalPages: PropTypes.number,
  onPageChange: PropTypes.func,
}

/* ─── Tab Content: User List ─── */

function UserListTab({ role, roleLabel }) {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showArchived, setShowArchived] = useState(false)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [showAddModal, setShowAddModal] = useState(false)
  const [confirmAction, setConfirmAction] = useState(null) // { type, user }
  const [actionLoading, setActionLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getAdminUsers(role, showArchived, page, 20)
      setUsers(data.content || [])
      setTotalPages(data.totalPages || 0)
    } catch (err) {
      console.error(err)
      setToast({ title: 'Error', message: 'Failed to load users.' })
    } finally {
      setLoading(false)
    }
  }, [role, showArchived, page])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  // Auto-refresh every 30s so name/email changes by agents are reflected
  useEffect(() => {
    const interval = setInterval(fetchUsers, 30000)
    return () => clearInterval(interval)
  }, [fetchUsers])

  const handleInvite = async (email) => {
    const res = await inviteUser(email, role)
    setToast({ title: 'Success', message: res.message || `${roleLabel} invitation sent successfully.` })
    fetchUsers()
  }

  const handleAction = async () => {
    if (!confirmAction) return
    setActionLoading(true)
    try {
      let res
      if (confirmAction.type === 'block') res = await blockUser(confirmAction.user.id)
      else if (confirmAction.type === 'activate') res = await activateUser(confirmAction.user.id)
      else if (confirmAction.type === 'archive') res = await archiveUser(confirmAction.user.id)
      else if (confirmAction.type === 'unarchive') res = await unarchiveUser(confirmAction.user.id)
      else if (confirmAction.type === 'delete') res = await deleteUser(confirmAction.user.id)
      setToast({ title: 'Success', message: res?.message || `${roleLabel} list updated successfully.` })
      fetchUsers()
    } catch (err) {
      setToast({ title: 'Error', message: err.message || 'Action failed.' })
    } finally {
      setActionLoading(false)
      setConfirmAction(null)
    }
  }

  const actionTitles = {
    block: 'Block User',
    activate: 'Activate User',
    archive: 'Archive User',
    unarchive: 'Unarchive User',
    delete: 'Delete User',
  }
  const actionMessages = {
    block: (u) => `Are you sure you want to block ${u.email}? They will not be able to log in. All their listed tours will be hidden and ongoing bookings will be cancelled.`,
    activate: (u) => `Are you sure you want to activate ${u.email}?`,
    archive: (u) => `Are you sure you want to archive ${u.email}?`,
    unarchive: (u) => `Are you sure you want to unarchive ${u.email}? They will be restored to active status.`,
    delete: (u) => `Are you sure you want to permanently delete ${u.email}? This action cannot be undone.`,
  }
  const actionLabels = {
    block: 'Block',
    activate: 'Activate',
    archive: 'Archive',
    unarchive: 'Unarchive',
    delete: 'Delete',
  }

  return (
    <div>
      {toast && (
        <Toast title={toast.title} message={toast.message} onClose={() => setToast(null)} />
      )}

      {/* Toolbar */}
      <div className="mb-4 flex items-center justify-between">
        <label className="flex items-center gap-2 text-sm text-[var(--color-text)] cursor-pointer select-none">
          <input type="checkbox" checked={showArchived} onChange={(e) => { setShowArchived(e.target.checked); setPage(0) }}
            className="h-4 w-4 rounded border-gray-300 text-[var(--color-primary)] focus:ring-[var(--color-primary)]" />
          Show Archived Users
        </label>
        <button onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] transition-colors">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add {roleLabel}
        </button>
      </div>

      <UsersTable
        users={users}
        loading={loading}
        roleLabel={roleLabel}
        currentUserId={currentUser?.id}
        onBlock={(u) => setConfirmAction({ type: 'block', user: u })}
        onActivate={(u) => setConfirmAction({ type: 'activate', user: u })}
        onArchive={(u) => setConfirmAction({ type: 'archive', user: u })}
        onUnarchive={(u) => setConfirmAction({ type: 'unarchive', user: u })}
        onDelete={(u) => setConfirmAction({ type: 'delete', user: u })}
      />

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <AddUserModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleInvite}
        roleLabel={roleLabel}
      />

      <ConfirmActionModal
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleAction}
        title={confirmAction ? actionTitles[confirmAction.type] : ''}
        message={confirmAction ? actionMessages[confirmAction.type](confirmAction.user) : ''}
        confirmLabel={confirmAction ? actionLabels[confirmAction.type] : ''}
        loading={actionLoading}
      />
    </div>
  )
}

UserListTab.propTypes = {
  role: PropTypes.string,
  roleLabel: PropTypes.string,
}

/* ─── Reports Tab ─── */

function ReportsTab() {
  const navigate = useNavigate()
  const reportLinks = [
    { label: 'Reports Dashboard', path: '/reports', desc: 'View overall reports and analytics' },
    { label: 'Reports History', path: '/reports/history', desc: 'Browse past generated reports' },
    { label: 'Agent Analytics', path: '/reports/agents', desc: 'View travel agent performance' },
    { label: 'Sales Analytics', path: '/reports/sales', desc: 'Revenue and sales data' },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {reportLinks.map((r) => (
        <button key={r.path} onClick={() => navigate(r.path)}
          className="rounded-md border border-[var(--color-border)] bg-white p-5 text-left shadow-sm hover:border-[var(--color-primary)] hover:shadow-md transition-all">
          <h3 className="text-base font-semibold text-[var(--color-text)]">{r.label}</h3>
          <p className="mt-1 text-sm text-[var(--color-muted)]">{r.desc}</p>
        </button>
      ))}
    </div>
  )
}

/* ─── Main Page ─── */

const TABS = [
  { key: 'agents', label: 'Travel Agents List' },
  { key: 'admins', label: 'Admins List' },
  { key: 'reports', label: 'Reports' },
]

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('agents')

  return (
    <div className="min-h-screen bg-[var(--color-page-bg)]">
      <Navbar user={user} />

      <div className="mx-auto max-w-6xl px-6 py-8">
        {/* Header */}
        <h1 className="mb-6 text-2xl font-bold text-[var(--color-text)]">Configuration Dashboard</h1>

        {/* Tabs */}
        <div className="mb-6 flex gap-1 rounded-md bg-white p-1 shadow-sm border border-[var(--color-border)]">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 rounded px-4 py-2.5 text-sm font-semibold transition-colors ${
                activeTab === tab.key
                  ? 'bg-[var(--color-primary)] text-white shadow-sm'
                  : 'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="rounded-md border border-[var(--color-border)] bg-white p-6 shadow-sm">
          {activeTab === 'agents' && <UserListTab role="TRAVEL_AGENT" roleLabel="Travel Agent" />}
          {activeTab === 'admins' && <UserListTab role="ADMIN" roleLabel="Admin" />}
          {activeTab === 'reports' && <ReportsTab />}
        </div>

        {/* Info notice */}
        <div className="mt-4 rounded border border-blue-200 bg-blue-50 p-4">
          <p className="text-xs text-blue-700">
            <strong>Note:</strong> Management of e-mail lists affects only new user registrations. Changes do not impact existing accounts.
          </p>
        </div>
      </div>
    </div>
  )
}

