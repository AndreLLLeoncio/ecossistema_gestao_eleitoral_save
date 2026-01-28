/*
  Warnings:

  - You are about to drop the column `tipo` on the `Questao` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Questao" DROP COLUMN "tipo",
ADD COLUMN     "justificativa" TEXT;
