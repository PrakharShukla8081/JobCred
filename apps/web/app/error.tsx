'use client'

// Shown when a page fails to render, for example when the database is busy or unreachable.
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <section className="auth-shell">
        <div className="auth-card">
          <h1>Something went wrong.</h1>
          <p role="alert">We could not load this page. Please try again in a moment.</p>
          <button className="button button-primary" type="button" onClick={reset}>Try again</button>
        </div>
      </section>
    </main>
  )
}
