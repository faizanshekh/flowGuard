import type { Request } from 'express'
import { HttpError } from '../middleware/httpError.js'

export interface ListQuery<SortField extends string> {
  page: number
  pageSize: number
  search: string
  sortBy: SortField
  sortOrder: 'asc' | 'desc'
  params: URLSearchParams
}

export function parseListQuery<SortField extends string>(
  request: Request,
  extraParams: readonly string[],
  sortFields: readonly SortField[],
  defaultSortBy: SortField,
): ListQuery<SortField> {
  const params = new URL(request.originalUrl, 'http://localhost').searchParams
  // Reject unknown filters early so misspelled parameters do not silently return wrong results.
  const allowedParams = new Set([
    'page',
    'pageSize',
    'search',
    'sortBy',
    'sortOrder',
    ...extraParams,
  ])

  for (const name of new Set(params.keys())) {
    if (!allowedParams.has(name)) {
      throw new HttpError(400, `Unknown query parameter "${name}".`)
    }

    if (params.getAll(name).length > 1) {
      throw new HttpError(400, `Query parameter "${name}" must only be provided once.`)
    }
  }

  const page = parsePositiveInteger(params.get('page'), 'page', 1)
  const pageSize = parsePositiveInteger(params.get('pageSize'), 'pageSize', 10)

  // This limit keeps one request from returning an unexpectedly large data set.
  if (pageSize > 100) {
    throw new HttpError(400, 'Query parameter "pageSize" must be 100 or less.')
  }

  const search = params.get('search')?.trim() ?? ''
  if (search.length > 200) {
    throw new HttpError(400, 'Query parameter "search" must be 200 characters or less.')
  }

  const requestedSortBy = params.get('sortBy')
  if (requestedSortBy && !sortFields.includes(requestedSortBy as SortField)) {
    throw new HttpError(400, `Invalid sortBy value "${requestedSortBy}".`)
  }

  const sortOrder = params.get('sortOrder') ?? 'desc'
  if (sortOrder !== 'asc' && sortOrder !== 'desc') {
    throw new HttpError(400, 'Query parameter "sortOrder" must be "asc" or "desc".')
  }

  return {
    page,
    pageSize,
    search,
    sortBy: (requestedSortBy as SortField | null) ?? defaultSortBy,
    sortOrder,
    params,
  }
}

function parsePositiveInteger(value: string | null, name: string, defaultValue: number): number {
  if (value === null) {
    return defaultValue
  }

  if (!/^[1-9]\d*$/.test(value)) {
    throw new HttpError(400, `Query parameter "${name}" must be a positive whole number.`)
  }

  const parsedValue = Number(value)
  if (!Number.isSafeInteger(parsedValue)) {
    throw new HttpError(400, `Query parameter "${name}" is too large.`)
  }

  return parsedValue
}

export function parseOptionalFilter<Value extends string>(
  params: URLSearchParams,
  name: string,
  allowedValues?: readonly Value[],
): Value | undefined {
  const value = params.get(name)
  if (value === null) {
    return undefined
  }

  if (!value.trim()) {
    throw new HttpError(400, `Query parameter "${name}" cannot be empty.`)
  }

  if (allowedValues && !allowedValues.includes(value as Value)) {
    throw new HttpError(400, `Invalid ${name} value "${value}".`)
  }

  return value as Value
}

export function parseOptionalFilters<Value extends string>(
  params: URLSearchParams,
  name: string,
  allowedValues: readonly Value[],
): Value[] | undefined {
  const value = params.get(name)
  if (value === null) {
    return undefined
  }

  const values = value.split(',').map((item) => item.trim())
  if (values.some((item) => item === '')) {
    throw new HttpError(400, `Query parameter "${name}" contains an empty value.`)
  }

  if (values.length === 1 && values[0] === 'All') {
    return undefined
  }

  if (values.includes('All') || values.some((item) => !allowedValues.includes(item as Value))) {
    throw new HttpError(400, `Invalid ${name} value "${value}".`)
  }

  return [...new Set(values)] as Value[]
}

export function getPagination(total: number, requestedPage: number, pageSize: number) {
  // Moving past the last page should show the last available page instead of an empty page.
  const totalPages = Math.ceil(total / pageSize)
  const page = Math.min(requestedPage, Math.max(1, totalPages))

  return {
    page,
    pageSize,
    total,
    totalPages,
    skip: (page - 1) * pageSize,
  }
}
