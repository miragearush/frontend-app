import { useEffect, useState, useRef } from 'react'
import PropTypes from 'prop-types'
import { uploadDocuments, fetchDocuments } from '../api/bookings.js'

/**
 * UploadDocumentsModal
 * - Left sidebar: tabs for each guest passport + "Payment confirmation"
 * - Right: drag-and-drop / click-to-upload area + list of uploaded files
 */
export default function UploadDocumentsModal({ booking, onClose, onSuccess }) {
  const guests = booking.personalDetails?.length
    ? booking.personalDetails.map(p => `${p.firstName} ${p.lastName}`)
    : ['Guest']

  const tabs = [...guests.map(g => `Passport ${g}`), 'Payment confirmation']

  const [activeTab, setActiveTab] = useState(tabs[0])
  const [docs, setDocs] = useState({}) // { tabName: [{ id?, fileName, type, base64, sizeBytes, isNew }] }
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  function buildDocMap(data) {
    const docMap = {}
    tabs.forEach(t => { docMap[t] = [] })

    if (data.guestDocuments) {
      for (const gd of data.guestDocuments) {
        const tabName = `Passport ${gd.userName}`
        if (docMap[tabName]) {
          docMap[tabName] = gd.documents.map(d => ({
            id: d.id,
            fileName: d.fileName,
            type: d.type,
            sizeBytes: d.sizeBytes,
            isNew: false,
          }))
        }
      }
    }

    if (data.payments) {
      docMap['Payment confirmation'] = data.payments.map(d => ({
        id: d.id,
        fileName: d.fileName,
        type: d.type,
        sizeBytes: d.sizeBytes,
        isNew: false,
      }))
    }

    return docMap
  }

  // Load existing documents
  useEffect(() => {
    fetchDocuments(booking.id)
      .then(data => {
        setDocs(buildDocMap(data))
      })
      .catch(() => {
        const docMap = {}
        tabs.forEach(t => { docMap[t] = [] })
        setDocs(docMap)
      })
      .finally(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function processFileRead(file, isPassportTab) {
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result.split(',')[1]
      const newDoc = {
        id: null,
        fileName: file.name,
        type: file.name.split('.').pop() || 'pdf',
        base64,
        sizeBytes: file.size,
        isNew: true,
      }
      setDocs(prev => ({
        ...prev,
        [activeTab]: isPassportTab ? [newDoc] : [...(prev[activeTab] || []), newDoc],
      }))
    }
    reader.readAsDataURL(file)
  }

  function handleFileSelect(files) {
    const newFiles = Array.from(files)
    const isPassportTab = activeTab.startsWith('Passport')

    // For passport tabs, only allow one file (replace existing)
    const filesToProcess = isPassportTab ? [newFiles[0]] : newFiles

    filesToProcess.forEach(file => {
      if (!file) return
      processFileRead(file, isPassportTab)
    })

    // Reset input so selecting the same file again triggers onChange
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleDrop(e) {
    e.preventDefault()
    handleFileSelect(e.dataTransfer.files)
  }

  function handleRemove(idx) {
    setDocs(prev => ({
      ...prev,
      [activeTab]: prev[activeTab].filter((_, i) => i !== idx),
    }))
  }

  async function handleSave() {
    setError(null)
    setSaving(true)
    try {
      // Build payload per OpenAPI spec
      const payments = (docs['Payment confirmation'] || []).map(d => ({
        fileName: d.fileName,
        type: d.type,
        base64encodedDocument: d.base64 || d.id || '', // existing docs won't have base64 re-sent
      }))

      const guestDocuments = guests.map(g => {
        const tabName = `Passport ${g}`
        return {
          userName: g,
          documents: (docs[tabName] || []).map(d => ({
            fileName: d.fileName,
            type: d.type,
            base64encodedDocument: d.base64 || d.id || '',
          })),
        }
      })

      await uploadDocuments(booking.id, { payments, guestDocuments })
      onSuccess()
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to upload documents')
    } finally {
      setSaving(false)
    }
  }

  const currentDocs = docs[activeTab] || []

  function formatSize(bytes) {
    if (!bytes) return ''
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="relative w-full max-w-[700px] rounded-xl bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-xl font-bold text-[var(--color-text)]">Upload documents</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="flex h-[300px] items-center justify-center text-[var(--color-muted)]">Loading…</div>
        ) : (
          <div className="flex min-h-[350px]">
            {/* Left sidebar - tabs */}
            <div className="w-[220px] border-r p-4">
              {tabs.map(tab => {
                const hasFiles = (docs[tab] || []).length > 0
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`mb-1 flex w-full items-center justify-between rounded px-3 py-2.5 text-left text-[13px] font-medium transition-colors ${
                      activeTab === tab
                        ? 'bg-[#e8f4fa] text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{tab}</span>
                    {hasFiles && (
                      <svg className="ml-2 h-4 w-4 shrink-0 text-green-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="8 12 11 15 16 9" />
                      </svg>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Right content */}
            <div className="flex-1 p-5">
              <p className="mb-3 text-sm font-semibold text-slate-700">Add attachments</p>

              {/* Drop zone */}
              <button
                type="button"
                className="mb-4 flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 py-8 text-center transition-colors hover:border-[var(--color-primary)] hover:bg-[#f0f9ff] cursor-pointer p-0"
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
              >
                <svg className="mb-2 h-7 w-7 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>
                <span className="text-sm text-slate-500">Click to upload or drag and drop</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple={activeTab === 'Payment confirmation'}
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
                onChange={e => { handleFileSelect(e.target.files); e.target.value = '' }}
              />

              {/* File list */}
              {currentDocs.length > 0 && (
                <ul className="space-y-2">
                  {currentDocs.map((doc, idx) => (
                    <li key={doc.id || doc.fileName + idx} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <svg className="h-5 w-5 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" />
                        </svg>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-slate-800">{doc.fileName}</p>
                          <p className="text-[11px] text-slate-400">{formatSize(doc.sizeBytes)}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemove(idx)}
                        className="ml-2 shrink-0 text-slate-400 hover:text-red-500"
                        title="Remove"
                      >
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t px-6 py-4">
          {error && <span className="mr-auto text-xs text-red-600">{error}</span>}
          <button
            onClick={onClose}
            className="rounded-[10px] border-2 border-[var(--color-primary)] px-6 py-2.5 text-[13px] font-bold text-[var(--color-primary)] hover:bg-blue-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-[10px] bg-[var(--color-primary)] px-6 py-2.5 text-[13px] font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:bg-[var(--color-primary-disabled)]"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}

UploadDocumentsModal.propTypes = {
  booking: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    personalDetails: PropTypes.arrayOf(PropTypes.shape({
      firstName: PropTypes.string,
      lastName: PropTypes.string,
    })),
    adults: PropTypes.number,
    children: PropTypes.number,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
}