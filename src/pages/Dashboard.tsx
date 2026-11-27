import { useState, useEffect } from 'react'
import { Folder, FileText, CalendarRange, DatabaseBackup, ChartColumn, Users } from 'lucide-react'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'
import {
  computeYearRange,
  formatYearRange,
  computeDecadeCounts,
  type DecadeCount
} from '@/utils/yearRange'
import PageHeader from '@/components/ui/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import type { PageProps, DashboardStats, UploadsPerStaffRow } from '@/types'

const DAY_MS = 86_400_000

/** Whole days since an ISO timestamp; null when there is no usable date. */
function daysSince(iso: string | null | undefined): number | null {
  if (typeof iso !== 'string' || iso.trim() === '') return null
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return null
  return Math.max(0, Math.floor((Date.now() - time) / DAY_MS))
}

function StatCard({ 
  label, 
  value, 
  helper, 
  icon, 
  tone 
}: { 
  label: string
  value: string | number
  helper: string
  icon: React.ReactNode
  tone: 'navy' | 'gold' | 'green' | 'amber'
}) {
  const toneClasses = {
    navy: 'bg-[#edf2f7] text-[#536d89]',
    gold: 'bg-[#fff6df] text-[#ab7e20]',
    green: 'bg-[#e5f5ee] text-[#2b9b72]',
    amber: 'bg-[#fff6df] text-[#b17f22]'
  }

  const valueClasses = {
    navy: 'text-[#1c2f47]',
    gold: 'text-[#1c2f47]',
    green: 'text-[#278763]',
    amber: 'text-[#a9791d]'
  }

  return (
    <div className="surface-card rounded-lg p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="label-caps">{label}</div>
          <div className={cn(
            'mt-2 text-[27px] font-bold tracking-[-.04em]',
            valueClasses[tone]
          )}>
            {value}
          </div>
        </div>
        <div className={cn('rounded-full p-2.5', toneClasses[tone])}>
          {icon}
        </div>
      </div>
      <div className="mt-1 text-[11px] text-[#8490a0]">{helper}</div>
    </div>
  )
}

function DecadesSection({ decades }: { decades: DecadeCount[] }) {
  const max = decades.reduce((highest, entry) => Math.max(highest, entry.count), 0)

  return (
    <section className="surface-card rounded-lg">
      <div className="border-b border-[#e8ebef] px-5 py-4">
        <h2 className="text-sm font-bold text-[#1c2f47]">Documents by decade</h2>
        <p className="mt-0.5 text-[11px] text-[#8a95a5]">
          How the archive is spread across the years on each document.
        </p>
      </div>

      {decades.length > 0 ? (
        <div className="space-y-3 px-5 py-4">
          {decades.map((entry) => (
            <div key={entry.decade} className="grid grid-cols-[56px_1fr_32px] items-center gap-3">
              <span className="mono text-[11px] text-[#617084]">{entry.label}</span>
              <div className="h-2.5 overflow-hidden rounded-full bg-[#edf2f7]">
                <div
                  className="h-full rounded-full bg-[#24558d]"
                  style={{ width: `${max > 0 ? (entry.count / max) * 100 : 0}%` }}
                />
              </div>
              <span className="text-right text-[11px] font-bold text-[#263950]">{entry.count}</span>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ChartColumn}
          title="No documents yet"
          body="Documents added to the archive will be grouped by decade here."
        />
      )}
    </section>
  )
}

function UploadsPerStaffSection({ rows, total }: { rows: UploadsPerStaffRow[]; total: number }) {
  const max = rows.reduce((highest, row) => Math.max(highest, row.count), 0)

  return (
    <section className="surface-card rounded-lg">
      <div className="border-b border-[#e8ebef] px-5 py-4">
        <h2 className="text-sm font-bold text-[#1c2f47]">Uploads per staff</h2>
        <p className="mt-0.5 text-[11px] text-[#8a95a5]">
          Documents archived by each account.
        </p>
      </div>

      {rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#e8ebef] bg-[#fafbfc] text-[10px] uppercase tracking-[.1em] text-[#8a96a5]">
                <th className="px-5 py-3 font-bold">Staff</th>
                <th className="px-4 py-3 font-bold">Documents uploaded</th>
                <th className="px-4 py-3 font-bold">Share</th>
                <th className="px-5 py-3 font-bold">Last upload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf0f3]">
              {rows.map((row) => (
                <tr key={row.staff_name}>
                  <td className="px-5 py-3.5 text-xs font-bold text-[#263950]">{row.staff_name}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-[#edf2f7]">
                        <div
                          className="h-full rounded-full bg-[#24558d]"
                          style={{ width: `${max > 0 ? (row.count / max) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-[#263950]">{row.count}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#617084]">
                    {total > 0 ? Math.round((row.count / total) * 100) : 0}%
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#718096]">
                    {formatDate(row.last_upload_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title="No uploads yet"
          body="Documents added to the archive will be counted per staff account here."
        />
      )}
    </section>
  )
}

function Dashboard({ user }: PageProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // F2: oldest and newest year in the archive, from the documents' year field.
  const yearRange = computeYearRange(stats?.documentYears)
  const yearValue = formatYearRange(yearRange)
  const yearHelper = yearRange ? `Oldest ${yearRange.oldest} · Newest ${yearRange.newest}` : 'Add documents to start the range'
  const decades = computeDecadeCounts(stats?.documentYears)

  const backupDays = daysSince(stats?.lastBackupAt)
  const backupValue = backupDays === null ? 'Never' : formatDate(stats?.lastBackupAt)
  const backupHelper = backupDays === null
    ? 'No backup has been made yet'
    : `${backupDays} day${backupDays === 1 ? '' : 's'} ago`
  const backupTone: 'green' | 'amber' = backupDays === null || backupDays > 7 ? 'amber' : 'green'

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    setIsLoading(true)
    try {
      const result = await window.electronAPI.getDashboardStats()
      if (result.success) {
        setStats(result.stats)
      }
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#24558d] border-r-transparent"></div>
          <p className="mt-3 text-sm text-[#8490a0]">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // For Regular Staff - read-only view
  if (user.role === 'user') {
    return (
      <div className="mx-auto max-w-[1420px] p-5 sm:p-7">
        <PageHeader
          eyebrow="Registrar e-Archiving System"
          title="Archive Dashboard"
          description="Your read-only view of student records."
        />

        <div className="grid gap-4 md:grid-cols-3">
          <StatCard
            label="Student records"
            value={stats?.totalStudents || 0}
            helper="Available for search"
            icon={<Folder size={17} />}
            tone="navy"
          />
          <StatCard
            label="Indexed documents"
            value={stats?.totalDocuments || 0}
            helper="Available to view and print"
            icon={<FileText size={17} />}
            tone="gold"
          />
          <StatCard
            label="Years covered"
            value={yearValue}
            helper={yearHelper}
            icon={<CalendarRange size={17} />}
            tone="green"
          />
        </div>

        <div className="mt-5">
          <DecadesSection decades={decades} />
        </div>
      </div>
    )
  }

  // For Admin Users - full dashboard
  return (
    <div className="mx-auto max-w-[1420px] p-5 sm:p-7">
      <PageHeader
        eyebrow="Registrar e-Archiving System"
        title="Archive Dashboard"
        description="Current state of the local student document archive."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Student records"
          value={stats?.totalStudents || 0}
          helper="Students archived in this system"
          icon={<Folder size={17} />}
          tone="navy"
        />
        <StatCard
          label="Total documents"
          value={stats?.totalDocuments || 0}
          helper="Documents stored in the archive"
          icon={<FileText size={17} />}
          tone="gold"
        />
        <StatCard
          label="Years covered"
          value={yearValue}
          helper={yearHelper}
          icon={<CalendarRange size={17} />}
          tone="green"
        />
        <StatCard
          label="Last backup"
          value={backupValue}
          helper={backupHelper}
          icon={<DatabaseBackup size={17} />}
          tone={backupTone}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <DecadesSection decades={decades} />
        <UploadsPerStaffSection
          rows={stats?.uploadsPerStaff ?? []}
          total={stats?.totalDocuments ?? 0}
        />
      </div>
    </div>
  )
}

export default Dashboard
