import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import NavBar from '../components/NavBar.jsx'
import Toast from '../components/Toast.jsx'
import UpdateBanner from '../components/UpdateBanner.jsx'
import PageErrorBoundary from '../components/PageErrorBoundary.jsx'
import { Loader } from '../components/StatusView.jsx'

export default function RootLayout() {
  const location = useLocation()

  // new page -> scroll to the top
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <>
      <NavBar />
      <UpdateBanner />

      <main className="container">
        {/* key: after moving to another page the error message is cleared */}
        <PageErrorBoundary key={location.pathname}>
          <Suspense fallback={<Loader text="Loading page…" />}>
            <Outlet />
          </Suspense>
        </PageErrorBoundary>
      </main>

      <footer className="footer">
        Airdrop Hunter · React end-term project · all projects are fictional, no real money is involved
      </footer>

      <Toast />
    </>
  )
}
