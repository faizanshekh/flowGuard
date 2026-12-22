import { RouterProvider } from 'react-router'
import { router } from './router'
import { ReviewProvider } from '../context/ReviewContext'

export default function App() {
  return <ReviewProvider><RouterProvider router={router} /></ReviewProvider>
}
