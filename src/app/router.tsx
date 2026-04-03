import { createBrowserRouter, Navigate } from 'react-router-dom'
import { PortalGuard } from '@/components/shared/PortalGuard'
import { AuthRedirect } from '@/app/AuthRedirect'

// Layouts
import { AdminLayout } from '@/portals/admin/AdminLayout'
import { TeamLayout } from '@/portals/team/TeamLayout'
import { PartnerLayout } from '@/portals/partner/PartnerLayout'

// Public pages
import { LandingPage } from '@/pages/public/LandingPage'
import { AuthPage } from '@/pages/public/AuthPage'
import { BlogListingPage } from '@/pages/public/BlogListingPage'
import { BlogManagePage } from '@/pages/public/BlogManagePage'
import { BlogPostPage } from '@/pages/public/BlogPostPage'
import { NotFoundPage } from '@/pages/public/NotFoundPage'
import { PrivacyPolicyPage } from '@/pages/public/PrivacyPolicyPage'
import { TermsOfUsePage } from '@/pages/public/TermsOfUsePage'

// Admin pages
import { AdminDashboardPage } from '@/portals/admin/pages/DashboardPage'
import { AdminProjectsPage } from '@/portals/admin/pages/ProjectsPage'
import { AdminNewProjectPage } from '@/portals/admin/pages/NewProjectPage'
import { AdminProjectDetailPage } from '@/portals/admin/pages/ProjectDetailPage'
import { AdminProjectBoardPage } from '@/portals/admin/pages/ProjectBoardPage'
import { AdminKanbanPage } from '@/portals/admin/pages/KanbanPage'
import { AdminProjectSprintsPage } from '@/portals/admin/pages/ProjectSprintsPage'
import { AdminTimelinePage } from '@/portals/admin/pages/TimelinePage'
import { AdminCalendarPage } from '@/portals/admin/pages/CalendarPage'
import { AdminLeadsPage } from '@/portals/admin/pages/LeadsPage'
import { AdminPartnersPage } from '@/portals/admin/pages/PartnersPage'
import { AdminPartnerDetailPage } from '@/portals/admin/pages/PartnerDetailPage'
import { AdminFinanceiroPage } from '@/portals/admin/pages/FinanceiroPage'
import { AdminInvoicesPage } from '@/portals/admin/pages/InvoicesPage'
import { AdminReportsPage } from '@/portals/admin/pages/ReportsPage'
import { AdminTeamPage } from '@/portals/admin/pages/TeamPage'
import { AdminRolesPage } from '@/portals/admin/pages/RolesPage'
import { AdminInvitesPage } from '@/portals/admin/pages/InvitesPage'
import { AdminTimeTrackingPage } from '@/portals/admin/pages/TimeTrackingPage'
import { AdminDocumentsPage } from '@/portals/admin/pages/DocumentsPage'
import { AdminChatPage } from '@/portals/admin/pages/ChatPage'
import { AdminPasswordsPage } from '@/portals/admin/pages/PasswordsPage'
import { AdminBugsPage } from '@/portals/admin/pages/BugsPage'
import { AdminNotificationsPage } from '@/portals/admin/pages/NotificationsPage'
import { AdminSettingsPage } from '@/portals/admin/pages/SettingsPage'
import { AdminWorkspaceSettingsPage } from '@/portals/admin/pages/WorkspaceSettingsPage'

// Team pages
import { TeamDashboardPage } from '@/portals/team/pages/DashboardPage'
import { TeamProjectsPage } from '@/portals/team/pages/ProjectsPage'
import { TeamProjectDetailPage } from '@/portals/team/pages/ProjectDetailPage'
import { TeamProjectBoardPage } from '@/portals/team/pages/ProjectBoardPage'
import { TeamKanbanPage } from '@/portals/team/pages/KanbanPage'
import { TeamTasksPage } from '@/portals/team/pages/TasksPage'
import { TeamCalendarPage } from '@/portals/team/pages/CalendarPage'
import { TeamTimeTrackingPage } from '@/portals/team/pages/TimeTrackingPage'
import { TeamChatPage } from '@/portals/team/pages/ChatPage'
import { TeamDocumentsPage } from '@/portals/team/pages/DocumentsPage'
import { TeamBugsPage } from '@/portals/team/pages/BugsPage'
import { TeamNotificationsPage } from '@/portals/team/pages/NotificationsPage'
import { TeamSettingsPage } from '@/portals/team/pages/SettingsPage'

// Partner pages
import { PartnerDashboardPage } from '@/portals/partner/pages/DashboardPage'
import { PartnerDeliverablesPage } from '@/portals/partner/pages/DeliverablesPage'
import { PartnerDocumentsPage } from '@/portals/partner/pages/DocumentsPage'
import { PartnerPaymentsPage } from '@/portals/partner/pages/PaymentsPage'
import { PartnerChatPage } from '@/portals/partner/pages/ChatPage'
import { PartnerSettingsPage } from '@/portals/partner/pages/SettingsPage'

export const router = createBrowserRouter([
  // ─── Public routes ───────────────────────────────
  { path: '/', element: <LandingPage /> },
  { path: '/privacidade', element: <PrivacyPolicyPage /> },
  { path: '/termos', element: <TermsOfUsePage /> },
  { path: '/auth', element: <AuthPage /> },
  { path: '/auth-redirect', element: <AuthRedirect /> },
  {
    path: '/blog',
    children: [
      { index: true, element: <BlogListingPage /> },
      { path: 'manage', element: <BlogManagePage /> },
      { path: ':slug', element: <BlogPostPage /> },
    ],
  },

  // ─── Redirects ───────────────────────────────────
  { path: '/partner-dashboard', element: <Navigate to="/partner/dashboard" replace /> },

  // ─── Admin portal ────────────────────────────────
  {
    path: '/admin',
    element: <PortalGuard type="admin" />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: 'dashboard', element: <AdminDashboardPage /> },
          { path: 'projects', element: <AdminProjectsPage /> },
          { path: 'projects/new', element: <AdminNewProjectPage /> },
          { path: 'projects/:id', element: <AdminProjectDetailPage /> },
          { path: 'projects/:id/board', element: <AdminProjectBoardPage /> },
          { path: 'projects/:id/sprints', element: <AdminProjectSprintsPage /> },
          { path: 'kanban', element: <AdminKanbanPage /> },
          { path: 'kanban/:projectId', element: <AdminKanbanPage /> },
          { path: 'timeline', element: <AdminTimelinePage /> },
          { path: 'calendar', element: <AdminCalendarPage /> },
          { path: 'leads', element: <AdminLeadsPage /> },
          { path: 'partners', element: <AdminPartnersPage /> },
          { path: 'partners/:id', element: <AdminPartnerDetailPage /> },
          { path: 'financeiro', element: <AdminFinanceiroPage /> },
          { path: 'financeiro/invoices', element: <AdminInvoicesPage /> },
          { path: 'reports', element: <AdminReportsPage /> },
          { path: 'team', element: <AdminTeamPage /> },
          { path: 'team/roles', element: <AdminRolesPage /> },
          { path: 'team/invites', element: <AdminInvitesPage /> },
          { path: 'time-tracking', element: <AdminTimeTrackingPage /> },
          { path: 'documents', element: <AdminDocumentsPage /> },
          { path: 'chat', element: <AdminChatPage /> },
          { path: 'passwords', element: <AdminPasswordsPage /> },
          { path: 'bugs', element: <AdminBugsPage /> },
          { path: 'notifications', element: <AdminNotificationsPage /> },
          { path: 'settings', element: <AdminSettingsPage /> },
          { path: 'settings/workspace', element: <AdminWorkspaceSettingsPage /> },
        ],
      },
    ],
  },

  // ─── Team portal ─────────────────────────────────
  {
    path: '/app',
    element: <PortalGuard type="member" />,
    children: [
      {
        element: <TeamLayout />,
        children: [
          { path: 'dashboard', element: <TeamDashboardPage /> },
          { path: 'projects', element: <TeamProjectsPage /> },
          { path: 'projects/:id', element: <TeamProjectDetailPage /> },
          { path: 'projects/:id/board', element: <TeamProjectBoardPage /> },
          { path: 'kanban', element: <TeamKanbanPage /> },
          { path: 'kanban/:projectId', element: <TeamKanbanPage /> },
          { path: 'tasks', element: <TeamTasksPage /> },
          { path: 'calendar', element: <TeamCalendarPage /> },
          { path: 'time-tracking', element: <TeamTimeTrackingPage /> },
          { path: 'chat', element: <TeamChatPage /> },
          { path: 'documents', element: <TeamDocumentsPage /> },
          { path: 'bugs', element: <TeamBugsPage /> },
          { path: 'notifications', element: <TeamNotificationsPage /> },
          { path: 'settings', element: <TeamSettingsPage /> },
        ],
      },
    ],
  },

  // ─── Partner portal ──────────────────────────────
  {
    path: '/partner',
    element: <PortalGuard type="partner" />,
    children: [
      {
        element: <PartnerLayout />,
        children: [
          { path: 'dashboard', element: <PartnerDashboardPage /> },
          { path: 'deliverables', element: <PartnerDeliverablesPage /> },
          { path: 'documents', element: <PartnerDocumentsPage /> },
          { path: 'payments', element: <PartnerPaymentsPage /> },
          { path: 'chat', element: <PartnerChatPage /> },
          { path: 'settings', element: <PartnerSettingsPage /> },
        ],
      },
    ],
  },

  // ─── Catch-all ───────────────────────────────────
  { path: '*', element: <NotFoundPage /> },
])
