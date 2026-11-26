import { useEffect, useState } from 'react'
import { fetchJobListings } from '../services/jobService'
import type { JobListing, JobSource } from '../types/job'

export type JobListingsState =
  | { status: 'loading' }
  | { status: 'success'; jobs: JobListing[] }
  | { status: 'error'; message: string }

interface SettledJobListings {
  requestKey: string
  state: Exclude<JobListingsState, { status: 'loading' }>
}

export function useJobListings(source: JobSource, retryKey: number): JobListingsState {
  const [settledListings, setSettledListings] = useState<SettledJobListings | null>(null)
  const requestKey = `${source}:${retryKey}`

  useEffect(() => {
    const controller = new AbortController()

    const loadListings = async () => {
      try {
        const jobs = await fetchJobListings(source, controller.signal)

        if (!controller.signal.aborted) {
          setSettledListings({ requestKey, state: { status: 'success', jobs } })
        }
      } catch (cause) {
        if (controller.signal.aborted) {
          return
        }

        const message =
          cause instanceof Error ? cause.message : 'Terjadi kesalahan saat memuat lowongan.'
        setSettledListings({ requestKey, state: { status: 'error', message } })
      }
    }

    void loadListings()

    return () => controller.abort()
  }, [requestKey, source])

  return settledListings?.requestKey === requestKey
    ? settledListings.state
    : { status: 'loading' }
}
