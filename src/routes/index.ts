import { Router } from "express";
import usersRouter from './users.route';
import authRouter from './auth.route';
import unidadeRouter from './unidade.route';
import tarefaRouter from './tarefa.route';

const router = Router();

router.use('/users', usersRouter);
router.use('/auth', authRouter);
router.use('/tarefas', tarefaRouter);
router.use('/unidades', unidadeRouter);
export default router;