import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { fetchDocuments } from '../api/bookings.js'
import ModalOverlay, { ModalCloseButton } from './ModalOverlay.jsx'

function formatSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  return `${Math.round(bytes / 1024)} KB`
}

export default function DocumentsModal({ bookingId, onClose }) {
  const [docs, setDocs] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchDocuments(bookingId)
        setDocs(data)
      } catch (e) {
        console.error('Failed to fetch documents', e)
        setDocs({ payments: [], guestDocuments: [] })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [bookingId])

  const allDocs = []
  if (docs) {
    for (const p of (docs.payments || [])) {
      allDocs.push({ id: p.id, name: p.fileName, size: p.sizeBytes, url: p.s3Url, base64: p.base64Content })
    }
    for (const g of (docs.guestDocuments || [])) {
      for (const d of (g.documents || [])) {
        allDocs.push({ id: d.id, name: d.fileName, size: d.sizeBytes, url: d.s3Url, base64: d.base64Content })
      }
    }
  }

  return (
    <ModalOverlay onClose={onClose} maxWidth="480px">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-[var(--color-text)]">Documents</h2>
          <ModalCloseButton onClose={onClose} />
        </div>

        {loading && (
          <div className="py-8 text-center text-[var(--color-muted)]">Loading documents...</div>
        )}
        {!loading && allDocs.length === 0 && (
          <div className="py-8 text-center text-[var(--color-muted)]">No documents uploaded yet.</div>
        )}
        {!loading && allDocs.length > 0 && (
          <div className="space-y-3">
            {allDocs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between py-2">
                <div className="flex items-center gap-3">
                  <svg className="h-5 w-5 text-[var(--color-muted)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <div>
                    <div className="text-sm font-medium text-[var(--color-text)]">{doc.name}</div>
                    {doc.size && <div className="text-xs text-[var(--color-muted)]">{formatSize(doc.size)}</div>}
                  </div>
                </div>
                {doc.url && (
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Download
                  </a>
                )}
                {!doc.url && doc.base64 && (
                  <a
                    href={`data:application/octet-stream;base64,${doc.base64}`}
                    download={doc.name}
                    className="text-sm font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Download
                  </a>
                )}
                {!doc.url && !doc.base64 && (
                  <span className="text-xs text-[var(--color-muted)]">Stored</span>
                )}
              </div>
            ))}
          </div>
        )}
    </ModalOverlay>
  )
}

DocumentsModal.propTypes = {
  bookingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onClose: PropTypes.func.isRequired,
}