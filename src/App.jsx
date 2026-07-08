import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import PublicOnlyRoute from './auth/PublicOnlyRoute.jsx'
import ProtectedRoute from './auth/ProtectedRoute.jsx'

const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'))
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage.jsx'))
const SetPasswordPage = lazy(() => import('./pages/SetPasswordPage.jsx'))
const SignInPage = lazy(() => import('./pages/SignInPage.jsx'))
const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const TourDetailsPage = lazy(() => import('./pages/TourDetailsPage.jsx'))
const MyToursPage = lazy(() => import('./pages/MyToursPage.jsx'))
const BookingsPage = lazy(() => import('./pages/BookingsPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage.jsx'))
const EmailConfirmPage = lazy(() => import('./pages/EmailConfirmPage.jsx'))
const GoogleCallbackPage = lazy(() => import('./pages/GoogleCallbackPage.jsx'))
const ReportsDashboardPage = lazy(() => import('./pages/ReportsDashboardPage.jsx'))
const ReportsHistoryPage = lazy(() => import('./pages/ReportsHistoryPage.jsx'))
const AgentAnalyticsPage = lazy(() => import('./pages/AgentAnalyticsPage.jsx'))
const SalesAnalyticsPage = lazy(() => import('./pages/SalesAnalyticsPage.jsx'))
const FeedbackModerationPage = lazy(() => import('./pages/FeedbackModerationPage.jsx'))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage.jsx'))
const SuspendedPage = lazy(() => import('./pages/SuspendedPage.jsx'))

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-slate-500">
          Loading...
        </div>
      }
    >
      <Routes>
        <Route path="/suspended" element={<SuspendedPage />} />
        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <RegisterPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/verify-email"
          element={
            <PublicOnlyRoute>
              <VerifyEmailPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/setup-password"
          element={
            <PublicOnlyRoute>
              <SetPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/sign-in"
          element={
            <PublicOnlyRoute>
              <SignInPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPasswordPage />
            </PublicOnlyRoute>
          }
        />
        <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="/tours/:id" element={<TourDetailsPage />} />
        <Route
          path="/my-tours"
          element={
            <ProtectedRoute>
              <MyToursPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute roles={['TRAVEL_AGENT']}>
              <BookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/feedback-moderation"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <FeedbackModerationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="/confirm-email" element={<EmailConfirmPage />} />
        <Route path="/reports" element={<ProtectedRoute roles={['ADMIN']}><ReportsDashboardPage /></ProtectedRoute>} />
        <Route path="/reports/history" element={<ProtectedRoute roles={['ADMIN']}><ReportsHistoryPage /></ProtectedRoute>} />
        <Route path="/reports/agents" element={<ProtectedRoute roles={['ADMIN']}><AgentAnalyticsPage /></ProtectedRoute>} />
        <Route path="/reports/sales" element={<ProtectedRoute roles={['ADMIN']}><SalesAnalyticsPage /></ProtectedRoute>} />
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Suspense>
  )
}
