import * as tarefaService from '../services/tarefa.service';
import { Request, Response } from 'express';

export async function listTarefas(request: Request, response: Response) {
    try {
        const tarefas = await tarefaService.list();
        return response.status(200).json({ tarefas });
    } catch (error) {
        return response.status(500).json({
            message: error instanceof Error ? error.message : 'Erro ao listar tarefas',
        });
    }
}

export async function getTarefaById(request: Request, response: Response) {
    try {
        const { id } = request.params as { id: string };
        const tarefa = await tarefaService.getById(id);
        if (!tarefa) {
            return response.status(404).json({ message: 'Tarefa não encontrada' });
        }
        return response.status(200).json({ tarefa });
    } catch (error) {
        return response.status(500).json({
            message: error instanceof Error ? error.message : 'Erro ao buscar tarefa',
        });
    }
}

export async function createTarefa(request: Request, response: Response) {
    try {
        const { titulo, descricao, turma_id, data_entrega } = request.body as {
            titulo: string;
            descricao?: string;
            turma_id: string;
            data_entrega: string | Date;
        };

        if (!titulo || !turma_id || !data_entrega) {
            return response.status(400).json({
                message: 'titulo, turma_id e data_entrega são obrigatórios',
            });
        }

        const payload: {
            titulo: string;
            descricao?: string;
            turma_id: string;
            data_entrega: Date;
        } = {
            titulo,
            turma_id,
            data_entrega: new Date(data_entrega),
        };
        if (descricao !== undefined) {
            payload.descricao = descricao;
        }

        const tarefa = await tarefaService.create(payload);

        return response.status(201).json({ tarefa });
    } catch (error) {
        return response.status(500).json({
            message: error instanceof Error ? error.message : 'Erro ao criar tarefa',
        });
    }
}

export async function updateTarefa(request: Request, response: Response) {
    try {
        const { id } = request.params as { id: string };
        const { titulo, descricao, turma_id, data_entrega } = request.body as Partial<{
            titulo: string;
            descricao?: string;
            turma_id: string;
            data_entrega?: string | Date;
        }>;

        const payload: Partial<{
            titulo: string;
            descricao?: string;
            turma_id: string;
            data_entrega: Date;
        }> = {};
        if (titulo !== undefined) payload.titulo = titulo;
        if (descricao !== undefined) payload.descricao = descricao;
        if (turma_id !== undefined) payload.turma_id = turma_id;
        if (data_entrega !== undefined) payload.data_entrega = new Date(data_entrega);

        const tarefa = await tarefaService.update(id, payload);

        return response.status(200).json({ tarefa });
    } catch (error) {
        return response.status(500).json({
            message: error instanceof Error ? error.message : 'Erro ao atualizar tarefa',
        });
    }
}

export async function deleteTarefa(request: Request, response: Response) {
    try {
        const { id } = request.params as { id: string };
        await tarefaService.remove(id);
        return response.status(200).json({ message: 'Tarefa deletada com sucesso' });
    } catch (error) {
        return response.status(500).json({
            message: error instanceof Error ? error.message : 'Erro ao deletar tarefa',
        });
    }
}