import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PageLoader } from '@/components/ui'
import { AppShell } from '@/components/layout/AppShell'
import { NAV } from '@/components/layout/nav'
import { useAuth } from '@/features/auth/AuthProvider'
import { LoginPage, PendingAccessPage, ResetPasswordPage, SetupRequiredPage } from '@/features/auth/AuthPages'
import { isSupabaseConfigured } from '@/lib/supabase'

const OverviewPage = lazy(() => import('@/features/overview/OverviewPage').then((m) => ({ default: m.OverviewPage })))
const ClientsPage = lazy(() => import('@/features/clients/ClientsPage').then((m) => ({ default: m.ClientsPage })))
const ClientProfile = lazy(() => import('@/features/clients/ClientProfile').then((m) => ({ default: m.ClientProfile })))
const ProjectsPage = lazy(() => import('@/features/projects/ProjectsPage').then((m) => ({ default: m.ProjectsPage })))
const ProjectDetail = lazy(() => import('@/features/projects/ProjectDetail').then((m) => ({ default: m.ProjectDetail })))
const TasksPage = lazy(() => import('@/features/tasks/TasksPage').then((m) => ({ default: m.TasksPage })))
const TeamPage = lazy(() => import('@/features/team/TeamPage').then((m) => ({ default: m.TeamPage })))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const ModulePage = lazy(() => import('@/pages/ModulePage').then((m) => ({ default: m.ModulePage })))
const PortalPage = lazy(() => import('@/features/portal/PortalPage').then((m) => ({ default: m.PortalPage })))

function Routed() {
  const { session, profile, loading, isStaff } = useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center"><PageLoader /></div>
  if (!session) {
    return (
      <Routes>
        <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
        <Route path="*" element={<LoginPage />} />
      </Routes>
    )
  }
  if (profile?.role === 'client' && profile.status === 'ativo' && profile.client_id) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
          <Route path="*" element={<PortalPage />} />
        </Routes>
      </Suspense>
    )
  }
  if (!isStaff) return <PendingAccessPage />

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/redefinir-senha" element={<ResetPasswordPage />} />
        <Route element={<AppShell />}>
          <Route index element={<OverviewPage />} />
          <Route path="clientes" element={<ClientsPage />} />
          <Route path="clientes/:id" element={<ClientProfile />} />
          <Route path="projetos" element={<ProjectsPage />} />
          <Route path="projetos/:id" element={<ProjectDetail />} />
          <Route path="tarefas" element={<TasksPage />} />
          <Route path="equipe" element={<TeamPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
          {NAV.filter((n) => !n.ready).map((n) => <Route key={n.to} path={n.to.slice(1)} element={<ModulePage />} />)}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default function App() {
  if (!isSupabaseConfigured) return <SetupRequiredPage />
  return <BrowserRouter><Routed /></BrowserRouter>
}
