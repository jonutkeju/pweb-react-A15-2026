import { TriangleAlert } from 'lucide-react'
import type { Application } from '../types/application'
import { findInterviewConflicts } from '../utils/interviewConflicts'

// Fitur 3 (Boma): Banner Bentrok Jadwal.
// Menerima SELURUH applications (bukan hasil filter), jadi tetap tampil walau filter aktif.

interface InterviewConflictBannerProps {
  applications: Application[]
}

function formatSchedule(value: string | undefined): string {
  if (!value) return '-'
  return new Date(value).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function InterviewConflictBanner({ applications }: InterviewConflictBannerProps) {
  // Derived state: dihitung ulang setiap render dari data utama
  const conflicts = findInterviewConflicts(applications, 60)

  if (conflicts.length === 0) return null

  return (
    <div
      role="alert"
      className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-900 sm:px-8"
    >
      <div className="mx-auto flex max-w-7xl items-start gap-3">
        <TriangleAlert size={20} className="mt-0.5 shrink-0 text-red-600" />
        <div>
          <p className="font-extrabold">
            Peringatan bentrok jadwal interview ({conflicts.length} pasangan &lt; 60 menit)
          </p>
          <ul className="mt-1 space-y-0.5 font-medium">
            {conflicts.map(({ first, second, differenceMinutes }) => (
              <li key={`${first.id}-${second.id}`}>
                {first.role} @ {first.company} ({formatSchedule(first.interviewDateTime)}) ↔{' '}
                {second.role} @ {second.company} ({formatSchedule(second.interviewDateTime)}) —
                selisih {Math.round(differenceMinutes)} menit
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
