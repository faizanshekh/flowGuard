import { createContext } from 'react'
import type { ExceptionReviewResult } from '../types/review'

export interface ReviewContextValue {
  reviews: Record<string, ExceptionReviewResult>
  saveReview: (result: ExceptionReviewResult) => boolean
}

export const ReviewContext = createContext<ReviewContextValue | null>(null)
