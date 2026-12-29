'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function CvUpload({ hasCv }: { hasCv: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const upload = async (formData: FormData) => {
    const file = formData.get('cv')
    if (file instanceof File && file.size > 4 * 1024 * 1024) {
      setMessage('This file is too large. Use a PDF or DOCX up to 4 MB.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch('/api/candidate/cv', { method: 'POST', body: formData })
      if (response.ok) router.refresh()
      setMessage(response.ok ? 'CV uploaded.'
        : response.status === 429 ? 'Upload limit reached. Try again tomorrow.'
        : response.status === 503 ? 'CV upload is not available right now. Please try again later.'
        : 'Upload failed. Use a PDF or DOCX up to 4 MB.')
    } catch {
      setMessage('Upload failed. Please try again.')
    }
    setBusy(false)
  }

  return (
    <form className="pilot-form" action={upload}>
      <div className="pilot-field">
        <label htmlFor="cv">PDF or DOCX, up to 4 MB</label>
        <input id="cv" name="cv" type="file" accept=".pdf,.docx" required />
      </div>
      <button className="button button-primary pilot-submit" type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Upload CV'}</button>
      {message && <p className="pilot-form-message pilot-form-message-success" role="status">{message}</p>}
      {hasCv && <a className="text-link" href="/api/candidate/cv">Download my latest CV</a>}
    </form>
  )
}
