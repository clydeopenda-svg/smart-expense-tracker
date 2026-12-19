import { useState } from "react";
import AuthHero from "../AuthHero.jsx";
import BottomSheet from "../components/BottomSheet.jsx";

// Welcome page (#/). Signed-out visitors log in or register in a bottom sheet.
export default function HomePage({ signedIn, currentUser, onOpenDashboard, auth }) {
  const [authOpen, setAuthOpen] = useState(false);
  const isLogin = auth.mode === "login";

  function openAuth(mode) {
    auth.switchMode(mode);
    setAuthOpen(true);
  }

  return (
    <div className="app-frame welcome">
      <main className="screen welcome-screen" id="main-content">
        <div className="logo">
          <span className="logo-mark" aria-hidden="true">
            S
          </span>
          Smart Expense
        </div>

        <div className="welcome-body">
        <AuthHero />

        <div className="welcome-left">
        <div className="welcome-copy">
          <h1 className="display headline">
            Track every <em>shilling</em> you spend, easily
          </h1>
          <p className="muted lede">
            Log income and expenses, set a monthly budget, and see exactly where your money goes.
          </p>
        </div>

        <div className="welcome-actions">
          {signedIn ? (
            <>
              <button className="btn btn-holo" type="button" onClick={onOpenDashboard}>
                Continue as {currentUser?.username}
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-holo" type="button" onClick={() => openAuth("register")}>
                Get started
              </button>
              <button className="btn btn-outline" type="button" onClick={() => openAuth("login")}>
                I already have an account
              </button>
            </>
          )}
          <p className="legal muted small">
            <a href="/privacy.html">Privacy Policy</a> · <a href="/terms.html">Terms &amp; Conditions</a>
          </p>
        </div>
        </div>
        </div>
      </main>

      {authOpen && !signedIn && (
        <BottomSheet title={isLogin ? "Welcome back" : "Create your account"} onClose={() => setAuthOpen(false)}>
          <div className="segs" role="tablist" aria-label="Log in or register">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`seg${isLogin ? " on" : ""}`}
              onClick={() => auth.switchMode("login")}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={`seg${!isLogin ? " on" : ""}`}
              onClick={() => auth.switchMode("register")}
            >
              Sign up
            </button>
          </div>

          {auth.error && (
            <div className="form-error" role="alert">
              {auth.error}
            </div>
          )}

          <form onSubmit={auth.onSubmit} noValidate className="stack">
            <label className="field" htmlFor="auth-username">
              <span>Username</span>
              <input
                id="auth-username"
                type="text"
                value={auth.username}
                onChange={(event) => auth.setUsername(event.target.value)}
                placeholder="e.g. clyde"
                autoComplete="username"
                autoCapitalize="none"
              />
              {!isLogin && (
                <small className="hint">3–50 characters: letters, numbers, dots, underscores, hyphens.</small>
              )}
            </label>

            <label className="field" htmlFor="auth-password">
              <span>Password</span>
              <input
                id="auth-password"
                type="password"
                value={auth.password}
                onChange={(event) => auth.setPassword(event.target.value)}
                placeholder={isLogin ? "Your password" : "At least 8 characters"}
                autoComplete={isLogin ? "current-password" : "new-password"}
              />
            </label>

            {!isLogin && (
              <label className="field" htmlFor="auth-confirm-password">
                <span>Confirm password</span>
                <input
                  id="auth-confirm-password"
                  type="password"
                  value={auth.confirmPassword}
                  onChange={(event) => auth.setConfirmPassword(event.target.value)}
                  placeholder="Type it again"
                  autoComplete="new-password"
                />
              </label>
            )}

            <button className="btn btn-holo" type="submit" disabled={auth.submitting} aria-busy={auth.submitting}>
              {auth.submitting ? "Please wait..." : isLogin ? "Log in" : "Create account"}
            </button>
          </form>
        </BottomSheet>
      )}
    </div>
  );
}
