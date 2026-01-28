/*
  Warnings:

  - You are about to drop the column `opcaoId` on the `Resposta` table. All the data in the column will be lost.
  - You are about to drop the `Opcao` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Opcao" DROP CONSTRAINT "Opcao_questaoId_fkey";

-- DropForeignKey
ALTER TABLE "Resposta" DROP CONSTRAINT "Resposta_opcaoId_fkey";

-- AlterTable
ALTER TABLE "Questao" ADD COLUMN     "opcoes" JSONB NOT NULL DEFAULT '[]';

-- AlterTable
ALTER TABLE "Resposta" DROP COLUMN "opcaoId",
ADD COLUMN     "opcaoTexto" TEXT;

-- DropTable
DROP TABLE "Opcao";
