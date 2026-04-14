import prisma from '../prisma/client'
import * as bcrypt from 'bcrypt'
import * as UserService from './users.service'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'secret'

/** Alinhado ao Judify (FastAPI): access curto + refresh longo. */
const ACCESS_TOKEN_EXPIRE_MINUTES = 30
const REFRESH_TOKEN_EXPIRE_DAYS = 30

const ACCESS_EXPIRES_IN_SECONDS = ACCESS_TOKEN_EXPIRE_MINUTES * 60

type JwtAccessPayload = { id: string; email: string; typ: 'access' }
type JwtRefreshPayload = { id: string; typ: 'refresh' }

function signAccessToken(user: { id: string; email: string }): string {
  const payload: JwtAccessPayload = {
    id: user.id,
    email: user.email,
    typ: 'access',
  }
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRE_MINUTES * 60,
  })
}

function signRefreshToken(user: { id: string }): string {
  const payload: JwtRefreshPayload = { id: user.id, typ: 'refresh' }
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: `${REFRESH_TOKEN_EXPIRE_DAYS}d`,
  })
}

export const login = async (data: { email: string; password: string }) => {
  if (!data.email || !data.password) {
    throw new Error('Email e senha são obrigatórios')
  }

  const user = await UserService.getByEmail(data.email)

  if (!user) {
    throw new Error('Usuario não encontrado!')
  }

  const isPasswordValid = await bcrypt.compare(data.password, user.password)
  if (!isPasswordValid) {
    throw new Error('Credenciais inválidas')
  }

  const access_token = signAccessToken({ id: user.id, email: user.email })
  const refresh_token = signRefreshToken({ id: user.id })

  return {
    access_token,
    refresh_token,
    expires_in: ACCESS_EXPIRES_IN_SECONDS,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
    },
  }
}

/**
 * Novo access + refresh a partir do Bearer refresh (padrão Judify).
 */
export const refreshWithToken = async (refreshTokenString: string) => {
  let decoded: jwt.JwtPayload & { id?: string; typ?: string }
  try {
    decoded = jwt.verify(refreshTokenString, JWT_SECRET) as jwt.JwtPayload & {
      id?: string
      typ?: string
    }
  } catch {
    throw new Error('Refresh token inválido')
  }

  if (decoded.typ !== 'refresh') {
    throw new Error('Token não é um refresh token')
  }

  if (!decoded.id || typeof decoded.id !== 'string') {
    throw new Error('Refresh token inválido')
  }

  const user = await UserService.getById(decoded.id)
  if (!user) {
    throw new Error('Usuário não encontrado')
  }

  const access_token = signAccessToken({ id: user.id, email: user.email })
  const refresh_token = signRefreshToken({ id: user.id })

  return {
    access_token,
    refresh_token,
    expires_in: ACCESS_EXPIRES_IN_SECONDS,
    refresh_token_expired: false as const,
  }
}

export const me = async (userId: string) => {
  const user = await UserService.getById(userId)
  if (!user) {
    throw new Error('Usuário não encontrado!')
  }

  const { password, ...userWithoutPassword } = user
  return userWithoutPassword
}
