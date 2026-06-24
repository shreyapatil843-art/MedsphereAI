import { useState, type FormEvent } from 'react'
import './Dashboard.css'
import { IconAdminShield, IconHeadlineSpark, IconHealthLogo } from './icons'

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function EntryPage({
  onSignedIn,
  onOpenAdminPortal,
}: {
  onSignedIn: (email: string) => void
  onOpenAdminPortal: () => void
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function submit(e: FormEvent) {
    e.preventDefault()
    const em = email.trim()
    if (!isValidEmail(em)) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    setError('')
    onSignedIn(em)
  }

  return (
    <div className="hsEntryRoot">
      <div className="hsEntryShell">
        <div className="hsEntryBrand">
          <div className="hsLogo" aria-hidden="true">
            <IconHealthLogo size={26} />
          </div>
          <div>
            <h1 className="hsEntryTitle">
              <span className="hsBrandHeadlineIcon" aria-hidden>
                <IconHeadlineSpark size={22} />
              </span>
              Medisphere AI
            </h1>
            <p className="hsEntryTagline">Sign in as a patient user or open the staff admin console</p>
          </div>
        </div>

        <div className="hsEntryChoiceGrid">
          <div className="hsCard hsEntryCard">
            <div className="hsCardHeader">
              <div className="hsCardHeaderTitle">
                <h2>Patient / user</h2>
                <small>Healthcare dashboard for you and your family</small>
              </div>
            </div>
            <form className="hsEntryForm" onSubmit={submit}>
              <div className="hsField">
                <label htmlFor="hs-entry-email">Email</label>
                <input
                  id="hs-entry-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="hsField">
                <label htmlFor="hs-entry-password">Password</label>
                <input
                  id="hs-entry-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                />
              </div>
              {error ? <div className="hsWarnText">{error}</div> : null}
              <button className="hsButton hsButtonPrimary hsEntrySubmit" type="submit">
                Sign in to dashboard
              </button>
              <p className="hsEntryHint">Demo: any valid email and a password of at least 6 characters.</p>
            </form>
          </div>

          <div className="hsCard hsEntryCard hsEntryAdminCard">
            <div className="hsCardHeader">
              <div className="hsCardHeaderTitle hsAdminHeaderBrand">
                <span className="hsEntryAdminIcon" aria-hidden>
                  <IconAdminShield size={28} />
                </span>
                <div>
                  <h2>Administrator</h2>
                  <small>Separate staff login — appointments, users, and safety events</small>
                </div>
              </div>
            </div>
            <p className="hsEntryAdminBody">
              The admin console is not part of the patient dashboard. Use your admin email and password on the next
              screen.
            </p>
            <button className="hsButton hsButtonPrimary hsEntrySubmit" type="button" onClick={() => onOpenAdminPortal()}>
              Open admin console
            </button>
            <p className="hsEntryHint">Demo: admin@medisphereai.com / admin123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
