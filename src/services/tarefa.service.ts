import prisma from "@/prisma/client";

export async function list() {
    return prisma.tarefa.findMany({ orderBy: { created_at: 'desc' } });
}

export async function getById(id: string) {
    return prisma.tarefa.findUnique({ where: { id } });
}

export async function create(data: { 
    titulo: string; descricao?: string; turma_id: string;
    data_entrega: Date;
}) {
    return prisma.tarefa.create({ data });
}

export async function update(id: string, data: Partial<{
    titulo: string; descricao?: string; turma_id: string; data_entrega: Date;
}>) {
    return prisma.tarefa.update({
        where: { id },
        data,
    });
}

export async function remove(id: string) {
    return prisma.tarefa.delete({ where: { id } });
}