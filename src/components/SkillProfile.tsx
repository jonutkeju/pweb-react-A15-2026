import { Check, Plus, Sparkles, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'

interface SkillProfileProps {
  skills: string[]
  message: string
  onAddSkill: (skill: string) => boolean
  onRemoveSkill: (skill: string) => void
}

function SkillProfile({ skills, message, onAddSkill, onRemoveSkill }: SkillProfileProps) {
  const [newSkill, setNewSkill] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (onAddSkill(newSkill)) {
      setNewSkill('')
    }
  }

  return (
    <div className="grid gap-6 rounded-[26px] border border-forest/10 bg-white p-5 shadow-[0_20px_60px_-50px_rgba(0,72,49,0.5)] sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
      <div>
        <div className="flex items-center gap-2 text-sm font-bold text-ink/55">
          <span className="grid size-8 place-items-center rounded-xl bg-sage text-forest">
            <Sparkles size={16} />
          </span>
          Profil Kapten <span className="text-olive">·</span> {skills.length} skill
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {skills.map((skill) => (
            <span
              className="inline-flex items-center gap-2 rounded-full bg-sage px-3.5 py-2 text-sm font-extrabold text-forest"
              key={skill}
            >
              <Check size={14} strokeWidth={3} />
              {skill}
              <button
                aria-label={`Hapus skill ${skill}`}
                className="ml-0.5 grid size-5 place-items-center rounded-full text-forest/55 transition hover:bg-white hover:text-forest"
                onClick={() => onRemoveSkill(skill)}
                type="button"
              >
                <X size={13} />
              </button>
            </span>
          ))}
          {skills.length === 0 && (
            <p className="rounded-full bg-canvas px-4 py-2 text-sm font-semibold text-ink/55">
              Belum ada skill. Tambahkan skill yang kamu kuasai.
            </p>
          )}
        </div>
        <p aria-live="polite" className="mt-3 min-h-5 text-xs font-semibold text-forest/70">
          {message}
        </p>
      </div>

      <form className="flex w-full gap-2 lg:w-[300px]" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="new-skill">Tambah skill</label>
        <input
          autoComplete="off"
          className="min-w-0 flex-1 rounded-full border border-ink/15 bg-canvas px-4 py-3 text-sm font-semibold outline-none transition placeholder:font-medium placeholder:text-ink/40 focus:border-forest"
          id="new-skill"
          onChange={(event) => setNewSkill(event.target.value)}
          placeholder="Contoh: Docker"
          value={newSkill}
        />
        <button
          className="grid size-12 shrink-0 place-items-center rounded-full bg-forest text-white transition hover:bg-forest-dark"
          type="submit"
          aria-label="Tambahkan skill"
        >
          <Plus size={19} />
        </button>
      </form>
    </div>
  )
}

export default SkillProfile
