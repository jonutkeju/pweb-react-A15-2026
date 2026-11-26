export type JobSource = 'live' | 'fallback'

export interface JobListing {
  id: number
  title: string
  company_name: string
  category: string
  candidate_required_location: string
  salary: string | null
  tags: string[]
  url?: string
  description?: string
}
