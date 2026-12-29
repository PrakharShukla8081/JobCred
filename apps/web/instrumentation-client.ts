import { z } from 'zod'

// Zod otherwise tests whether it may compile code with eval, which the Content Security Policy blocks and reports.
z.config({ jitless: true })
