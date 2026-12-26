'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export function SignOutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const signOut = async () => {
    setLoading(true)
    await authClient.signOut()
    router.replace('/sign-in')
    router.refresh()
  }

  return <button className="button button-outline button-small" type="button" onClick={signOut} disabled={loading}>{loading ? 'Signing out…' : 'Sign out'}</button>
}
