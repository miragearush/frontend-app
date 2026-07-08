import { Navigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useAuth } from './AuthContext.jsx'

export default function PublicOnlyRoute({ children }) {
  const { user, token, loading } = useAuth()

  if (loading) return null
  if (token && user) {
    if (user.role === 'TRAVEL_AGENT') {
      return <Navigate to="/bookings" replace />
    }
    if (user.role === 'ADMIN') {
      return <Navigate to="/reports" replace />
    }
    return <Navigate to="/" replace />
  }
  return <>{children}</>
}

PublicOnlyRoute.propTypes = {
  children: PropTypes.node.isRequired,
}
