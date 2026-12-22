export type ReviewDecision = 'Approved' | 'Rejected'

export interface ExceptionReviewResult {
  exceptionId: string
  decision: ReviewDecision
  correctedResponse: string
  reviewerNotes: string
  reviewerName: string
  reviewedAt: string
}

export interface AuditEntry {
  exceptionId: string
  exceptionTitle: string
  reviewerName: string
  action: ReviewDecision
  reviewedAt: string
}
