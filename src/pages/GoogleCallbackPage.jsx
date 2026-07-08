import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

export default function GoogleCallbackPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { loginWith } = useAuth()
  const [error, setError] = useState(null)

  useEffect(() => {
    const token = searchParams.get('token')
    const role = searchParams.get('role')
    const firstName = searchParams.get('firstName') || ''
    const lastName = searchParams.get('lastName') || ''
    const email = searchParams.get('email') || ''
    const err = searchParams.get('error')

    if (err) {
      setError(err)
      setTimeout(() => navigate('/sign-in', { state: { googleError: err } }), 3000)
      return
    }

    if (token) {
      loginWith({ token: token, role: role || 'CUSTOMER', firstName, lastName, email })
        .then(() => {
          if (role === 'TRAVEL_AGENT') {
            navigate('/bookings', { replace: true })
          } else {
            navigate('/', { replace: true })
          }
        })
        .catch(() => {
          setError('Failed to complete Google sign-in.')
          setTimeout(() => navigate('/sign-in'), 3000)
        })
    } else {
      setError('No authentication token received.')
      setTimeout(() => navigate('/sign-in'), 3000)
    }
  }, [])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#e8f4f8]">
      <div className="rounded-lg bg-white p-8 shadow-md text-center">
        {error ? (
          <>
            <p className="text-red-600 font-medium">{error}</p>
            <p className="text-sm text-slate-500 mt-2">Redirecting to sign in...</p>
          </>
        ) : (
          <>
            <div className="animate-spin h-8 w-8 border-4 border-[#1e7fa8] border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-700 font-medium">Signing you in with Google...</p>
          </>
        )}
      </div>
    </div>
  )
}
