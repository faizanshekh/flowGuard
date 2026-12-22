import type { ExceptionRecord, ExceptionWorkflowId } from '../types/exceptions'

const workflows: Record<ExceptionWorkflowId, string> = {
  'customer-support': 'Customer Support Automation',
  'invoice-processing': 'Invoice Processing',
  'order-classification': 'Order Classification',
  'refund-handling': 'Refund Request Handling',
}

const now = Date.now()

const seeds: Omit<ExceptionRecord, 'workflowName' | 'detectedAt' | 'resolvedAt' | 'executionId' | 'customerMessage' | 'aiResponse'>[] = [
  { id: 'EX-2048', title: 'Refund amount differs from source record', description: 'The requested refund total does not match the amount recorded on the original order.', workflowId: 'refund-handling', severity: 'Critical', status: 'Open', assignedReviewer: null, confidenceScore: 0.62 },
  { id: 'EX-2047', title: 'Invoice total does not match line items', description: 'Extracted invoice total differs from the sum of detected line items.', workflowId: 'invoice-processing', severity: 'High', status: 'In Review', assignedReviewer: 'Avery Chen', confidenceScore: 0.78 },
  { id: 'EX-2046', title: 'Customer identity could not be confirmed', description: 'The customer record matched multiple profiles with similar contact details.', workflowId: 'customer-support', severity: 'High', status: 'Open', assignedReviewer: null, confidenceScore: 0.71 },
  { id: 'EX-2045', title: 'Vendor name could not be confirmed', description: 'The extracted supplier name was not found in the approved vendor directory.', workflowId: 'invoice-processing', severity: 'Medium', status: 'Open', assignedReviewer: 'Jordan Lee', confidenceScore: 0.83 },
  { id: 'EX-2044', title: 'Order category is ambiguous', description: 'Two product categories have similar confidence for this order.', workflowId: 'order-classification', severity: 'Low', status: 'Resolved', assignedReviewer: 'Sam Patel', confidenceScore: 0.69 },
  { id: 'EX-2043', title: 'Policy answer needs confirmation', description: 'The generated response references a policy clause that may not apply to this request.', workflowId: 'customer-support', severity: 'Medium', status: 'In Review', assignedReviewer: 'Morgan Diaz', confidenceScore: 0.74 },
  { id: 'EX-2042', title: 'Low confidence address extraction', description: 'Several characters in the delivery address were unclear in the uploaded document.', workflowId: 'invoice-processing', severity: 'Low', status: 'Open', assignedReviewer: null, confidenceScore: 0.58 },
  { id: 'EX-2041', title: 'Duplicate refund request detected', description: 'A similar refund request already exists for this order and reason.', workflowId: 'refund-handling', severity: 'High', status: 'Resolved', assignedReviewer: 'Avery Chen', confidenceScore: 0.91 },
  { id: 'EX-2040', title: 'Shipment status conflicts with carrier update', description: 'The order record and latest carrier event report different delivery states.', workflowId: 'customer-support', severity: 'Medium', status: 'Open', assignedReviewer: 'Sam Patel', confidenceScore: 0.76 },
  { id: 'EX-2039', title: 'Tax identifier format is unexpected', description: 'The extracted tax identifier does not match the expected country format.', workflowId: 'invoice-processing', severity: 'Medium', status: 'Rejected', assignedReviewer: 'Jordan Lee', confidenceScore: 0.88 },
  { id: 'EX-2038', title: 'Return window requires policy review', description: 'The purchase date is close to the return-window cutoff.', workflowId: 'refund-handling', severity: 'Medium', status: 'Open', assignedReviewer: null, confidenceScore: 0.72 },
  { id: 'EX-2037', title: 'Product type could not be classified', description: 'The item description does not match a known product class.', workflowId: 'order-classification', severity: 'High', status: 'In Review', assignedReviewer: 'Morgan Diaz', confidenceScore: 0.55 },
  { id: 'EX-2036', title: 'Possible sensitive data in response', description: 'The draft response may include a personal identifier from the source message.', workflowId: 'customer-support', severity: 'Critical', status: 'Open', assignedReviewer: 'Avery Chen', confidenceScore: 0.67 },
  { id: 'EX-2035', title: 'Invoice date is missing', description: 'No invoice date was confidently extracted from the first page.', workflowId: 'invoice-processing', severity: 'Low', status: 'Resolved', assignedReviewer: 'Sam Patel', confidenceScore: 0.81 },
  { id: 'EX-2034', title: 'Requested quantity differs from order', description: 'The parsed quantity on the fulfillment request differs from the order record.', workflowId: 'order-classification', severity: 'High', status: 'Open', assignedReviewer: null, confidenceScore: 0.73 },
  { id: 'EX-2033', title: 'Refund destination account is unfamiliar', description: 'The destination account is not among the payment methods used for this order.', workflowId: 'refund-handling', severity: 'Critical', status: 'In Review', assignedReviewer: 'Jordan Lee', confidenceScore: 0.64 },
  { id: 'EX-2032', title: 'Customer requested a policy exception', description: 'The request asks for an outcome outside the standard support policy.', workflowId: 'customer-support', severity: 'Medium', status: 'Open', assignedReviewer: 'Morgan Diaz', confidenceScore: 0.79 },
  { id: 'EX-2031', title: 'Purchase order reference is inconsistent', description: 'The purchase order number differs between the invoice and receiving record.', workflowId: 'invoice-processing', severity: 'High', status: 'In Review', assignedReviewer: 'Avery Chen', confidenceScore: 0.77 },
  { id: 'EX-2030', title: 'Classification conflicts with restricted item rules', description: 'The predicted category may be subject to additional handling requirements.', workflowId: 'order-classification', severity: 'Critical', status: 'Open', assignedReviewer: null, confidenceScore: 0.61 },
  { id: 'EX-2029', title: 'Partial refund calculation needs review', description: 'The proposed partial refund calculation excludes a shipping adjustment.', workflowId: 'refund-handling', severity: 'Medium', status: 'Resolved', assignedReviewer: 'Sam Patel', confidenceScore: 0.86 },
  { id: 'EX-2028', title: 'Response language does not match request', description: 'The draft response language differs from the language used by the customer.', workflowId: 'customer-support', severity: 'Low', status: 'Rejected', assignedReviewer: 'Jordan Lee', confidenceScore: 0.93 },
  { id: 'EX-2027', title: 'Bank details differ from vendor profile', description: 'The invoice payment details do not match the approved vendor profile.', workflowId: 'invoice-processing', severity: 'Critical', status: 'Open', assignedReviewer: 'Morgan Diaz', confidenceScore: 0.70 },
  { id: 'EX-2026', title: 'Order contains an unsupported bundle', description: 'The requested bundle is not represented in the current catalog mappings.', workflowId: 'order-classification', severity: 'Medium', status: 'In Review', assignedReviewer: null, confidenceScore: 0.68 },
  { id: 'EX-2025', title: 'Refund reason differs from customer note', description: 'The selected reason code does not appear to match the note attached to the request.', workflowId: 'refund-handling', severity: 'High', status: 'Open', assignedReviewer: 'Avery Chen', confidenceScore: 0.75 },
  { id: 'EX-2024', title: 'Escalation phrase detected in message', description: 'The customer message contains language that may require a specialist response.', workflowId: 'customer-support', severity: 'High', status: 'Resolved', assignedReviewer: 'Sam Patel', confidenceScore: 0.82 },
  { id: 'EX-2023', title: 'Invoice currency is not specified', description: 'The invoice amount was extracted but no currency symbol or code was detected.', workflowId: 'invoice-processing', severity: 'Medium', status: 'Open', assignedReviewer: null, confidenceScore: 0.65 },
  { id: 'EX-2022', title: 'Product description includes multiple items', description: 'The submitted description may refer to more than one catalog item.', workflowId: 'order-classification', severity: 'Low', status: 'Open', assignedReviewer: 'Jordan Lee', confidenceScore: 0.80 },
  { id: 'EX-2021', title: 'Refund request is outside standard threshold', description: 'The requested amount exceeds the configured automatic review threshold.', workflowId: 'refund-handling', severity: 'High', status: 'Rejected', assignedReviewer: 'Morgan Diaz', confidenceScore: 0.89 },
  { id: 'EX-2020', title: 'Account access request needs verification', description: 'The account ownership signals are not sufficient to proceed automatically.', workflowId: 'customer-support', severity: 'Critical', status: 'In Review', assignedReviewer: 'Avery Chen', confidenceScore: 0.59 },
  { id: 'EX-2019', title: 'Invoice line item description is unclear', description: 'The scanned description could map to several expense categories.', workflowId: 'invoice-processing', severity: 'Low', status: 'Open', assignedReviewer: null, confidenceScore: 0.57 },
  { id: 'EX-2018', title: 'Delivery option conflicts with item type', description: 'The selected delivery option may not be available for this product category.', workflowId: 'order-classification', severity: 'Medium', status: 'Resolved', assignedReviewer: 'Sam Patel', confidenceScore: 0.85 },
  { id: 'EX-2017', title: 'Refund request lacks original transaction', description: 'No matching payment transaction was found for the supplied order reference.', workflowId: 'refund-handling', severity: 'Critical', status: 'Open', assignedReviewer: null, confidenceScore: 0.63 },
  { id: 'EX-2016', title: 'Support response mentions an outdated plan', description: 'The draft response references a plan name that is no longer active.', workflowId: 'customer-support', severity: 'Medium', status: 'In Review', assignedReviewer: 'Jordan Lee', confidenceScore: 0.78 },
  { id: 'EX-2015', title: 'Supplier address differs from records', description: 'The billing address on the invoice differs from the approved supplier record.', workflowId: 'invoice-processing', severity: 'High', status: 'Open', assignedReviewer: 'Morgan Diaz', confidenceScore: 0.72 },
  { id: 'EX-2014', title: 'Order priority could not be inferred', description: 'The request has no clear signal for standard or expedited handling.', workflowId: 'order-classification', severity: 'Low', status: 'Open', assignedReviewer: null, confidenceScore: 0.66 },
  { id: 'EX-2013', title: 'Refund contains an unrecognized adjustment', description: 'A manual adjustment appears in the refund calculation without a matching note.', workflowId: 'refund-handling', severity: 'High', status: 'Resolved', assignedReviewer: 'Avery Chen', confidenceScore: 0.84 },
]

export const exceptionRecords: ExceptionRecord[] = seeds.map((record, index) => {
  const detectedAt = new Date(now - (index * 37 + 12) * 60_000)
  const resolvedAt = record.status === 'Resolved'
    ? new Date(now - (index % 5) * 60 * 60_000)
    : null

  return {
    ...record,
    workflowName: workflows[record.workflowId],
    detectedAt: detectedAt.toISOString(),
    resolvedAt: resolvedAt?.toISOString() ?? null,
    executionId: `RUN-${(84520 - index * 37).toString()}`,
    customerMessage: record.id === 'EX-2048'
      ? 'I received the wrong product. Please refund my payment.'
      : record.workflowId === 'customer-support'
        ? 'I need help with an issue on my recent order.'
        : record.workflowId === 'refund-handling'
          ? 'Please check the refund for my recent order.'
          : record.workflowId === 'invoice-processing'
            ? 'Please check the details in the attached invoice.'
            : 'Please review how this order should be handled.',
    aiResponse: record.id === 'EX-2048'
      ? 'Your refund has been successfully processed.'
      : record.workflowId === 'customer-support'
        ? 'Your request has been handled. Please let us know if you need more help.'
        : record.workflowId === 'refund-handling'
          ? 'Your refund has been processed.'
          : record.workflowId === 'invoice-processing'
            ? 'The invoice has been checked and processed.'
            : 'The order has been placed in the best matching category.',
  }
})

export const exceptionWorkflows = Object.entries(workflows).map(([value, label]) => ({ value, label }))
