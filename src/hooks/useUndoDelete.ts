import { useCallback, useEffect, useRef, useState } from 'react'

// Fitur 6 (Boma): Custom hook Undo Delete berbasis timer.
// ID setTimeout disimpan di useRef (bukan useState) supaya:
//  - tidak memicu re-render saat timer diganti,
//  - jika hapus 2x berturut-turut < 5 detik, timer lama bisa di-clearTimeout.

export interface PendingUndo<T> {
  item: T
  toastId: string // berubah tiap penghapusan → dipakai sebagai key agar animasi toast restart
}

export function useUndoDelete<T>(onRestore: (item: T) => void, durationMs = 5000) {
  const [pending, setPending] = useState<PendingUndo<T> | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const scheduleUndo = useCallback(
    (item: T) => {
      clearTimer() // bersihkan timer penghapusan sebelumnya
      setPending({ item, toastId: crypto.randomUUID() })
      timerRef.current = setTimeout(() => {
        setPending(null) // lewat 5 detik → penghapusan permanen
        timerRef.current = null
      }, durationMs)
    },
    [clearTimer, durationMs],
  )

  const undo = useCallback(() => {
    if (!pending) return
    clearTimer()
    onRestore(pending.item)
    setPending(null)
  }, [clearTimer, onRestore, pending])

  const dismiss = useCallback(() => {
    clearTimer()
    setPending(null)
  }, [clearTimer])

  // Cleanup saat komponen unmount
  useEffect(() => clearTimer, [clearTimer])

  return { pending, scheduleUndo, undo, dismiss, durationMs }
}
