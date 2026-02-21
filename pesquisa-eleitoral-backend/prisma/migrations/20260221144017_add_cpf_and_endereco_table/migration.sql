-- CreateTable
CREATE TABLE "Endereco" (
    "id" SERIAL NOT NULL,
    "logradouro" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "complemento" TEXT,
    "bairro" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "uf" TEXT NOT NULL,
    "cep" TEXT NOT NULL,

    CONSTRAINT "Endereco_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Usuario" ADD COLUMN "cpf" TEXT;
ALTER TABLE "Usuario" ADD COLUMN "enderecoId" INTEGER;

-- Migrar dados antigos de endereco para a nova tabela
-- Criar um endereco genérico para usuários que tinham endereço em texto
DO $$
DECLARE
    endereco_generico_id INTEGER;
BEGIN
    -- Se houver usuários com endereco preenchido, criar um endereço genérico
    IF EXISTS (SELECT 1 FROM "Usuario" WHERE "endereco" IS NOT NULL) THEN
        INSERT INTO "Endereco" (logradouro, numero, complemento, bairro, cidade, uf, cep)
        VALUES ('Migrado do sistema antigo', 'S/N', NULL, 'Centro', 'Indefinida', 'SP', '00000-000')
        RETURNING id INTO endereco_generico_id;
        
        -- Vincular usuários ao endereço genérico
        UPDATE "Usuario" 
        SET "enderecoId" = endereco_generico_id 
        WHERE "endereco" IS NOT NULL;
    END IF;
END $$;

-- DropColumn
ALTER TABLE "Usuario" DROP COLUMN "endereco";

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_cpf_key" ON "Usuario"("cpf");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_enderecoId_fkey" FOREIGN KEY ("enderecoId") REFERENCES "Endereco"("id") ON DELETE SET NULL ON UPDATE CASCADE;
