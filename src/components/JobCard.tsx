import { ArrowUpRight, BookmarkPlus, Check, MapPin } from 'lucide-react'
import type { SkillMatch } from '../utils/skillMatch'
import type { JobListing } from '../types/job'

interface JobCardProps {
  job: JobListing
  match: SkillMatch
  alreadySaved: boolean
  savingDisabled: boolean
  onSave: (job: JobListing) => void
}

function JobCard({ job, match, alreadySaved, savingDisabled, onSave }: JobCardProps) {
  const scoreStyle =
    match.score >= 70
      ? 'bg-sage text-forest'
      : match.score >= 40
        ? 'bg-[#f5edcf] text-[#816510]'
        : 'bg-[#f8e3df] text-[#a33c32]'

  return (
    <article className="group flex h-full flex-col rounded-[24px] border border-forest/10 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-forest/25 hover:shadow-[0_24px_70px_-48px_rgba(0,72,49,0.55)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-canvas text-forest">
            <span className="text-lg font-black">{job.company_name.trim().charAt(0).toUpperCase() || 'M'}</span>
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-ink">{job.company_name}</p>
            <p className="mt-0.5 truncate text-xs font-medium text-ink/50">{job.category}</p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-black ${scoreStyle}`}>
          {match.score}% match
        </span>
      </div>

      <h3 className="mt-5 text-xl font-black leading-snug tracking-tight text-forest">{job.title}</h3>
      <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-ink/55">
        <MapPin size={14} />
        <span className="line-clamp-1">{job.candidate_required_location}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {match.matchingSkills.slice(0, 3).map((skill) => (
          <span className="rounded-full border border-forest/10 bg-sage/70 px-2.5 py-1 text-[11px] font-bold text-forest" key={`match-${skill}`}>
            <Check className="mr-1 inline" size={11} strokeWidth={3} />
            {skill}
          </span>
        ))}
        {match.missingSkills.slice(0, 2).map((skill) => (
          <span className="rounded-full border border-cocoa/10 bg-canvas px-2.5 py-1 text-[11px] font-bold text-cocoa" key={`missing-${skill}`}>
            + {skill}
          </span>
        ))}
        {match.matchingSkills.length + match.missingSkills.length > 5 && (
          <span className="px-1 py-1 text-[11px] font-bold text-ink/45">
            +{match.matchingSkills.length + match.missingSkills.length - 5}
          </span>
        )}
        {match.matchingSkills.length + match.missingSkills.length === 0 && (
          <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink/55">
            Skill belum dicantumkan
          </span>
        )}
      </div>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-ink/8 pt-5">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-ink/40">Kompensasi</p>
          <p className="mt-1 truncate text-sm font-extrabold text-ink">{job.salary || 'Tidak dicantumkan'}</p>
        </div>
        {job.url ? (
          <a
            aria-label={`Buka lowongan ${job.title} di tab baru`}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-forest/15 text-forest transition hover:bg-sage"
            href={job.url}
            rel="noreferrer"
            target="_blank"
          >
            <ArrowUpRight size={17} />
          </a>
        ) : null}
      </div>

      <button
        className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-extrabold transition ${
          alreadySaved || savingDisabled
            ? 'cursor-not-allowed bg-canvas text-ink/45'
            : 'bg-forest text-white hover:bg-forest-dark'
        }`}
        disabled={alreadySaved || savingDisabled}
        onClick={() => onSave(job)}
        type="button"
      >
        {alreadySaved ? <Check size={16} /> : <BookmarkPlus size={16} />}
        {alreadySaved ? 'Sudah Dilamar' : savingDisabled ? 'Memuat data...' : 'Simpan ke Wishlist'}
      </button>
    </article>
  )
}

export default JobCard
