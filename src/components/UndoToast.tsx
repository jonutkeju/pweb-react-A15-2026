import { Undo2, X } from 'lucide-react'

// Fitur 6 (Boma): Toast Undo 5 detik.

interface UndoToastProps {
  message: string
  durationMs: number
  onUndo: () => void
  onDismiss: () => void
}

export function UndoToast({ message, durationMs, onUndo, onDismiss }: UndoToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-[60] w-[min(92vw,420px)] -translate-x-1/2 overflow-hidden rounded-xl bg-forest text-sm font-semibold text-white shadow-xl"
    >
      <div className="flex items-center gap-3 px-5 py-3">
        <span className="flex-1 truncate">{message}</span>
        <button
          type="button"
          onClick={onUndo}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-bold text-forest hover:bg-sand"
        >
          <Undo2 size={14} /> Undo
        </button>
        <button type="button" onClick={onDismiss} aria-label="Tutup notifikasi" className="text-white/70 hover:text-white">
          <X size={16} />
        </button>
      </div>
      {/* Bar hitung mundur 5 detik (murni CSS animation) */}
      <div
        className="h-1 origin-left bg-olive"
        style={{ animation: `undo-countdown ${durationMs}ms linear forwards` }}
      />
    </div>
  )
}
