import PageHeader from '@/components/ui/PageHeader'
import DocumentTypesPanel from '@/components/DocumentTypesPanel'
import { canDeleteDocumentTypes } from '@/utils/access'
import type { PageProps } from '@/types'

// Staff page: reachable only through the "Can add document types" switch.
// Delete access is controlled by the "Can delete document types" permission.
function DocumentTypes({ user }: PageProps) {
  return (
    <div className="mx-auto max-w-[1420px] p-5 sm:p-7">
      <PageHeader
        eyebrow="Documents"
        title="Document Types"
        description="Add the kinds of documents the archive can file."
      />
      <DocumentTypesPanel user={user} canDelete={canDeleteDocumentTypes(user)} />
    </div>
  )
}

export default DocumentTypes
