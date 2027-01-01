import { useCallback, useState } from 'react'
import { ArrowLeft, Check, Clock3, FileText, Workflow, X } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Badge, Button, Card, EmptyState, PageHeader, Textarea } from '../components/ui'
import { ApiDataState } from '../components/ui/ApiDataState'
import { getException } from '../api/client'
import { useReviews } from '../context/useReviews'
import { useSettings } from '../context/useSettings'
import { useApiData } from '../hooks/useApiData'
import type { ApiExceptionDetail } from '../api/types'
import type { ExceptionRecord } from '../types/exceptions'
import type { ExceptionReviewResult } from '../types/review'

const reviewerName = 'Taylor Morgan'
const severityVariant = { Critical: 'error', High: 'error', Medium: 'warning', Low: 'neutral' } as const
const statusVariant = { Open: 'info', 'In Review': 'warning', Resolved: 'success', Rejected: 'neutral' } as const

export function ExceptionDetailsPage() {
  const { exceptionId } = useParams<{ exceptionId: string }>()
  const loadException = useCallback((signal: AbortSignal) => getException(exceptionId ?? '', signal), [exceptionId])
  const request = useApiData(loadException)
  const { reviews, saveReview } = useReviews()
  const response = request.status === 'success' ? request.data : null
  const record = response ? toExceptionRecord(response) : null
  const sessionReview = exceptionId ? reviews[exceptionId] : undefined
  const storedReview = response?.reviewDecision
    ? { exceptionId: response.id, ...response.reviewDecision }
    : undefined
  const review = sessionReview ?? storedReview

  if (request.status === 'loading' || request.status === 'error' && request.httpStatus !== 404) return <section className="exception-detail-page">
    <PageHeader title={exceptionId ?? 'Exception'} breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions', href: '/exceptions' }, { label: exceptionId ?? 'Details' }]} />
    <ApiDataState state={request} loadingLabel="Loading exception from the backend…" />
  </section>

  if (request.status === 'error' || !record) return <section className="exception-detail-page">
    <PageHeader title="Exception not found" breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions', href: '/exceptions' }, { label: 'Not found' }]} />
    <div className="min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm"><EmptyState icon={<FileText size={20} />} title="We couldn't find that exception" description={`No exception with ID ${exceptionId ?? 'unknown'} exists in the development workspace.`} action={<Link className="inline-flex min-h-8 items-center justify-center gap-2 rounded-fg-md border border-fg-border-strong bg-white px-2.5 text-xs font-semibold text-fg-primary hover:bg-fg-surface-muted" to="/exceptions"><ArrowLeft size={14} /> Back to Exceptions</Link>} /></div>
  </section>

  return <ReviewWorkspace key={record.id} record={record} review={review} isStoredReview={!sessionReview && Boolean(storedReview)} saveReview={saveReview} />
}

function toExceptionRecord(response: ApiExceptionDetail): ExceptionRecord {
  return {
    id: response.id,
    title: response.title,
    description: response.description,
    workflowId: response.workflowId,
    workflowName: response.workflow.name,
    severity: response.severity,
    status: response.status,
    assignedReviewer: response.assignedReviewer,
    detectedAt: response.detectedAt,
    resolvedAt: response.resolvedAt,
    confidenceScore: response.confidenceScore,
    executionId: response.executionId,
    customerMessage: response.customerMessage,
    aiResponse: response.aiResponse,
  }
}

function ReviewWorkspace({ record, review, isStoredReview, saveReview }: { record: ExceptionRecord; review: ExceptionReviewResult | undefined; isStoredReview: boolean; saveReview: (result: ExceptionReviewResult) => boolean }) {
  const { settings } = useSettings()
  const [correctedResponse, setCorrectedResponse] = useState(record.aiResponse)
  const [reviewerNotes, setReviewerNotes] = useState('')
  const [error, setError] = useState('')
  const [notesError, setNotesError] = useState('')

  const completeReview = (decision: ExceptionReviewResult['decision']) => {
    if (review) return
    if (decision === 'Approved' && correctedResponse.trim() === '') {
      setError('Add the response you want to approve before continuing.')
      return
    }
    if (settings.review.requireReviewerNotes && reviewerNotes.trim() === '') {
      setNotesError('Add a reviewer note before saving this decision. You can change this requirement in Settings.')
      return
    }
    if (decision === 'Rejected' && !window.confirm('Reject this AI response? This records your decision for this browser session only.')) return

    const result: ExceptionReviewResult = {
      exceptionId: record.id,
      decision,
      correctedResponse: correctedResponse.trim(),
      reviewerNotes: reviewerNotes.trim(),
      reviewerName,
      reviewedAt: new Date().toISOString(),
    }
    saveReview(result)
  }

  const displayedStatus = review ? (review.decision === 'Approved' ? 'Resolved' : 'Rejected') : record.status
  const alreadyClosed = !review && (record.status === 'Resolved' || record.status === 'Rejected')

  return <section className="exception-detail-page review-workspace">
    <PageHeader
      title={record.title}
      description={`${record.id} · ${record.workflowName}`}
      breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions', href: '/exceptions' }, { label: `${record.id} · ${record.title}` }]}
      actions={<Link className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-fg-md border border-fg-border-strong bg-white px-3.5 text-[13px] font-semibold text-fg-primary hover:bg-fg-surface-muted" to="/exceptions"><ArrowLeft size={15} /> Back to Exceptions</Link>}
    />

    <div className="review-workspace__badges" aria-label="Exception details">
      <Badge variant={statusVariant[displayedStatus]}>{displayedStatus === 'Open' || displayedStatus === 'In Review' ? 'Needs review' : displayedStatus}</Badge>
      <Badge variant={severityVariant[record.severity]}>{record.severity} severity</Badge>
      <span><Workflow size={14} aria-hidden="true" />{record.workflowName}</span>
    </div>
    <Link className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-fg-brand hover:text-fg-brand-hover" to={`/executions/${record.executionId}`}>
      <FileText size={14} aria-hidden="true" /> View related execution {record.executionId}
    </Link>

    <div className="review-workspace__grid">
      <div className="review-workspace__main">
        <Card title="Original customer message" description="This is the message that started the workflow. It cannot be changed.">
          <blockquote className="review-message">“{record.customerMessage}”</blockquote>
        </Card>
        <Card title="Original AI response" description="The response created by the workflow. This original is kept for comparison.">
          <blockquote className="review-message review-message--ai">“{record.aiResponse}”</blockquote>
        </Card>
        <Card title="Why this needs review" description="A short explanation saved with this exception.">
          <p className="review-reason">{record.description}</p>
        </Card>
        <Card title="Corrected response" description="Edit the response you want to approve. Your changes will not replace the original AI response.">
          <Textarea
            label="Response to review"
            helperText="This prototype records your review only. It does not send a message to the customer or carry out an action such as a refund."
            rows={5}
            value={review?.correctedResponse ?? correctedResponse}
            onChange={(event) => { setCorrectedResponse(event.target.value); setError('') }}
            disabled={Boolean(review)}
            error={error || undefined}
          />
        </Card>
        <Card title="Reviewer notes" description={settings.review.requireReviewerNotes ? 'A note is required before this decision can be saved.' : 'Notes are encouraged but optional.'}>
          <Textarea label="Notes" rows={3} placeholder="Add a short note about what you checked" value={review?.reviewerNotes ?? reviewerNotes} onChange={(event) => { setReviewerNotes(event.target.value); setNotesError('') }} disabled={Boolean(review)} error={notesError || undefined} />
        </Card>
      </div>

      <aside className="review-workspace__side">
        <Card title={review || alreadyClosed ? 'Review result' : 'Your decision'} description={review ? isStoredReview ? 'This review decision is stored in the database and is read-only here.' : 'This decision is recorded in the current session.' : alreadyClosed ? 'This exception was already closed in the database.' : 'Choose what should happen to this response.'}>
          {review ? <div className="review-result" role="status">
            <Badge variant={review.decision === 'Approved' ? 'success' : 'neutral'}>{review.decision === 'Approved' ? 'Approved · Resolved' : 'Rejected'}</Badge>
            <p><strong>Reviewed by</strong>{review.reviewerName}</p>
            <p><strong>Review time</strong><time dateTime={review.reviewedAt}>{new Date(review.reviewedAt).toLocaleString()}</time></p>
            {review.decision === 'Approved' && <div><strong>Approved response</strong><p>{review.correctedResponse}</p></div>}
            {review.reviewerNotes && <div><strong>{review.decision === 'Rejected' ? 'Reason' : 'Reviewer notes'}</strong><p>{review.reviewerNotes}</p></div>}
            <p className="review-result__note">{isStoredReview ? 'This decision is read-only in the current API. No customer message or business action was sent.' : 'This records a human review decision only. No customer message or business action was sent.'}</p>
          </div> : alreadyClosed ? <div className="review-result" role="status"><Badge variant={statusVariant[record.status]}>{record.status}</Badge><p>This exception was already marked {record.status.toLowerCase()} in the database. It cannot be reviewed again.</p></div> : <>
            <p className="review-decision-copy">Check the message and response, then choose whether to approve or reject it.</p>
            <div className="review-actions">
              <Button leadingIcon={<Check size={16} />} onClick={() => completeReview('Approved')}>Approve response</Button>
              <Button variant="destructive" leadingIcon={<X size={16} />} onClick={() => completeReview('Rejected')}>Reject response</Button>
            </div>
          </>}
        </Card>
        {!review && <p className="review-workspace__session-note"><Clock3 size={14} />Review decisions are saved for this browser session and reset when the page is refreshed. They are not sent to the database.</p>}
      </aside>
    </div>
  </section>
}
