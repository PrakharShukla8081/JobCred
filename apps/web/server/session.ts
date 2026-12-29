import { cache } from 'react'
import { headers } from 'next/headers'

import { auth } from './auth'

// One session read per page render, shared by the layout, the page and the guards.
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }))
