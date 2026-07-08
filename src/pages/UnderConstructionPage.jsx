import { useAuth } from '../auth/AuthContext.jsx'
import Navbar from '../components/Navbar.jsx'

export default function UnderConstructionPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      <div className="flex flex-col items-center justify-center px-4" style={{ minHeight: 'calc(100vh - 4rem)' }}>
        <div className="text-center">
          <div className="mb-6 text-6xl">🚧</div>
          <h1 className="mb-4 text-3xl font-bold text-[var(--color-text)]">
            Webpage is under construction
          </h1>
          <p className="text-lg text-[var(--color-muted)]">
            Coming Soon! We are working hard to bring you an amazing experience. Stay tuned for updates and new features.
          </p>
        </div>
      </div>
    </div>
  )
}
