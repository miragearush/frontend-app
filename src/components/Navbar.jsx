import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useAuth } from '../auth/AuthContext.jsx'

export default function Navbar({ user }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const onLogout = () => {
    logout()
    setMenuOpen(false)
    navigate('/sign-in', { replace: true, state: null })
  }

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-white px-6 shadow-sm">
      {/* Brand */}
      <div className="flex items-center gap-2">
        <svg className="h-7 w-7 text-[var(--color-primary)]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3L2 12h3v8h6v-5h2v5h6v-8h3L12 3z" />
        </svg>
        <span className="text-lg font-bold text-[var(--color-primary)]" style={{ fontFamily: 'Nunito, sans-serif' }}>
          Travel Agency
        </span>
      </div>

      {/* Nav links */}
      <nav className="flex items-center gap-8">
        <Link to="/" className={`text-sm font-semibold no-underline hover:no-underline pb-0.5 ${isHome ? 'text-[var(--color-text)] border-b-2 border-[var(--color-primary)]' : 'text-[var(--color-muted)] hover:text-[var(--color-text)]'}`}>
          All tours
        </Link>
        {user && user.role === 'CUSTOMER' && (
          <Link
            to="/my-tours"
            className={`text-sm font-semibold no-underline hover:no-underline pb-0.5 border-b-2 ${
              location.pathname === '/my-tours'
                ? 'text-[var(--color-text)] border-[var(--color-primary)]'
                : 'text-[var(--color-muted)] border-transparent hover:text-[var(--color-text)]'
            }`}
          >
            My tours
          </Link>
        )}
        {user && user.role === 'TRAVEL_AGENT' && (
          <Link
            to="/bookings"
            className={`text-sm font-semibold no-underline hover:no-underline pb-0.5 border-b-2 ${
              location.pathname === '/bookings'
                ? 'text-[var(--color-text)] border-[var(--color-primary)]'
                : 'text-[var(--color-muted)] border-transparent hover:text-[var(--color-text)]'
            }`}
          >
            Bookings
          </Link>
        )}

        {user && user.role === 'ADMIN' && (
          <Link
            to="/admin/dashboard"
            className={`text-sm font-semibold no-underline hover:no-underline pb-0.5 border-b-2 ${
              location.pathname === '/admin/dashboard'
                ? 'text-[var(--color-text)] border-[var(--color-primary)]'
                : 'text-[var(--color-muted)] border-transparent hover:text-[var(--color-text)]'
            }`}
          >
            Configuration
          </Link>
        )}
        {user && user.role === 'ADMIN' && (
          <Link
            to="/admin/feedback-moderation"
            className={`text-sm font-semibold no-underline hover:no-underline pb-0.5 border-b-2 ${
              location.pathname === '/admin/feedback-moderation'
                ? 'text-[var(--color-text)] border-[var(--color-primary)]'
                : 'text-[var(--color-muted)] border-transparent hover:text-[var(--color-text)]'
            }`}
          >
            Feedback Moderation
          </Link>
        )}
      </nav>

      {/* User area */}
      <div className="relative" ref={menuRef}>
        {user ? (
          <>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-[var(--color-muted)] hover:border-[var(--color-primary)]"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              {user.role === 'TRAVEL_AGENT' && (
                <span className="text-sm font-semibold text-[var(--color-text)]">Travel agent</span>
              )}
              {user.role === 'ADMIN' && (
                <span className="text-sm font-semibold text-[var(--color-text)]">Admin</span>
              )}
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-12 w-64 rounded-lg border border-[var(--color-border)] bg-white p-4 shadow-lg">
                <div className="mb-3 border-b border-[var(--color-border)] pb-3">
                  <div className="text-[15px] font-bold text-[var(--color-text)]">
                    {user.userName || `${user.firstName || ''} ${user.lastName || ''}`.trim()}
                  </div>
                  <div className="text-sm text-[var(--color-muted)]">{user.email}</div>
                </div>
                <button
                  onClick={() => { setMenuOpen(false); navigate('/profile') }}
                  className="flex w-full items-center gap-2 rounded px-2 py-2 text-[15px] text-[var(--color-text)] hover:bg-gray-50"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                  My Profile
                </button>
                <button
                  onClick={onLogout}
                  className="flex w-full items-center gap-2 rounded px-2 py-2 text-[15px] text-[var(--color-text)] hover:bg-gray-50"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3-3h-9m9 0l-3-3m3 3l-3 3" />
                  </svg>
                  Sign Out
                </button>
              </div>
            )}
          </>
        ) : (
          <button
            onClick={() => navigate('/sign-in')}
            className="h-9 rounded border border-[var(--color-primary)] bg-white px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-blue-50 transition-colors"
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  )
}

Navbar.propTypes = {
  user: PropTypes.shape({
    role: PropTypes.string,
    userName: PropTypes.string,
    firstName: PropTypes.string,
    lastName: PropTypes.string,
    email: PropTypes.string,
  }),
}
