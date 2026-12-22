import { useContext } from 'react'
import { ReviewContext } from './reviewStore'

export function useReviews() {
  const value = useContext(ReviewContext)
  if (!value) throw new Error('useReviews must be used inside ReviewProvider')
  return value
}
