import type { JobListing, JobSource } from '../types/job'

const REMOTIVE_JOBS_URL =
  'https://remotive.com/api/remote-jobs?category=software-dev&limit=30'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function parseJob(value: unknown): JobListing | null {
  if (!isRecord(value)) {
    return null
  }

  const id =
    typeof value.id === 'number'
      ? value.id
      : typeof value.id === 'string'
        ? Number(value.id)
        : Number.NaN

  if (!Number.isFinite(id) || typeof value.title !== 'string' || typeof value.company_name !== 'string') {
    return null
  }

  const tags = Array.isArray(value.tags)
    ? value.tags.filter((tag): tag is string => typeof tag === 'string')
    : []
  const salary = typeof value.salary === 'string' ? value.salary : null
  const url = typeof value.url === 'string' ? value.url : undefined
  const description =
    typeof value.description === 'string' ? value.description : undefined

  return {
    id,
    title: value.title,
    company_name: value.company_name,
    category: readString(value.category, 'Software Development'),
    candidate_required_location: readString(value.candidate_required_location, 'Remote'),
    salary,
    tags,
    ...(url ? { url } : {}),
    ...(description ? { description } : {}),
  }
}

function readJobs(payload: unknown): JobListing[] {
  const rawJobs = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.jobs)
      ? payload.jobs
      : null

  if (rawJobs === null) {
    throw new Error('Format data lowongan tidak sesuai. Pastikan sumber berisi daftar jobs.')
  }

  const jobs = rawJobs.map(parseJob).filter((job): job is JobListing => job !== null)

  if (rawJobs.length > 0 && jobs.length === 0) {
    throw new Error('Data lowongan tidak memiliki format yang dapat digunakan.')
  }

  return jobs
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal })

  if (!response.ok) {
    throw new Error(`Permintaan gagal (${response.status}). Coba lagi atau gunakan fallback lokal.`)
  }

  return response.json() as Promise<unknown>
}

export async function fetchJobListings(
  source: JobSource,
  signal: AbortSignal,
): Promise<JobListing[]> {
  const url = source === 'live' ? REMOTIVE_JOBS_URL : '/magang-fallback.json'
  const payload = await fetchJson(url, signal)

  return readJobs(payload)
}
