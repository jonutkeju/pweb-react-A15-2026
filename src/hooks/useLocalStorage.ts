import { useCallback, useRef, useState, type SetStateAction } from 'react'

export interface LocalStorageValue<T> {
  value: T
  setValue: (value: SetStateAction<T>) => void
  error: string | null
  isReady: boolean
}

interface LocalStorageSnapshot<T> {
  value: T
  error: string | null
  isReady: boolean
}

function readLocalStorage<T>(key: string, initialValue: T): LocalStorageSnapshot<T> {
  try {
    const savedValue = window.localStorage.getItem(key)

    return {
      value: savedValue === null ? initialValue : (JSON.parse(savedValue) as T),
      error: null,
      isReady: true,
    }
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : 'Penyimpanan browser tidak dapat dibaca.'

    return {
      value: initialValue,
      error: `Gagal membaca data tersimpan: ${message}`,
      isReady: false,
    }
  }
}

export function useLocalStorage<T>(key: string, initialValue: T): LocalStorageValue<T> {
  const [snapshot, setSnapshot] = useState(() => readLocalStorage(key, initialValue))
  const currentValue = useRef(snapshot.value)

  const setValue = useCallback(
    (update: SetStateAction<T>) => {
      const nextValue =
        typeof update === 'function'
          ? (update as (previousValue: T) => T)(currentValue.current)
          : update
      currentValue.current = nextValue

      try {
        const serializedValue = JSON.stringify(nextValue)

        if (serializedValue === undefined) {
          throw new Error('Nilai tidak dapat diubah menjadi JSON.')
        }

        window.localStorage.setItem(key, serializedValue)
        setSnapshot({ value: nextValue, error: null, isReady: true })
      } catch (cause) {
        const message =
          cause instanceof Error ? cause.message : 'Penyimpanan browser tidak dapat diperbarui.'
        setSnapshot({
          value: nextValue,
          error: `Gagal menyimpan data: ${message}`,
          isReady: snapshot.isReady,
        })
      }
    },
    [key, snapshot.isReady],
  )

  return { ...snapshot, setValue }
}
