import { useCallback, useState } from 'react'
import { ArrowLeft, Check, FileText, Workflow, X } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Badge, Button, Card, EmptyState, PageHeader, Textarea } from '../components/ui'
import { ApiDataState } from '../components/ui/ApiDataState'
import { getException, saveExceptionReview } from '../api/client'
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
  const { saveReview } = useReviews()
  const response = request.status === 'success' ? request.data : null
  const record = response ? toExceptionRecord(response) : null
  const storedReview = response?.reviewDecision
    ? { exceptionId: response.id, ...response.reviewDecision }
    : undefined

  if (request.status === 'loading' || request.status === 'error' && request.httpStatus !== 404) return <section className="exception-detail-page">
    <PageHeader title={exceptionId ?? 'Exception'} breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions', href: '/exceptions' }, { label: exceptionId ?? 'Details' }]} />
    <ApiDataState state={request} loadingLabel="Loading exception from the backend…" />
  </section>

  if (request.status === 'error' || !record) return <section className="exception-detail-page">
    <PageHeader title="Exception not found" breadcrumbs={[{ label: 'Workspace', href: '/' }, { label: 'Exceptions', href: '/exceptions' }, { label: 'Not found' }]} />
    <div className="min-w-0 overflow-hidden rounded-fg-lg border border-fg-border bg-white shadow-fg-sm"><EmptyState icon={<FileText size={20} />} title="We couldn't find that exception" description={`No exception with ID ${exceptionId ?? 'unknown'} exists in the development workspace.`} action={<Link className="inline-flex min-h-8 items-center justify-center gap-2 rounded-fg-md border border-fg-border-strong bg-white px-2.5 text-xs font-semibold text-fg-primary hover:bg-fg-surface-muted" to="/exceptions"><ArrowLeft size={14} /> Back to Exceptions</Link>} /></div>
  </section>

  return <ReviewWorkspace key={record.id} record={record} initialReview={storedReview} saveReview={saveReview} />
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

function ReviewWorkspace({ record, initialReview, saveReview }: { record: ExceptionRecord; initialReview: ExceptionReviewResult | undefined; saveReview: (result: ExceptionReviewResult) => boolean }) {
  const { settings } = useSettings()
  const [correctedResponse, setCorrectedResponse] = useState(record.aiResponse)
  const [reviewerNotes, setReviewerNotes] = useState('')
  const [error, setError] = useState('')
  const [notesError, setNotesError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isStoredReview, setIsStoredReview] = useState(Boolean(initialReview))
  const [savedReview, setSavedReview] = useState(initialReview)
  const [updatedRecord, setUpdatedRecord] = useState(record)

  const completeReview = async (decision: ExceptionReviewResult['decision']) => {
    if (savedReview || isSaving) return
    if (decision === 'Approved' && correctedResponse.trim() === '') {
      setError('Add the response you want to approve before continuing.')
      return
    }
    if (settings.review.requireReviewerNotes && reviewerNotes.trim() === '') {
      setNotesError('Add a reviewer note before saving this decision. You can change this requirement in Settings.')
      return
    }
    if (decision === 'Rejected' && !window.confirm('Reject this AI response? This saves the decision to the development database. It will not contact the customer or perform a business action.')) return

    setIsSaving(true)
    setSaveError('')
    try {
      const response = await saveExceptionReview(record.id, {
        decision,
        correctedResponse: correctedResponse.trim(),
        reviewerNotes: reviewerNotes.trim(),
        reviewerName,
      })
      const result: ExceptionReviewResult = {
        exceptionId: record.id,
        ...response.reviewDecision,
      }
      setSavedReview(result)
      setIsStoredReview(true)
      setUpdatedRecord((current) => ({
        ...current,
        status: response.exception.status,
        assignedReviewer: response.exception.assignedReviewer,
        resolvedAt: response.exception.resolvedAt,
      }))
      saveReview(result)
    } catch (saveError) {
      setSaveError(saveError instanceof Error ? saveError.message : 'Could not save this review. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const displayedStatus = updatedRecord.status
  const alreadyClosed = !savedReview && (updatedRecord.status === 'Resolved' || updatedRecord.status === 'Rejected')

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
            helperText="Saving stores this response with the review decision. It does not send a customer message or carry out an action such as a refund."
            rows={5}
            value={savedReview?.correctedResponse ?? correctedResponse}
            onChange={(event) => { setCorrectedResponse(event.target.value); setError(''); setSaveError('') }}
            disabled={Boolean(savedReview) || isSaving}
            error={error || undefined}
          />
        </Card>
        <Card title="Reviewer notes" description={settings.review.requireReviewerNotes ? 'A note is required before this decision can be saved.' : 'Notes are encouraged but optional.'}>
          <Textarea label="Notes" rows={3} placeholder="Add a short note about what you checked" value={savedReview?.reviewerNotes ?? reviewerNotes} onChange={(event) => { setReviewerNotes(event.target.value); setNotesError(''); setSaveError('') }} disabled={Boolean(savedReview) || isSaving} error={notesError || undefined} />
        </Card>
      </div>

      <aside className="review-workspace__side">
        <Card title={savedReview || alreadyClosed ? 'Review result' : 'Your decision'} description={savedReview ? isStoredReview ? 'This review decision is stored in the database and is read-only here.' : 'This decision is recorded in the current session.' : alreadyClosed ? 'This exception was already closed in the database.' : 'Choose what should happen to this response.'}>
          {savedReview ? <div className="review-result" role="status">
            <Badge variant={savedReview.decision === 'Approved' ? 'success' : 'neutral'}>{savedReview.decision === 'Approved' ? 'Approved · Resolved' : 'Rejected'}</Badge>
            <p><strong>Reviewed by</strong>{savedReview.reviewerName}</p>
            <p><strong>Review time</strong><time dateTime={savedReview.reviewedAt}>{new Date(savedReview.reviewedAt).toLocaleString()}</time></p>
            {savedReview.decision === 'Approved' && <div><strong>Approved response</strong><p>{savedReview.correctedResponse}</p></div>}
            {savedReview.reviewerNotes && <div><strong>{savedReview.decision === 'Rejected' ? 'Reason' : 'Reviewer notes'}</strong><p>{savedReview.reviewerNotes}</p></div>}
            <p className="review-result__note">This decision is saved on the exception. Reviewer identity is not verified because this app has no sign-in. No customer message or business action was sent.</p>
          </div> : alreadyClosed ? <div className="review-result" role="status"><Badge variant={statusVariant[record.status]}>{record.status}</Badge><p>This exception was already marked {record.status.toLowerCase()} in the database. It cannot be reviewed again.</p></div> : <>
            <p className="review-decision-copy">Check the message and response, then choose whether to approve or reject it.</p>
            {isSaving && <p className="m-0 text-xs text-fg-muted" role="status">Saving review decision…</p>}
            {saveError && <p className="m-0 text-xs text-fg-error" role="alert">{saveError}</p>}
            <div className="review-actions">
              <Button disabled={isSaving} leadingIcon={<Check size={16} />} onClick={() => completeReview('Approved')}>Approve response</Button>
              <Button disabled={isSaving} variant="destructive" leadingIcon={<X size={16} />} onClick={() => completeReview('Rejected')}>Reject response</Button>
            </div>
          </>}
        </Card>
        {!savedReview && !alreadyClosed && <p className="review-workspace__session-note">The reviewer name shown after saving is Taylor Morgan. This prototype does not verify reviewer identity.</p>}
      </aside>
    </div>
  </section>
}
