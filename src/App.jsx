import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import RootLayout from './layouts/RootLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
// not lazy: it must open even when nothing else can be downloaded
import OfflinePage from './pages/OfflinePage.jsx'

// these pages are downloaded only when the user opens them
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const ProjectDetailsPage = lazy(() => import('./pages/ProjectDetailsPage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const SignupPage = lazy(() => import('./pages/SignupPage.jsx'))
const WalletsPage = lazy(() => import('./pages/WalletsPage.jsx'))
const HuntsPage = lazy(() => import('./pages/HuntsPage.jsx'))
const HuntDetailsPage = lazy(() => import('./pages/HuntDetailsPage.jsx'))
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="offline" element={<OfflinePage />} />

        <Route path="projects">
          <Route index element={<ProjectsPage />} />
          <Route path=":id" element={<ProjectDetailsPage />} />
        </Route>

        {/* only for logged in users, the others go to /login */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="wallets" element={<WalletsPage />} />
          <Route path="hunts">
            <Route index element={<HuntsPage />} />
            <Route path=":id" element={<HuntDetailsPage />} />
          </Route>
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
