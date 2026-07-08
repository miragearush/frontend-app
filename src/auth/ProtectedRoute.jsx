import { Navigate, useLocation } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useAuth } from './AuthContext.jsx'

export default function ProtectedRoute({ children, roles }) {
  const { user, token, loading } = useAuth()
  const location = useLocation()

  if (loading) return null

  if (!token || !user) {
    return <Navigate to="/sign-in" state={{ from: location.pathname }} replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  roles: PropTypes.arrayOf(PropTypes.string),
}
