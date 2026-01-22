/*
  Warnings:

  - You are about to drop the column `dataFim` on the `Questionario` table. All the data in the column will be lost.
  - You are about to drop the column `dataInicio` on the `Questionario` table. All the data in the column will be lost.
  - You are about to drop the column `usuarioId` on the `Resposta` table. All the data in the column will be lost.
  - Added the required column `entrevistaId` to the `Resposta` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Resposta" DROP CONSTRAINT "Resposta_opcaoId_fkey";

-- DropForeignKey
ALTER TABLE "Resposta" DROP CONSTRAINT "Resposta_usuarioId_fkey";

-- AlterTable
ALTER TABLE "Questionario" DROP COLUMN "dataFim",
DROP COLUMN "dataInicio",
ADD COLUMN     "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Resposta" DROP COLUMN "usuarioId",
ADD COLUMN     "entrevistaId" INTEGER NOT NULL,
ALTER COLUMN "opcaoId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "Entrevista" (
    "id" SERIAL NOT NULL,
    "questionarioId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "dataInicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataFim" TIMESTAMP(3),
    "finalizada" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Entrevista_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Entrevista" ADD CONSTRAINT "Entrevista_questionarioId_fkey" FOREIGN KEY ("questionarioId") REFERENCES "Questionario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Entrevista" ADD CONSTRAINT "Entrevista_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resposta" ADD CONSTRAINT "Resposta_entrevistaId_fkey" FOREIGN KEY ("entrevistaId") REFERENCES "Entrevista"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resposta" ADD CONSTRAINT "Resposta_opcaoId_fkey" FOREIGN KEY ("opcaoId") REFERENCES "Opcao"("id") ON DELETE SET NULL ON UPDATE CASCADE;
