export type ReviewDecision = 'Approved' | 'Rejected'

export interface ExceptionReviewResult {
  exceptionId: string
  decision: ReviewDecision
  correctedResponse: string
  reviewerNotes: string
  reviewerName: string
  reviewedAt: string
}
