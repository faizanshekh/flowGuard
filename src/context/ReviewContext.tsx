import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ReviewContext } from './reviewStore'
import type { ExceptionReviewResult } from '../types/review'

export function ReviewProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState<Record<string, ExceptionReviewResult>>({})
  const savedIds = useRef(new Set<string>())

  const saveReview = (result: ExceptionReviewResult) => {
    if (savedIds.current.has(result.exceptionId)) return false
    savedIds.current.add(result.exceptionId)
    setReviews((current) => ({ ...current, [result.exceptionId]: result }))
    return true
  }

  return <ReviewContext.Provider value={{ reviews, saveReview }}>{children}</ReviewContext.Provider>
}
