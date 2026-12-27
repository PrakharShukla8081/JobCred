'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { confirmMyCvParse, startMyCvParse } from '@/server/cv-parsing'

type Draft = { headline: string; experience: string; education: string; projects: string; skills: string }

export function CvParseReview({ status, parseId, draft }: { status: string; parseId?: string; draft: Draft }) {
  const router = useRouter()
  const [form, setForm] = useState(draft)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (status !== 'PENDING') return
    const timer = setInterval(() => router.refresh(), 3000)
    return () => clearInterval(timer)
  }, [status, router])

  const run = async (action: () => Promise<{ ok: boolean }>, reload = false) => {
    setBusy(true)
    setMessage('')
    try {
      const result = await action()
      // A full reload makes the profile form above pick up the saved values.
      if (result.ok && reload) window.location.reload()
      else if (result.ok) router.refresh()
      else setMessage('That did not work. Please check your entries.')
    } catch {
      setMessage('That did not work. Please try again.')
    }
    setBusy(false)
  }

  const lines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean)

  return (
    <div className="pilot-form">
      <h2>Fill profile from CV</h2>
      {status === 'PENDING' && <p role="status">Reading your CV…</p>}
      {status === 'CONFIRMED' && <p>You have already saved the details from your latest CV.</p>}
      {status === 'FAILED' && <p role="alert">We could not read sections from this CV. You can fill the profile yourself.</p>}
      {(status === 'NONE' || status === 'FAILED') && (
        <button className="button button-primary pilot-submit" type="button" disabled={busy} onClick={() => run(startMyCvParse)}>Read my latest CV</button>
      )}
      {status === 'DONE' && parseId && (
        <>
          <p>Read automatically and not checked. Correct anything wrong before saving.</p>
          {(['headline', 'experience', 'education', 'projects', 'skills'] as const).map((key) => (
            <div className="pilot-field" key={key}>
              <label htmlFor={`cv-${key}`}>{key[0].toUpperCase() + key.slice(1)}{key !== 'headline' && ' (one per line)'}</label>
              {key === 'headline'
                ? <input id={`cv-${key}`} maxLength={160} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                : <textarea id={`cv-${key}`} rows={4} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
            </div>
          ))}
          <button className="button button-primary pilot-submit" type="button" disabled={busy} onClick={() => run(() => confirmMyCvParse({
            parseId,
            profile: { headline: form.headline, experience: lines(form.experience), education: lines(form.education), projects: lines(form.projects) },
            skills: lines(form.skills),
          }), true)}>Save to my profile</button>
        </>
      )}
      {message && <p role="alert">{message}</p>}
    </div>
  )
}
