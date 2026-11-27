import { Pause, Play, RotateCcw, SkipForward, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'

// Fitur 5 (Boma): Interview Prep Timer, dipasang lewat prop interviewPrepSlot di ApplicationDetailModal.

const QUESTION_DURATION_SECONDS = 120 // 02:00 per soal

const INTERVIEW_QUESTIONS: readonly string[] = [
  'Ceritakan tentang dirimu dan kenapa kamu tertarik magang di bidang IT.',
  'Jelaskan satu project yang pernah kamu buat. Apa peranmu dan tantangan terbesarnya?',
  'Apa perbedaan let, const, dan var di JavaScript?',
  'Bagaimana cara kamu men-debug bug yang sulit direproduksi?',
  'Jelaskan apa itu REST API dan bedanya method GET, POST, PUT, dan DELETE.',
  'Bagaimana kamu bekerja dalam tim saat ada perbedaan pendapat teknis?',
  'Apa yang kamu lakukan jika deadline mepet tapi fitur belum selesai?',
]

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

interface InterviewPrepTimerProps {
  role?: string
}

export function InterviewPrepTimer({ role }: InterviewPrepTimerProps) {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_DURATION_SECONDS)
  const [isRunning, setIsRunning] = useState(false)

  // Derived: timer hanya aktif selama masih ada sisa waktu
  const isActive = isRunning && secondsLeft > 0
  const isTimeUp = secondsLeft === 0

  useEffect(() => {
    if (!isActive) return

    const intervalId = window.setInterval(() => {
      setSecondsLeft((previous) => (previous > 0 ? previous - 1 : 0))
    }, 1000)

    // CLEANUP WAJIB: dipanggil saat pause, waktu habis, ganti soal, atau modal ditutup (unmount).
    // Tanpa ini, interval lama tetap jalan → detik berkurang 2x lebih cepat saat dibuka lagi.
    return () => window.clearInterval(intervalId)
  }, [isActive])

  const handleStartPause = () => {
    if (isActive) {
      setIsRunning(false)
      return
    }
    if (isTimeUp) {
      setSecondsLeft(QUESTION_DURATION_SECONDS)
    }
    setIsRunning(true)
  }

  const handleReset = () => {
    setIsRunning(false)
    setSecondsLeft(QUESTION_DURATION_SECONDS)
  }

  const handleNextQuestion = () => {
    setQuestionIndex((previous) => (previous + 1) % INTERVIEW_QUESTIONS.length)
    setIsRunning(false)
    setSecondsLeft(QUESTION_DURATION_SECONDS)
  }

  const progressPercent = (secondsLeft / QUESTION_DURATION_SECONDS) * 100

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
          <Timer size={14} /> Latihan Interview
        </h3>
        <span className="text-xs font-semibold text-slate-500">
          Soal {questionIndex + 1}/{INTERVIEW_QUESTIONS.length}
        </span>
      </div>

      {role && <p className="mb-2 text-xs text-slate-500">Persiapan untuk posisi {role}</p>}

      <p className="min-h-[3.5rem] rounded-lg bg-slate-50 p-3 text-sm font-medium text-slate-800">
        {INTERVIEW_QUESTIONS[questionIndex]}
      </p>

      <div className="mt-4 text-center">
        <p
          className={`font-mono text-4xl font-black tabular-nums ${
            isTimeUp ? 'text-red-600' : secondsLeft <= 30 ? 'text-amber-600' : 'text-slate-900'
          }`}
          aria-live="polite"
        >
          {formatTime(secondsLeft)}
        </p>
        {isTimeUp && <p className="mt-1 text-xs font-semibold text-red-600">Waktu habis!</p>}
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${isTimeUp ? 'bg-red-500' : 'bg-blue-700'}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleStartPause}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-800 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          {isActive ? <Pause size={14} /> : <Play size={14} />}
          {isActive ? 'Pause' : 'Start'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <RotateCcw size={14} /> Reset
        </button>
        <button
          type="button"
          onClick={handleNextQuestion}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <SkipForward size={14} /> Berikutnya
        </button>
      </div>
    </section>
  )
}
