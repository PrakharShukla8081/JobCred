import { auth } from '@/server/auth'
import { isBlockedAuthPath } from '@/server/auth-routes'

export const runtime = 'nodejs'

function handle(request: Request) {
  if (isBlockedAuthPath(new URL(request.url).pathname)) return Response.json({ error: 'NOT_FOUND' }, { status: 404 })
  return auth.handler(request)
}

export async function GET(request: Request) {
  return handle(request)
}

export async function POST(request: Request) {
  return handle(request)
}

export async function PUT(request: Request) {
  return handle(request)
}

export async function PATCH(request: Request) {
  return handle(request)
}

export async function DELETE(request: Request) {
  return handle(request)
}
