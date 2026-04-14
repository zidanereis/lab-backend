import { getById } from '@/services/users.service'
import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

type AccessPayload = { id: string; typ?: string }

export const Authentication = () => {
  return async (request: Request, response: Response, next: NextFunction) => {
    const { authorization } = request.headers

    if (!authorization) {
      return response.status(401).json({ error: 'Token is missing' })
    }

    const token = authorization.replace('Bearer', '').trim()

    let verificationResponse: AccessPayload
    try {
      verificationResponse = jwt.verify(token, process.env.JWT_SECRET!) as AccessPayload
    } catch {
      return response.status(401).json({ error: 'Token inválido ou expirado' })
    }

    if (verificationResponse.typ === 'refresh') {
      return response.status(401).json({
        error: 'Use o refresh token apenas em POST /auth/refresh-token',
      })
    }

    const user = await getById(verificationResponse.id)
    if (user) {
      request.user = {
        id: user?.id,
        email: user?.email,
        username: user?.username ?? '',
      }
    }
    return next()
  }
}
