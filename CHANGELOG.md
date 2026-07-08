# Changelog

All notable changes to the **travel-agency-frontend** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Sprint 3 (27/May/2026) — v1.2.2

#### Added

- Admin Configuration Dashboard with tab-based interface for Travel Agents, Admins, and Reports (US-15)
- Travel Agents & Admins list pages with name, email, last login, date added, status, and action buttons (US-15)
- Add, Block, Activate, Archive, Unarchive, and Delete actions with confirmation modals and email validation (US-15)
- Show Archived Users toggle and success/error confirmation toasts for all list operations (US-15)
- Account suspension page for blocked users with redirect on login and mid-session 403 detection (US-15)

### Sprint 3 (27/May/2026) — v1.2.1

#### Added

- "Continue with Google" social login button on Sign In and Register pages (US-16)
- Google OAuth callback page to handle authentication redirect (US-16)
- Consent statement displayed below Google button informing users about data access (US-16)

### Sprint 3 (25/May/2026 – 8/Jun/2026) — v1.2.0

#### Added

- CAPTCHA security verification on registration page below email field (US-14)
- Multi-step registration flow: name/email → email verification → set password (US-17)

#### Changed

- Registration form split into 3 steps for improved security and UX


### Sprint 2 (11/May/2026 – 25/May/2026) — v1.1.0

#### Added

- Travel Agent bookings management page with confirm/cancel actions (US-8)
- Customer feedback submission UI for completed tours (US-9)
- Admin reports dashboard with generate and download functionality (US-10, US-11)
- Document upload modal for booking passports and payment receipts (US-7)
- User profile page with name, email, password, and avatar update (US-12)
- Forgot password flow with verification code (US-13)
- Feedback moderation page for Admin with filters and visibility toggle
- Role-based UI (separate views for Customer, Agent, Admin)
- Auto-logout and redirect on email confirmation
- Cancel booking modal with reason input

#### Changed

- My Tours page now shows Canceled tab after cancellation
- Route paths updated to match OpenAPI specs
- UI updated to match Figma design

#### Fixed

- Agent buttons no longer shown in customer booking view
- Report page access restricted from agent role
- S3 document upload integration issues
- StrictMode double-call causing duplicate requests

### Sprint 1 (27/Apr/2026 – 11/May/2026) — v1.0.0

#### Added

- React + Vite project setup with Tailwind CSS
- User sign-up and sign-in pages with form validation (US-1, US-2)
- Home page with available tours listing and filtering (US-4)
- Tour details page with images, pricing, and booking form (US-5)
- Tour booking flow with confirmation modal (US-6)
- My Tours page showing booked tours (US-6)
- JWT-based authentication with protected routes
- Role-based routing (Customer, Travel Agent, Admin)
- Responsive navbar with user menu
- API client with Axios and token interceptor
- Toast notifications for success/error feedback

#### Fixed

- Sign-in bug with locked functionality
- API endpoint and response format mismatches
- Routing issues for admin/travel-agent roles
- Confirm password not sending to backend

[unreleased]: https://git.epam.com/epm-edai/project-runs/run-23/team-5/serverless/travel-agency-frontend
