import { useCallback, useEffect, useState } from 'react'
import './App.css'
import { ThemeToggle } from './ThemeToggle'
import { AdminApp } from './dashboard/AdminApp'
import { Dashboard } from './dashboard/Dashboard'
import { EntryPage } from './dashboard/EntryPage'
import { clearUserSession, loadUserSession, saveUserSession } from './dashboard/userSession'

function WelcomeToast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onClose, 9000)
    return () => window.clearTimeout(id)
  }, [onClose])

  return (
    <div className="hsWelcomeToast" role="status" aria-live="polite">
      <div className="hsWelcomeToastInner">
        <span className="hsWelcomeToastIcon" aria-hidden>
          ✓
        </span>
        <p className="hsWelcomeToastText">{message}</p>
        <button className="hsWelcomeToastClose" type="button" onClick={onClose} aria-label="Dismiss welcome message">
          ×
        </button>
      </div>
    </div>
  )
}

function App() {
  const [session, setSession] = useState(() => loadUserSession())
  const [welcomeMessage, setWelcomeMessage] = useState<string | null>(null)
  const [adminPortalOpen, setAdminPortalOpen] = useState(false)

  const handleSignedIn = useCallback((email: string) => {
    saveUserSession(email)
    setSession({ email })
    const localPart = email.split('@')[0] || email
    setWelcomeMessage(`Welcome to Medisphere AI, ${localPart}! You are signed in as ${email}.`)
  }, [])

  const handleSignOut = useCallback(() => {
    clearUserSession()
    setSession(null)
    setWelcomeMessage(null)
  }, [])

  const dismissWelcome = useCallback(() => {
    setWelcomeMessage(null)
  }, [])

  if (adminPortalOpen) {
    return (
      <div className="appRoot">
        <ThemeToggle />
        <AdminApp onBackToHome={() => setAdminPortalOpen(false)} />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="appRoot">
        <ThemeToggle />
        <EntryPage onSignedIn={handleSignedIn} onOpenAdminPortal={() => setAdminPortalOpen(true)} />
      </div>
    )
  }

  return (
    <div className="appRoot">
      <ThemeToggle />
      {welcomeMessage ? <WelcomeToast message={welcomeMessage} onClose={dismissWelcome} /> : null}
      <Dashboard userEmail={session.email} onSignOut={handleSignOut} />
    </div>
  )
}

export default App
