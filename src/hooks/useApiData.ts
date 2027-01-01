import { useEffect, useState } from 'react'
import { ApiRequestError } from '../api/client'

export type ApiDataState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string; httpStatus?: number; retry: () => void }
  | { status: 'success'; data: T }

interface StoredRequestState<T> {
  load: (signal: AbortSignal) => Promise<T>
  result: ApiDataState<T>
}

export function useApiData<T>(
  load: (signal: AbortSignal) => Promise<T>,
): ApiDataState<T> {
  const [attempt, setAttempt] = useState(0)
  const [storedState, setStoredState] = useState<StoredRequestState<T>>({
    load,
    result: { status: 'loading' },
  })

  useEffect(() => {
    const controller = new AbortController()

    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setStoredState({ load, result: { status: 'success', data } })
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setStoredState({
          load,
          result: {
            status: 'error',
            message: error instanceof Error ? error.message : 'The data could not be loaded.',
            httpStatus: error instanceof ApiRequestError ? error.status : undefined,
            retry: () => setAttempt((current) => current + 1),
          },
        })
      })

    return () => controller.abort()
  }, [attempt, load])

  return storedState.load === load ? storedState.result : { status: 'loading' }
}
