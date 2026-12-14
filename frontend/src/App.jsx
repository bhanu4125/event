import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import ErrorBoundary from './components/common/ErrorBoundary';
import ProtectedRoute from './components/common/ProtectedRoute';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const PublicEventsPage = lazy(() => import('./pages/PublicEventsPage'));
const RecommendedEventsPage = lazy(() => import('./pages/RecommendedEventsPage'));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage'));
const MyRegistrationsPage = lazy(() => import('./pages/MyRegistrationsPage'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const TeamFinderPage = lazy(() => import('./pages/TeamFinderPage'));
const MyTeamsPage = lazy(() => import('./pages/MyTeamsPage'));
const CreateTeamPage = lazy(() => import('./pages/CreateTeamPage'));
const TeamManagementPage = lazy(() => import('./pages/TeamManagementPage'));
const OrganizerDashboard = lazy(() => import('./pages/OrganizerDashboard'));
const EventFormPage = lazy(() => import('./pages/EventFormPage'));
const AdminApprovalPage = lazy(() => import('./pages/AdminApprovalPage'));
const ProfileSettingsPage = lazy(() => import('./pages/ProfileSettingsPage'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
          <Navbar />
          <div className="flex-1">
            <ErrorBoundary>
              <Suspense
                fallback={
                  <div className="min-h-[50vh] flex items-center justify-center text-xs text-slate-500">
                    Loading view...
                  </div>
                }
              >
                <Routes>
              {/* Authentication & Role Portals */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/login/:portalRole" element={<LoginPage />} />

              {/* Feature 1: Public Event Discovery */}
              <Route path="/" element={<PublicEventsPage />} />
              <Route path="/calendar" element={<CalendarPage />} />

              {/* Personalized Student Discovery (Protected) */}
              <Route
                path="/recommended"
                element={
                  <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']} portal="student">
                    <RecommendedEventsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookmarks"
                element={
                  <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']} portal="student">
                    <BookmarksPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-registrations"
                element={
                  <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']} portal="student">
                    <MyRegistrationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']} portal="student">
                    <ProfileSettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Feature 2: Team Formation & Registration */}
              <Route path="/teams" element={<TeamFinderPage />} />
              <Route
                path="/teams/me"
                element={
                  <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']} portal="student">
                    <MyTeamsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teams/create"
                element={
                  <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']} portal="student">
                    <CreateTeamPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/teams/:id"
                element={
                  <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']} portal="student">
                    <TeamManagementPage />
                  </ProtectedRoute>
                }
              />

              {/* Organizer Studio (Restricted to Organizers & Admins) */}
              <Route
                path="/organizer"
                element={
                  <ProtectedRoute allowedRoles={['organizer', 'admin']} portal="organizer">
                    <OrganizerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/organizer/events/new"
                element={
                  <ProtectedRoute allowedRoles={['organizer', 'admin']} portal="organizer">
                    <EventFormPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/organizer/events/edit/:id"
                element={
                  <ProtectedRoute allowedRoles={['organizer', 'admin']} portal="organizer">
                    <EventFormPage />
                  </ProtectedRoute>
                }
              />

              {/* Administrative Approval Desk (Restricted to Admins ONLY) */}
              <Route
                path="/admin/approvals"
                element={
                  <ProtectedRoute allowedRoles={['admin']} portal="admin">
                    <AdminApprovalPage />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </div>

          {/* Minimal Light Footer */}
          <footer className="border-t border-slate-200 bg-white py-8 px-4 text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-800">EVENTRA</span>
                <span>• Smart Event Discovery & Team Collaboration Platform</span>
              </div>
              <p>MERN Stack Architecture • Minimal Light-Themed System</p>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
