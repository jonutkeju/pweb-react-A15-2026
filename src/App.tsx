import {
  Aperture,
  ArrowDown,
  ArrowRight,
  Asterisk,
  CircleUserRound,
  Leaf,
  Orbit,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { ApplicationDetailModal } from './components/ApplicationDetailModal'
import { ApplicationPipeline } from './components/ApplicationPipeline'
import { InterviewConflictBanner } from './components/InterviewConflictBanner'
import { InterviewPrepTimer } from './components/InterviewPrepTimer'
import JobExplorer from './components/JobExplorer'
import { ManualApplicationForm } from './components/ManualApplicationForm'
import { OfferComparator } from './components/OfferComparator'
import SkillProfile from './components/SkillProfile'
import { StatsDashboard } from './components/StatsDashboard'
import { UndoToast } from './components/UndoToast'
import { useApplications } from './hooks/useApplications'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useUndoDelete } from './hooks/useUndoDelete'
import type { Application, WorkMode } from './types/application'
import type { JobListing } from './types/job'
import { isDuplicateApplication } from './utils/applicationState'

const initialSkills = ['React', 'TypeScript', 'CSS']

function inferWorkMode(location: string): WorkMode {
  const normalizedLocation = location.toLowerCase()

  if (normalizedLocation.includes('hybrid')) {
    return 'Hybrid'
  }

  if (normalizedLocation.includes('onsite') || normalizedLocation.includes('on-site')) {
    return 'Onsite'
  }

  return 'Remote'
}

function App() {
  const {
    value: skills,
    setValue: setSkills,
    error: skillsStorageError,
  } = useLocalStorage<string[]>('kaptenSkills', initialSkills)
  const {
    applications,
    storageError: applicationsStorageError,
    applicationsReady,
    addApplication,
    transitionStatus,
    addChecklistItem,
    toggleChecklistItem,
    deleteChecklistItem,
    addManualActivityLog,
    simulateGhostingDays,
    deleteApplication,
    restoreApplication,
  } = useApplications()
  const [skillMessage, setSkillMessage] = useState('')
  const [isManualFormOpen, setIsManualFormOpen] = useState(false)
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null)
  const selectedApplication = applications.find((application) => application.id === selectedApplicationId)

  // Fitur 6 (Boma): Undo Delete 5 detik — timer disimpan di useRef di dalam useUndoDelete
  const {
    pending: pendingUndo,
    scheduleUndo,
    undo: undoDelete,
    dismiss: dismissUndo,
    durationMs: undoDurationMs,
  } = useUndoDelete<{ deletedApp: Application; index: number }>(({ deletedApp, index }) =>
    restoreApplication(deletedApp, index),
  )

  const addSkill = (skill: string): boolean => {
    const trimmedSkill = skill.trim()
    const alreadyExists = skills.some(
      (savedSkill) => savedSkill.toLowerCase() === trimmedSkill.toLowerCase(),
    )

    if (!trimmedSkill || alreadyExists) {
      setSkillMessage(
        trimmedSkill ? 'Skill tersebut sudah ada di profilmu.' : 'Isi nama skill terlebih dahulu.',
      )
      return false
    }

    setSkills((currentSkills) => [...currentSkills, trimmedSkill])
    setSkillMessage(`${trimmedSkill} ditambahkan ke profil.`)
    return true
  }

  const removeSkill = (skillToRemove: string) => {
    setSkills((currentSkills) =>
      currentSkills.filter((skill) => skill.toLowerCase() !== skillToRemove.toLowerCase()),
    )
    setSkillMessage(`${skillToRemove} dihapus dari profil.`)
  }

  const saveJobToWishlist = (job: JobListing) => {
    if (isDuplicateApplication(applications, job.company_name, job.title)) {
      return
    }

    addApplication({
      company: job.company_name,
      role: job.title,
      workMode: inferWorkMode(job.candidate_required_location),
      status: 'WISHLIST',
      requiredSkills: job.tags,
      initialLogMessage: 'Lowongan disimpan ke Wishlist.',
    })
  }

  const handleDeleteApplication = (appId: string) => {
    // deleteApplication (Jude) menghapus dari state utama & mengembalikan data + posisi aslinya
    const removed = deleteApplication(appId)
    if (!removed) {
      return
    }
    if (selectedApplicationId === appId) {
      setSelectedApplicationId(null)
    }
    scheduleUndo(removed)
  }

  return (
    <div className="nature-background min-h-screen text-ink">
      <header className="sticky top-0 z-30 border-b border-forest/10 bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
          <a className="flex items-center gap-2.5" href="#top" aria-label="Aku Mw Magang, kembali ke atas">
            <span className="grid size-9 place-items-center rounded-full border border-forest/20 bg-white text-forest">
              <Leaf size={19} strokeWidth={2.2} />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-forest">
              aku mw<span className="text-olive">.</span>magang
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-bold text-forest/80 md:flex">
            <a className="transition hover:text-forest" href="#explore">Eksplorasi</a>
            <a className="transition hover:text-forest" href="#skills">Profil skill</a>
            <a className="transition hover:text-forest" href="#applications">Lamaran</a>
            <a className="transition hover:text-forest" href="#tips">Biar makin siap</a>
          </nav>

          <a
            className="inline-flex items-center gap-2 rounded-full border border-forest px-4 py-2 text-sm font-bold text-forest transition hover:bg-forest hover:text-white sm:px-5"
            href="#explore"
          >
            <span className="hidden sm:inline">Cari peluang</span>
            <ArrowRight size={16} />
          </a>
        </div>
      </header>

      <div className="bg-cocoa px-4 py-2.5 text-center text-xs font-bold tracking-wide text-white sm:text-sm">
        Pelan-pelan, yang penting satu lamaran lebih terarah. <span className="mx-1 text-sand">✳</span>
        Temukan peluangmu hari ini.
      </div>

      <InterviewConflictBanner applications={applications} />

      <main id="top" className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <section className="relative grid min-h-[510px] items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white/70 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-forest">
              <Sparkles size={14} className="text-olive" />
              Internship, but make it organized
            </p>
            <h1 className="max-w-[720px] text-5xl font-black leading-[0.98] tracking-[-0.065em] text-forest sm:text-6xl lg:text-7xl">
              Magang pertama,
              <br />
              <span className="text-olive">lebih terarah.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-ink/70 sm:text-lg sm:leading-8">
              Temukan lowongan yang nyambung dengan skill-mu. Simpan yang menarik, lalu lanjutkan
              satu langkah demi satu langkah.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                className="inline-flex items-center gap-3 rounded-full bg-forest px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-forest/15 transition hover:-translate-y-0.5 hover:bg-forest-dark"
                href="#explore"
              >
                Jelajahi lowongan
                <ArrowDown size={16} />
              </a>
              <span className="text-sm font-semibold text-ink/55">Mulai dari skill yang sudah kamu punya.</span>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="relative mx-auto flex min-h-[330px] w-full max-w-[500px] items-center justify-center lg:min-h-[390px]"
          >
            <div className="absolute size-[min(72vw,290px)] rounded-full bg-olive/15 sm:size-[360px]" />
            <div className="absolute h-[min(54vw,205px)] w-[min(72vw,280px)] rotate-[-18deg] rounded-[50%] border border-forest/15 sm:h-[240px] sm:w-[350px]" />
            <div className="absolute h-[min(44vw,165px)] w-[min(60vw,235px)] rotate-[25deg] rounded-[50%] border border-cocoa/15 sm:h-[190px] sm:w-[300px]" />

            <div className="hero-float relative grid size-52 place-items-center rounded-[42%] border border-white/80 bg-white/55 shadow-[0_30px_90px_-45px_rgba(0,72,49,0.45)] backdrop-blur-sm">
              <div className="absolute inset-5 rotate-12 rounded-[38%] border border-forest/15" />
              <div className="absolute inset-10 -rotate-12 rounded-[34%] bg-sage/80" />
              <div className="hero-symbol-pulse relative grid size-28 place-items-center rounded-[34px] bg-forest text-white shadow-xl shadow-forest/20">
                <Sparkles size={52} strokeWidth={1.4} />
              </div>
              <Asterisk className="hero-symbol-pulse absolute -right-7 top-7 text-olive-dark" size={32} />
              <span className="absolute -bottom-4 -left-5 size-9 rounded-full border-[6px] border-cocoa/60 bg-canvas" />
            </div>

            <div className="absolute left-1/2 top-[14%] -translate-x-1/2">
              <span className="hero-orbit grid size-14 place-items-center rounded-2xl border border-forest/10 bg-white text-forest shadow-lg shadow-forest/10">
                <Orbit size={25} strokeWidth={1.7} />
              </span>
            </div>
            <div className="absolute bottom-[14%] left-1/2 -translate-x-1/2">
              <span className="hero-orbit-reverse grid size-12 place-items-center rounded-full bg-olive text-forest shadow-lg shadow-olive/30">
                <Aperture size={23} strokeWidth={1.7} />
              </span>
            </div>
            <span className="hero-symbol-pulse absolute left-[14%] top-[22%] size-3 rounded-full bg-cocoa/60" />
            <span className="absolute bottom-[18%] right-[13%] size-2 rounded-full bg-forest/50" />
          </div>
        </section>

        <section id="skills" className="scroll-mt-24 py-8 sm:py-12">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-olive-dark">Mulai dari dirimu</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-forest sm:text-4xl">Skill yang sudah kamu punya</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-ink/60">
              Match score akan berubah otomatis saat kamu menambah atau menghapus skill.
            </p>
          </div>
          {(skillsStorageError || applicationsStorageError) && (
            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800" role="alert">
              {skillsStorageError ?? applicationsStorageError}
            </p>
          )}
          <SkillProfile
            skills={skills}
            message={skillMessage}
            onAddSkill={addSkill}
            onRemoveSkill={removeSkill}
          />
        </section>

        <section id="applications" className="scroll-mt-24 space-y-6 py-10 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-olive-dark">
                Kelola prosesmu
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-forest sm:text-4xl">
                Tracker lamaran
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsManualFormOpen((isOpen) => !isOpen)}
              className="rounded-full bg-forest px-5 py-3 text-sm font-bold text-white transition hover:bg-forest-dark"
            >
              {isManualFormOpen ? 'Tutup form' : 'Catat lamaran'}
            </button>
          </div>

          {!applicationsReady && applicationsStorageError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800" role="alert">
              {applicationsStorageError}
            </p>
          )}

          {isManualFormOpen && (
            <ManualApplicationForm
              applications={applications}
              onSubmitApplication={addApplication}
              onClose={() => setIsManualFormOpen(false)}
            />
          )}

          <StatsDashboard applications={applications} />

          <ApplicationPipeline
            applications={applications}
            kaptenSkills={skills}
            onOpenDetail={setSelectedApplicationId}
            onSimulateGhosting={simulateGhostingDays}
            onDeleteApplication={handleDeleteApplication}
          />

          <OfferComparator applications={applications} kaptenSkills={skills} />
        </section>

        <section id="explore" className="scroll-mt-24 py-12 sm:py-16">
          <JobExplorer
            skills={skills}
            applications={applications}
            applicationsReady={applicationsReady}
            onSaveJob={saveJobToWishlist}
          />
        </section>

        <section id="tips" className="pb-8 pt-7 sm:pt-12">
          <div className="overflow-hidden rounded-[28px] bg-forest px-6 py-8 text-white sm:px-10 sm:py-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-olive">Satu langkah kecil</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Lowongan yang pas lebih baik dari lamaran yang asal.</h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
                  Cek skill yang diminta, simpan peluang yang menarik, dan siapkan versi CV yang relevan.
                </p>
              </div>
              <a className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-forest transition hover:bg-sand" href="#explore">
                Lihat lowongan
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
      </main>

      {selectedApplication && (
        <ApplicationDetailModal
          application={selectedApplication}
          onClose={() => setSelectedApplicationId(null)}
          onTransitionStatus={transitionStatus}
          onAddChecklist={addChecklistItem}
          onToggleChecklist={toggleChecklistItem}
          onDeleteChecklist={deleteChecklistItem}
          onAddManualLog={addManualActivityLog}
          onSimulateGhosting={simulateGhostingDays}
          onDeleteApplication={handleDeleteApplication}
          interviewPrepSlot={
            <InterviewPrepTimer key={selectedApplication.id} role={selectedApplication.role} />
          }
        />
      )}

      {pendingUndo && (
        <UndoToast
          key={pendingUndo.toastId}
          message={`Lamaran ${pendingUndo.item.deletedApp.role} @ ${pendingUndo.item.deletedApp.company} dihapus.`}
          durationMs={undoDurationMs}
          onUndo={undoDelete}
          onDismiss={dismissUndo}
        />
      )}

      <footer className="border-t border-forest/10 bg-white/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs font-semibold text-ink/50 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span className="inline-flex items-center gap-2"><CircleUserRound size={15} /> Dibuat untuk langkah magang pertamamu.</span>
          <span>Aku Mw Magang <span className="text-olive">·</span> Keep it steady.</span>
        </div>
      </footer>
    </div>
  )
}

export default App
