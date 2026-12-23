import type { WorkflowSettingDefinition } from '../types/settings'

export const workflowSettingsCatalog: WorkflowSettingDefinition[] = [
  { id: 'invoice-processing', name: 'Invoice Processing', description: 'Reads invoice details and checks extracted values.' },
  { id: 'customer-support', name: 'Customer Support Automation', description: 'Prepares and checks responses to customer requests.' },
  { id: 'refund-handling', name: 'Refund Request Handling', description: 'Checks refund requests against order and payment details.' },
  { id: 'order-classification', name: 'Order Classification', description: 'Places incoming orders into the best matching category.' },
]

export const timeZoneOptions = [
  { value: 'UTC', label: 'UTC' },
  { value: 'Asia/Kolkata', label: 'India Standard Time (UTC+05:30)' },
  { value: 'America/New_York', label: 'Eastern Time (New York)' },
  { value: 'Europe/London', label: 'United Kingdom (London)' },
]

export const dateFormatOptions = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
]
