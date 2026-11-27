import { CalendarClock, Eye, FileText, Ghost, ListChecks, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import type { Application, ApplicationStatus } from '../types/application'
import {
  calculateSkillMatch,
  formatRupiah,
  isGhostingRisk,
  STATUS_LABELS,
} from '../utils/applicationHelpers'
import { findInterviewConflicts } from '../utils/interviewConflicts'
import {
  filterAndSortApplications,
  PIPELINE_SORT_LABELS,
  type PipelineFilters,
  type PipelineSort,
} from '../utils/pipelineFilters'

// Fitur 3 (Boma): War Room Pipeline.
// Tidak menyimpan salinan state lamaran — semua data & aksi datang dari useApplications (Jude) lewat props.

interface ApplicationPipelineProps {
  applications: Application[]
  kaptenSkills: string[]
  onOpenDetail: (appId: string) => void
  onSimulateGhosting: (appId: string) => void
  onDeleteApplication: (appId: string) => void
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'WISHLIST',
  'APPLIED',
  'SCREENING',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
  'GHOSTED',
]

const STATUS_BADGE: Record<ApplicationStatus, string> = {
  WISHLIST: 'bg-slate-100 text-slate-700',
  APPLIED: 'bg-sky-100 text-sky-800',
  SCREENING: 'bg-indigo-100 text-indigo-800',
  INTERVIEW: 'bg-amber-100 text-amber-800',
  OFFER: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-red-100 text-red-700',
  GHOSTED: 'bg-zinc-200 text-zinc-700',
}

function matchColor(score: number): string {
  if (score >= 70) return 'bg-emerald-100 text-emerald-800'
  if (score >= 40) return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-700'
}

const initialFilters: PipelineFilters = {
  keyword: '',
  status: 'ALL',
  ghostingOnly: false,
  sort: 'NEWEST',
}

export function ApplicationPipeline({
  applications,
  kaptenSkills,
  onOpenDetail,
  onSimulateGhosting,
  onDeleteApplication,
}: ApplicationPipelineProps) {
  const [filters, setFilters] = useState<PipelineFilters>(initialFilters)
  const debouncedKeyword = useDebounce(filters.keyword, 300)

  // ===== Derived state (tidak disimpan di useState) =====
  const visibleApplications = filterAndSortApplications(applications, {
    ...filters,
    keyword: debouncedKeyword,
  })
  // Bentrok dicek dari SELURUH data, bukan visibleApplications
  const conflictIds = new Set(
    findInterviewConflicts(applications).flatMap(({ first, second }) => [first.id, second.id]),
  )
  const ghostingCount = applications.filter((app) => isGhostingRisk(app)).length
  const isFiltering =
    filters.keyword.trim() !== '' || filters.status !== 'ALL' || filters.ghostingOnly

  const updateFilter = <K extends keyof PipelineFilters>(key: K, value: PipelineFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  return (
    <div className="space-y-4">
      {/* Filter gabungan */}
      <div className="grid gap-3 rounded-2xl border border-forest/10 bg-white p-4 shadow-sm md:grid-cols-[1.6fr_1fr_1fr_auto] md:items-end">
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-ink/60">Cari lamaran</span>
          <span className="relative block">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              type="search"
              value={filters.keyword}
              onChange={(event) => updateFilter('keyword', event.target.value)}
              placeholder="Perusahaan, posisi, CV, skill..."
              className="w-full rounded-xl border border-forest/15 bg-canvas/60 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-forest"
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold text-ink/60">Status</span>
          <select
            value={filters.status}
            onChange={(event) => updateFilter('status', event.target.value as PipelineFilters['status'])}
            className="w-full rounded-xl border border-forest/15 bg-canvas/60 px-3 py-2.5 text-sm outline-none focus:border-forest"
          >
            <option value="ALL">Semua status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-bold text-ink/60">Urutkan</span>
          <select
            value={filters.sort}
            onChange={(event) => updateFilter('sort', event.target.value as PipelineSort)}
            className="w-full rounded-xl border border-forest/15 bg-canvas/60 px-3 py-2.5 text-sm outline-none focus:border-forest"
          >
            {(Object.keys(PIPELINE_SORT_LABELS) as PipelineSort[]).map((sort) => (
              <option key={sort} value={sort}>
                {PIPELINE_SORT_LABELS[sort]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-forest/15 px-3 py-2.5 text-sm font-bold text-ink/75">
          <input
            type="checkbox"
            checked={filters.ghostingOnly}
            onChange={(event) => updateFilter('ghostingOnly', event.target.checked)}
            className="size-4 accent-forest"
          />
          Hanya Rawan Ghosting ({ghostingCount})
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink/55">
        <span>
          Menampilkan {visibleApplications.length} dari {applications.length} lamaran
        </span>
        {isFiltering && (
          <button
            type="button"
            onClick={() => setFilters(initialFilters)}
            className="rounded-full border border-forest/20 px-3 py-1 font-bold text-forest hover:bg-sage"
          >
            Reset filter
          </button>
        )}
      </div>

      {/* Daftar lamaran */}
      {applications.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-forest/20 bg-white/70 p-8 text-center text-sm font-medium text-ink/60">
          Belum ada lamaran. Simpan lowongan atau catat lamaran secara manual.
        </p>
      ) : visibleApplications.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-forest/20 bg-white/70 p-8 text-center text-sm font-medium text-ink/60">
          Tidak ada lamaran yang cocok dengan filter saat ini.
        </p>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {visibleApplications.map((application) => {
            const match = calculateSkillMatch(application.requiredSkills, kaptenSkills)
            const doneCount = application.checklist.filter((item) => item.done).length
            const totalCount = application.checklist.length
            const progress = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100)
            const ghosting = isGhostingRisk(application)
            const inConflict = conflictIds.has(application.id)
            const canSimulate = application.status === 'APPLIED' || application.status === 'SCREENING'

            return (
              <li
                key={application.id}
                className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
                  inConflict ? 'border-red-300' : ghosting ? 'border-amber-300' : 'border-forest/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-extrabold text-forest">{application.role}</p>
                    <p className="mt-0.5 truncate text-sm font-medium text-ink/60">
                      {application.company} · {application.workMode}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_BADGE[application.status]}`}>
                    {STATUS_LABELS[application.status]}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <span className={`rounded-full px-2.5 py-1 ${matchColor(match.score)}`}>
                    Match {match.score}%
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-ink/70">
                    <FileText size={13} /> CV: {application.cvVersion ?? '-'}
                  </span>
                  {ghosting && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-white">
                      <Ghost size={13} /> Rawan Ghosting
                    </span>
                  )}
                  {application.status === 'INTERVIEW' && application.interviewDateTime && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                        inConflict ? 'bg-red-600 text-white' : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      <CalendarClock size={13} />
                      {application.interviewDateTime.replace('T', ' ')}
                      {inConflict && ' · Bentrok'}
                    </span>
                  )}
                  {application.status === 'OFFER' && application.salaryOffer !== undefined && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800">
                      {formatRupiah(application.salaryOffer)}
                    </span>
                  )}
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs font-bold text-ink/60">
                    <span className="inline-flex items-center gap-1">
                      <ListChecks size={13} /> Checklist
                    </span>
                    <span>
                      {doneCount}/{totalCount}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-sage">
                    <div className="h-full bg-forest transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(application.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-bold text-white hover:bg-forest-dark"
                  >
                    <Eye size={14} /> Detail
                  </button>
                  {canSimulate && (
                    <button
                      type="button"
                      onClick={() => onSimulateGhosting(application.id)}
                      className="rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                    >
                      Simulasi +15 Hari
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteApplication(application.id)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
