import type { Application, ApplicationStatus } from '../types/application'
import { isGhostingRisk } from './applicationHelpers'

// Fitur 3 (Boma): fungsi murni untuk filter gabungan + sorting War Room Pipeline.

export type PipelineSort = 'NEWEST' | 'INTERVIEW_SOONEST' | 'OFFER_HIGHEST'

export interface PipelineFilters {
  keyword: string
  status: ApplicationStatus | 'ALL'
  ghostingOnly: boolean
  sort: PipelineSort
}

export const PIPELINE_SORT_LABELS: Record<PipelineSort, string> = {
  NEWEST: 'Terbaru',
  INTERVIEW_SOONEST: 'Jadwal Interview Terdekat',
  OFFER_HIGHEST: 'Offer Tertinggi',
}

function toTimestamp(value: string | undefined): number {
  if (!value) return Number.NaN
  return Date.parse(value)
}

function compareApplications(first: Application, second: Application, sort: PipelineSort): number {
  if (sort === 'INTERVIEW_SOONEST') {
    const firstTime = toTimestamp(first.interviewDateTime)
    const secondTime = toTimestamp(second.interviewDateTime)
    const firstValid = first.status === 'INTERVIEW' && Number.isFinite(firstTime)
    const secondValid = second.status === 'INTERVIEW' && Number.isFinite(secondTime)

    // Lamaran tanpa jadwal interview selalu ditaruh di bawah
    if (firstValid && secondValid) return firstTime - secondTime
    if (firstValid) return -1
    if (secondValid) return 1
  }

  if (sort === 'OFFER_HIGHEST') {
    const firstOffer = first.salaryOffer ?? -1
    const secondOffer = second.salaryOffer ?? -1
    if (firstOffer !== secondOffer) return secondOffer - firstOffer
  }

  // Default & tie-breaker: yang terakhir diperbarui tampil paling atas
  return toTimestamp(second.lastUpdatedAt) - toTimestamp(first.lastUpdatedAt)
}

export function filterAndSortApplications(
  applications: Application[],
  filters: PipelineFilters,
  nowMs: number = Date.now(),
): Application[] {
  const keyword = filters.keyword.trim().toLocaleLowerCase()

  return applications
    .filter((application) => {
      if (filters.status !== 'ALL' && application.status !== filters.status) return false
      if (filters.ghostingOnly && !isGhostingRisk(application, nowMs)) return false
      if (!keyword) return true

      const haystack = [
        application.company,
        application.role,
        application.cvVersion ?? '',
        ...application.requiredSkills,
      ]
        .join(' ')
        .toLocaleLowerCase()

      return haystack.includes(keyword)
    })
    // .filter() sudah menghasilkan array baru, jadi .sort() tidak memutasi state asli
    .sort((first, second) => compareApplications(first, second, filters.sort))
}
