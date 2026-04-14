import { Request, Response } from 'express'
import * as AuthService from '../services/auth.service'

export const login = async (request: Request, response: Response) => {
  const data = request.body
  try {
    const result = await AuthService.login(data)
    return response.json(result)
  } catch (error: any) {
    return response.status(401).json({ message: error.message })
  }
}

/**
 * Padrão Judify: Authorization: Bearer <refresh_token>
 */
export const refreshToken = async (request: Request, response: Response) => {
  const authHeader = request.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return response.status(400).json({
      detail:
        'Refresh token não fornecido. Use o header Authorization: Bearer <refresh_token>',
    })
  }
  const refreshTokenString = authHeader.slice('Bearer '.length).trim()
  if (!refreshTokenString) {
    return response.status(400).json({ detail: 'Refresh token vazio.' })
  }
  try {
    const result = await AuthService.refreshWithToken(refreshTokenString)
    return response.json(result)
  } catch (error: any) {
    return response.status(401).json({ detail: error.message ?? 'Refresh token inválido' })
  }
}

/** Logout stateless: compatível com cliente mobile (sem invalidação de JWT no servidor). */
export const logout = async (_request: Request, response: Response) => {
  return response.status(200).json({ ok: true })
}
