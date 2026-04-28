/*
  Warnings:

  - You are about to drop the column `turma_id` on the `tarefas` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."tarefas" DROP CONSTRAINT "tarefas_turma_id_fkey";

-- AlterTable
ALTER TABLE "public"."tarefas" DROP COLUMN "turma_id";
