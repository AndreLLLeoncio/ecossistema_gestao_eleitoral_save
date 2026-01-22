/*
  Warnings:

  - Added the required column `pesquisadorId` to the `Entrevista` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Entrevista" ADD COLUMN     "pesquisadorId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "Entrevista" ADD CONSTRAINT "Entrevista_pesquisadorId_fkey" FOREIGN KEY ("pesquisadorId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
