import { useEffect, useState } from 'react'
import { FileType, Plus, Trash2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import InlineMessage from '@/components/ui/InlineMessage'
import { useToast } from '@/components/ui/Toast'
import ConfirmDialog from '@/components/ConfirmDialog'
import type { DocumentType, User } from '@/types'

interface DocumentTypesPanelProps {
  user: User
  canDelete: boolean
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'student': return 'bg-[#dceafb] text-[#24558d]'
    case 'administrative': return 'bg-[#e5f5ee] text-[#2b9b72]'
    case 'financial': return 'bg-[#fff6df] text-[#b17f22]'
    case 'audit': return 'bg-[#f0f3f7] text-[#8793a3]'
    default: return 'bg-[#f0f3f7] text-[#8793a3]'
  }
}

// Shared by Settings → Document Types (admin, canDelete) and the staff
// Document Types page (canDelete false).
function DocumentTypesPanel({ user, canDelete }: DocumentTypesPanelProps) {
  const { showError } = useToast()
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([])
  const [showDocTypeModal, setShowDocTypeModal] = useState(false)
  const [newDocTypeName, setNewDocTypeName] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; confirmLabel: string; danger?: boolean; action: () => void } | null>(null)

  useEffect(() => {
    loadDocumentTypes()
  }, [])

  const loadDocumentTypes = async () => {
    const result = await window.electronAPI.getDocumentTypes()
    if (result.success) {
      setDocumentTypes(result.types)
    }
  }

  const handleCreateDocType = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSaving) return

    if (!newDocTypeName.trim()) {
      setMessage({ type: 'error', text: 'Document type name is required' })
      return
    }

    setIsSaving(true)
    try {
      const result = await window.electronAPI.createDocumentType(newDocTypeName, user.id)
      if (result.success) {
        setMessage({ type: 'success', text: 'Document type created!' })
        setShowDocTypeModal(false)
        setNewDocTypeName('')
        loadDocumentTypes()
        setTimeout(() => setMessage({ type: '', text: '' }), 3000)
      } else {
        showError(result.error || 'Failed to create document type')
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteDocType = (docTypeId: number, name: string) => {
    setConfirmDialog({
      title: 'Delete Document Type',
      message: `Delete document type "${name}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
      action: () => executeDeleteDocType(docTypeId)
    })
  }

  const executeDeleteDocType = async (docTypeId: number) => {
    const result = await window.electronAPI.deleteDocumentType(docTypeId, user.id)
    if (result.success) {
      setMessage({ type: 'success', text: 'Document type deleted!' })
      loadDocumentTypes()
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } else {
      showError(result.error || 'Failed to delete document type')
    }
  }

  return (
    <>
      <InlineMessage
        type={message.type as 'error' | 'success' | ''}
        text={message.text}
        onDismiss={() => setMessage({ type: '', text: '' })}
      />

      <div className="surface-card rounded-lg">
        <div className="flex items-center justify-between border-b border-[#e8ebef] px-5 py-4">
          <div>
            <h3 className="text-sm font-bold text-[#1c2f47]">Document Types</h3>
            <p className="mt-0.5 text-[11px] text-[#8a95a5]">
              {documentTypes.length} document type{documentTypes.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => setShowDocTypeModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold transition focus-ring bg-[#24558d] text-white hover:bg-[#1d4778]"
          >
            <Plus size={14} />
            Add Document Type
          </button>
        </div>

        <div className="divide-y divide-[#edf0f3]">
          {documentTypes.map((dt) => (
            <div key={dt.id} className="px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileType size={18} className="text-[#536d89]" />
                <div>
                  <div className="text-sm font-bold text-[#263950]">{dt.name}</div>
                  <div className="mt-1">
                    <span className={cn(
                      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
                      getCategoryColor(dt.category)
                    )}>
                      {dt.category}
                    </span>
                  </div>
                </div>
              </div>
              {canDelete && (
                <button
                  onClick={() => handleDeleteDocType(dt.id, dt.name)}
                  className="rounded p-1.5 text-[#b94843] hover:bg-[#fff0ef] transition"
                  title="Delete document type"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Add Document Type Modal */}
      {showDocTypeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1b2d]/45 p-4 backdrop-blur-[2px]"
          onClick={() => setShowDocTypeModal(false)}
        >
          <div
            className="slide-in max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e7eaf0] px-6 py-4">
              <h2 className="text-base font-bold text-[#172a43]">Add Document Type</h2>
              <button
                onClick={() => setShowDocTypeModal(false)}
                className="rounded p-1 text-[#8a95a5] hover:bg-[#f1f4f7] hover:text-[#1f2e43]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDocType} className="p-6 space-y-4">
              <div>
                <label className="label-caps mb-1.5 block">
                  Document Type Name <span className="text-[#b94843]">*</span>
                </label>
                <input
                  type="text"
                  value={newDocTypeName}
                  onChange={(e) => setNewDocTypeName(e.target.value)}
                  required
                  placeholder="e.g., Transcript of Records"
                  className="h-10 w-full rounded-md border border-[#d9dfe7] bg-white px-3 text-sm text-[#1f2e43] placeholder:text-[#a4adba] outline-none transition focus:border-[#5688bd] focus:ring-2 focus:ring-[#dceafb]"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowDocTypeModal(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold transition focus-ring border border-[#d7dde5] bg-white text-[#34445a] hover:bg-[#f4f6f8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-xs font-bold transition focus-ring bg-[#24558d] text-white hover:bg-[#1d4778] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDialog && (
        <ConfirmDialog
          title={confirmDialog.title}
          message={confirmDialog.message}
          confirmLabel={confirmDialog.confirmLabel}
          danger={confirmDialog.danger}
          onConfirm={() => {
            const action = confirmDialog.action
            setConfirmDialog(null)
            action()
          }}
          onCancel={() => setConfirmDialog(null)}
        />
      )}
    </>
  )
}

export default DocumentTypesPanel
