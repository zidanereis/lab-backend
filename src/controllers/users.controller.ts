import { Request, Response } from 'express'
import * as UserService from '../services/users.service'

const sanitizeUser = <T extends { password?: string }>(user: T) => {
  const { password: _p, ...safe } = user
  return safe
}

/** Perfil do usuario logado (padrao Judify: GET /users/me). */
export const getMe = async (req: Request, res: Response) => {
  const authUser = (req as Request & { user?: { id: string } }).user
  if (!authUser?.id) {
    return res.status(401).json({ message: 'Nao autenticado' })
  }
  try {
    const user = await UserService.getById(authUser.id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    return res.json(sanitizeUser(user))
  } catch (e: any) {
    return res.status(500).json({ message: e?.message ?? 'Erro ao carregar usuario' })
  }
}

export const getAllUsers = async (_req: Request, res: Response) => {
  const users = await UserService.list()
  res.json(users.map(sanitizeUser))
}

export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string }
  const user = await UserService.getById(id)
  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }
  res.json(sanitizeUser(user))
}

export const createUser = async (req: Request, res: Response) => {
  const { email, username, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }
  const existingUser = await UserService.getByEmail(email)
  if (existingUser) {
    return res.status(409).json({ message: 'Email already in use' })
  }
  const newUser = await UserService.create({ email, username, password })
  res.status(201).json(sanitizeUser(newUser))
}

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string }
  try {
    await UserService.remove(id)

    return res.json({
      message: 'Usuario deletado com sucesso!',
    })
  } catch (error: any) {
    return res.json({
      message: error.message,
    })
  }
}
