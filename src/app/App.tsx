import { RouterProvider } from 'react-router'
import { router } from './router'
import { ReviewProvider } from '../context/ReviewContext'
import { SettingsProvider } from '../context/SettingsContext'

export default function App() {
  return <ReviewProvider><SettingsProvider><RouterProvider router={router} /></SettingsProvider></ReviewProvider>
}
