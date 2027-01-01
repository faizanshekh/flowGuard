import { RefreshCw } from 'lucide-react'
import { Button } from './Button'
import { Skeleton } from './Skeleton'
import type { ApiDataState } from '../../hooks/useApiData'

export function ApiDataState<T>({
  state,
  loadingLabel,
}: {
  state: ApiDataState<T>
  loadingLabel: string
}) {
  if (state.status === 'loading') {
    return (
      <div className="grid gap-3 rounded-fg-lg border border-fg-border bg-white p-5" role="status" aria-live="polite">
        <span className="text-sm text-fg-muted">{loadingLabel}</span>
        <Skeleton variant="rect" height={48} />
        <Skeleton variant="rect" height={48} />
        <Skeleton variant="rect" height={48} />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <div className="grid justify-items-start gap-3 rounded-fg-lg border border-[#f1d2cf] bg-white p-5" role="alert">
        <div>
          <h2 className="m-0 text-sm font-semibold text-fg-error">Could not load backend data</h2>
          <p className="mb-0 mt-1 text-xs leading-relaxed text-fg-secondary">{state.message}</p>
        </div>
        <Button variant="outline" size="sm" leadingIcon={<RefreshCw size={14} />} onClick={state.retry}>
          Try again
        </Button>
      </div>
    )
  }

  return null
}
