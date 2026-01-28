/*
  Warnings:

  - You are about to drop the column `opcoes` on the `Questao` table. All the data in the column will be lost.
  - You are about to drop the column `opcaoTexto` on the `Resposta` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Questao" DROP COLUMN "opcoes";

-- AlterTable
ALTER TABLE "Resposta" DROP COLUMN "opcaoTexto",
ADD COLUMN     "opcaoId" INTEGER;

-- CreateTable
CREATE TABLE "Opcao" (
    "id" SERIAL NOT NULL,
    "questaoId" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,

    CONSTRAINT "Opcao_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Opcao" ADD CONSTRAINT "Opcao_questaoId_fkey" FOREIGN KEY ("questaoId") REFERENCES "Questao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resposta" ADD CONSTRAINT "Resposta_opcaoId_fkey" FOREIGN KEY ("opcaoId") REFERENCES "Opcao"("id") ON DELETE SET NULL ON UPDATE CASCADE;
