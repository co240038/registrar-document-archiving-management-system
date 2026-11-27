import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, UserPlus, FilePlus2, Settings, FileText } from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import DocumentViewerModal from '@/components/DocumentViewerModal'
import { canAddDocuments, canAddStudents } from '@/utils/access'
import { formatDate, formatStudentYear } from '@/utils/format'
import type { PageProps, ArchiveDocument } from '@/types'

interface QuickAction {
  label: string
  description: string
  to: string
  icon: React.ReactNode
}

function Home({ user }: PageProps) {
  const navigate = useNavigate()

  const [query, setQuery] = useState('')
  const [recentDocuments, setRecentDocuments] = useState<ArchiveDocument[]>([])
  const [isLoadingRecent, setIsLoadingRecent] = useState(true)
  // Same dedicated viewing interface as the Search and Students pages
  const [viewingDoc, setViewingDoc] = useState<ArchiveDocument | null>(null)

  const actions: QuickAction[] = [
    {
      label: 'Search documents',
      description: 'Find archived records by student or document type.',
      to: '/search',
      icon: <Search size={18} />
    }
  ]

  if (canAddStudents(user)) {
    actions.push({
      label: 'Add student',
      description: 'Create a student record before filing documents.',
      to: '/students',
      icon: <UserPlus size={18} />
    })
  }

  if (canAddDocuments(user)) {
    actions.push({
      label: 'Add document',
      description: 'Import a file or scan a document with the camera.',
      to: '/import',
      icon: <FilePlus2 size={18} />
    })
  }

  if (user.role === 'admin') {
    actions.push({
      label: 'Users and backups',
      description: 'Manage accounts, permissions and archive backups.',
      to: '/settings',
      icon: <Settings size={18} />
    })
  }

  useEffect(() => {
    loadRecentDocuments()
  }, [])

  const loadRecentDocuments = async () => {
    setIsLoadingRecent(true)
    try {
      const result = await window.electronAPI.getRecentDocuments()
      if (result.success) {
        setRecentDocuments(result.documents)
      }
    } catch (error) {
      console.error('Error loading recent documents:', error)
    } finally {
      setIsLoadingRecent(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const term = query.trim()
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : '/search')
  }

  return (
    <div className="mx-auto max-w-[1420px] p-5 sm:p-7">
      <PageHeader
        eyebrow="Registrar e-Archiving System"
        title={`Welcome, ${user.username}`}
        description={`You are signed in as ${user.role === 'admin' ? 'Administrator' : 'Regular Staff'}.`}
      />

      <section className="surface-card rounded-lg p-5">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a97a7]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by student name, student number, or document…"
              aria-label="Search documents"
              className="h-11 w-full rounded-md border border-[#d9dfe7] bg-white pl-11 pr-3 text-sm outline-none focus:border-[#5688bd] focus:ring-2 focus:ring-[#dceafb]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#24558d] px-5 text-sm font-bold text-white transition hover:bg-[#1d4778] focus-ring"
          >
            <Search size={16} />
            Search
          </button>
        </form>
      </section>

      <section className="surface-card mt-5 rounded-lg p-5">
        <h2 className="text-sm font-bold text-[#1c2f47]">Quick actions</h2>
        <p className="mt-0.5 text-[11px] text-[#8a95a5]">
          Jump straight to the work you do most often.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {actions.map((action) => (
            <button
              key={action.to}
              onClick={() => navigate(action.to)}
              className="flex h-full flex-col items-start gap-2 rounded-lg border border-[#e3e8ee] bg-white p-4 text-left transition hover:border-[#b9cde4] hover:bg-[#f8fafc]"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#dceafb] text-[#24558d]">
                {action.icon}
              </span>
              <span className="text-sm font-bold text-[#263950]">{action.label}</span>
              <span className="text-[11px] leading-4 text-[#8a95a5]">{action.description}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="surface-card mt-5 rounded-lg">
        <div className="flex items-center justify-between border-b border-[#e8ebef] px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-[#1c2f47]">Recent Documents</h2>
            <p className="mt-0.5 text-[11px] text-[#8a95a5]">
              Latest documents added to the archive. Select a row to open the file.
            </p>
          </div>
          <Link
            to="/search"
            className="text-xs font-bold text-[#24558d] transition hover:text-[#1d4778] hover:underline"
          >
            View all
          </Link>
        </div>

        {isLoadingRecent ? (
          <div className="flex items-center justify-center py-10">
            <div className="text-center">
              <div className="inline-block h-7 w-7 animate-spin rounded-full border-4 border-solid border-[#24558d] border-r-transparent"></div>
              <p className="mt-2 text-xs text-[#8490a0]">Loading recent documents...</p>
            </div>
          </div>
        ) : recentDocuments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#e8ebef] bg-[#fafbfc] text-[10px] uppercase tracking-[.1em] text-[#8a96a5]">
                  <th className="px-5 py-3 font-bold">Student</th>
                  <th className="px-4 py-3 font-bold">Document Type</th>
                  <th className="px-4 py-3 font-bold">File Name</th>
                  <th className="px-4 py-3 font-bold">Archived By</th>
                  <th className="px-5 py-3 font-bold">Date Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf0f3]">
                {recentDocuments.map((doc) => (
                  <tr
                    key={doc.id}
                    className="cursor-pointer transition hover:bg-slate-50"
                    onClick={() => setViewingDoc(doc)}
                  >
                    <td className="px-5 py-3.5">
                      {doc.first_name ? (
                        <>
                          <div className="text-xs font-bold text-[#263950]">
                            {doc.first_name} {doc.last_name}
                          </div>
                          <div className="mono mt-0.5 text-[10px] text-[#8995a4]">
                            {formatStudentYear(doc)}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-[#8a95a5]">General document</div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#617084]">
                      {doc.document_type}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="mono max-w-[250px] truncate text-[11px] text-[#4a5b70]">
                        {doc.file_name}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#617084]">
                      {doc.created_by_name}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#718096]">
                      {formatDate(doc.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title="No recent documents"
            body="Documents added to the archive will appear here."
          />
        )}
      </section>

      {viewingDoc && (
        <DocumentViewerModal
          doc={viewingDoc}
          siblings={recentDocuments.filter(
            (d) => d.student_id === viewingDoc.student_id && d.document_type_id === viewingDoc.document_type_id
          )}
          userId={user.id}
          userRole={user.role}
          onClose={() => setViewingDoc(null)}
          onUpdate={loadRecentDocuments}
        />
      )}
    </div>
  )
}

export default Home
