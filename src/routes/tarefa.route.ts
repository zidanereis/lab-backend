import { Authentication } from '@/middleware/auth.middleware';
import { Router } from 'express';
import * as TarefaController from '../controllers/tarefa.controller'

const router = Router();

router.get('/minhas-tarefas', Authentication(), TarefaController.listTarefas.bind(TarefaController));
router.get('/:id', Authentication(), TarefaController.getTarefaById.bind(TarefaController));
router.post('/', Authentication(), TarefaController.createTarefa.bind(TarefaController));
// router.put('/tarefas/:id', Authentication(), TarefaController.updateTarefa);
router.delete('/:id', Authentication(), TarefaController.deleteTarefa.bind(TarefaController));

export default router;