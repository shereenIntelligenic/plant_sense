import { createHash } from 'node:crypto'
import type { Request, RequestHandler } from 'express'

type AuthenticatedRequest = Request & { userId?: string }
export const requireUser: RequestHandler = (request, response, next) => {
  const authorization = request.header('authorization')
  if (!authorization?.startsWith('Bearer ') || authorization.length < 16) { response.status(401).json({ message: 'A private PlantSense access token is required.' }); return }
  ;(request as AuthenticatedRequest).userId = createHash('sha256').update(authorization.slice(7)).digest('hex')
  next()
}
export function userIdOf(request: Request): string { const userId = (request as AuthenticatedRequest).userId; if (!userId) throw new Error('Authenticated user missing'); return userId }
