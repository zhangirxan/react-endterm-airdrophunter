import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { AppProvider } from './context/AppContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { UserDataProvider } from './context/UserDataContext.jsx'
import { registerServiceWorker } from './services/pwa.js'
import App from './App.jsx'
import './styles/base.css'
import './styles/layout.css'
import './styles/pages.css'

// AppContext listens for this event and shows the "new version" banner
registerServiceWorker({
  onUpdateReady: () => window.dispatchEvent(new Event('app-update-ready')),
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <AuthProvider>
        <UserDataProvider>
          <HashRouter>
            <App />
          </HashRouter>
        </UserDataProvider>
      </AuthProvider>
    </AppProvider>
  </StrictMode>
)
