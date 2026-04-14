import { Router } from 'express'
import * as UsersController from '../controllers/users.controller'
import { Authentication } from '@/middleware/auth.middleware'

const router = Router()

router.get('/me', Authentication(), UsersController.getMe)
router.get('/', UsersController.getAllUsers)
router.get('/:id', UsersController.getUserById)
router.post("/", UsersController.createUser);
router.delete("/:id", UsersController.deleteUser)

export default router;