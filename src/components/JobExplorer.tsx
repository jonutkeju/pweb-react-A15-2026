import { ArrowDownWideNarrow, BriefcaseBusiness, Database, RotateCw, Search, Wifi } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import { useJobListings } from '../hooks/useJobListings'
import type { Application } from '../types/application'
import type { JobListing, JobSource } from '../types/job'
import { getSkillMatch } from '../utils/skillMatch'
import JobCard from './JobCard'

interface JobExplorerProps {
  skills: string[]
  applications: Application[]
  applicationsReady: boolean
  onSaveJob: (job: JobListing) => void
}

function JobExplorer({ skills, applications, applicationsReady, onSaveJob }: JobExplorerProps) {
  const [source, setSource] = useState<JobSource>('live')
  const [retryKey, setRetryKey] = useState(0)
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('Semua kategori')
  const debouncedKeyword = useDebounce(keyword, 400)
  const listingsState = useJobListings(source, retryKey)

  const categories = useMemo(() => {
    if (listingsState.status !== 'success') {
      return []
    }

    return [...new Set(listingsState.jobs.map((job) => job.category))].sort((a, b) =>
      a.localeCompare(b),
    )
  }, [listingsState])

  const visibleJobs = useMemo(() => {
    if (listingsState.status !== 'success') {
      return []
    }

    const normalizedKeyword = debouncedKeyword.trim().toLocaleLowerCase()

    return listingsState.jobs
      .filter((job) => category === 'Semua kategori' || job.category === category)
      .filter((job) => {
        if (!normalizedKeyword) {
          return true
        }

        return [job.title, job.company_name, job.category, ...job.tags]
          .join(' ')
          .toLocaleLowerCase()
          .includes(normalizedKeyword)
      })
      .sort(
        (first, second) =>
          getSkillMatch(skills, second.tags).score - getSkillMatch(skills, first.tags).score,
      )
  }, [category, debouncedKeyword, listingsState, skills])

  const isSaved = (job: JobListing) =>
    applications.some(
      (application) =>
        application.company.trim().toLocaleLowerCase() === job.company_name.trim().toLocaleLowerCase() &&
        application.role.trim().toLocaleLowerCase() === job.title.trim().toLocaleLowerCase(),
    )

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-olive-dark">Cari yang cocok</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-forest sm:text-4xl">Lowongan buat kamu</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-ink/60">
            Skill match tertinggi muncul lebih dulu. Lihat skill yang sudah cocok dan yang bisa kamu pelajari.
          </p>
        </div>
        <div aria-label="Sumber lowongan" className="inline-flex w-fit rounded-full border border-forest/10 bg-white p-1" role="group">
          <button
            aria-pressed={source === 'live'}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold transition ${
              source === 'live' ? 'bg-forest text-white' : 'text-ink/60 hover:text-forest'
            }`}
            onClick={() => setSource('live')}
            type="button"
          >
            <Wifi size={14} />
            Live
          </button>
          <button
            aria-pressed={source === 'fallback'}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-extrabold transition ${
              source === 'fallback' ? 'bg-forest text-white' : 'text-ink/60 hover:text-forest'
            }`}
            onClick={() => setSource('fallback')}
            type="button"
          >
            <Database size={14} />
            Lokal
          </button>
        </div>
      </div>

      <div className="mt-7 grid gap-3 rounded-[22px] border border-forest/10 bg-white p-3 sm:grid-cols-[1fr_auto] sm:p-4">
        <label className="flex min-w-0 items-center gap-3 rounded-full bg-canvas px-4 py-3">
          <Search className="shrink-0 text-forest/60" size={18} />
          <span className="sr-only">Cari posisi, perusahaan, atau skill</span>
          <input
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink/45"
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Cari posisi, perusahaan, atau skill..."
            type="search"
            value={keyword}
          />
          {keyword !== debouncedKeyword && (
            <span aria-live="polite" className="text-[10px] font-bold text-ink/40">Mencari...</span>
          )}
        </label>
        <label className="flex items-center gap-2 rounded-full bg-canvas px-4 py-3 text-sm font-bold text-ink/60">
          <span className="sr-only">Filter kategori</span>
          <select
            className="min-w-0 flex-1 cursor-pointer bg-transparent text-sm font-bold text-forest outline-none sm:min-w-[180px]"
            onChange={(event) => setCategory(event.target.value)}
            value={category}
          >
            <option>Semua kategori</option>
            {categories.map((jobCategory) => (
              <option key={jobCategory}>{jobCategory}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-ink/55">
          {listingsState.status === 'success'
            ? `${visibleJobs.length} peluang ditemukan`
            : source === 'live'
              ? 'Mencari peluang terbaru'
              : 'Memuat peluang lokal'}
        </p>
        <span className="inline-flex items-center gap-2 text-xs font-extrabold text-forest/75">
          <ArrowDownWideNarrow size={15} />
          Match tertinggi
        </span>
      </div>

      {listingsState.status === 'loading' && (
        <div aria-label="Memuat lowongan" className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div className="h-[310px] animate-pulse rounded-[24px] border border-forest/10 bg-white p-5" key={item}>
              <div className="h-10 w-2/3 rounded-xl bg-canvas" />
              <div className="mt-8 h-6 w-4/5 rounded-lg bg-canvas" />
              <div className="mt-4 h-4 w-1/2 rounded-lg bg-canvas" />
              <div className="mt-8 h-8 w-full rounded-lg bg-canvas" />
              <div className="mt-10 h-11 w-full rounded-full bg-sage" />
            </div>
          ))}
        </div>
      )}

      {listingsState.status === 'error' && (
        <div className="mt-5 rounded-[24px] border border-cocoa/15 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#f5edcf] text-cocoa">
              <Wifi size={19} />
            </span>
            <div>
              <h3 className="text-lg font-black text-forest">Lowongan belum bisa dimuat</h3>
              <p className="mt-1 text-sm leading-6 text-ink/60">{listingsState.message}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-forest-dark"
                  onClick={() => setRetryKey((currentKey) => currentKey + 1)}
                  type="button"
                >
                  <RotateCw size={15} />
                  Coba lagi
                </button>
                {source === 'live' ? (
                  <button
                    className="inline-flex items-center gap-2 rounded-full border border-forest/20 px-4 py-2.5 text-sm font-extrabold text-forest transition hover:bg-sage"
                    onClick={() => setSource('fallback')}
                    type="button"
                  >
                    <Database size={15} />
                    Gunakan fallback lokal
                  </button>
                ) : (
                  <button
                    className="rounded-full border border-forest/20 px-4 py-2.5 text-sm font-extrabold text-forest transition hover:bg-sage"
                    onClick={() => setSource('live')}
                    type="button"
                  >
                    Kembali ke API Live
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {listingsState.status === 'success' && visibleJobs.length > 0 && (
        <div className="mt-4 grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleJobs.map((job) => (
            <JobCard
              alreadySaved={isSaved(job)}
              job={job}
              key={`${source}-${job.id}`}
              match={getSkillMatch(skills, job.tags)}
              onSave={onSaveJob}
              savingDisabled={!applicationsReady}
            />
          ))}
        </div>
      )}

      {listingsState.status === 'success' && visibleJobs.length === 0 && (
        <div className="mt-5 rounded-[24px] border border-dashed border-forest/20 bg-white/70 px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-sage text-forest">
            <BriefcaseBusiness size={21} />
          </span>
          <h3 className="mt-4 text-lg font-black text-forest">Belum ada lowongan yang cocok di sini</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/55">
            Coba kata kunci atau kategori lain. Kamu juga bisa menambah skill di profil agar hasil pencarian makin relevan.
          </p>
        </div>
      )}
    </div>
  )
}

export default JobExplorer
