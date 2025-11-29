/*
  Warnings:

  - You are about to drop the `permisos` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `rol_permisos` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."rol_permisos" DROP CONSTRAINT "rol_permisos_permiso_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."rol_permisos" DROP CONSTRAINT "rol_permisos_rol_id_fkey";

-- DropTable
DROP TABLE "public"."permisos";

-- DropTable
DROP TABLE "public"."rol_permisos";

-- CreateTable
CREATE TABLE "formularios" (
    "id" SERIAL NOT NULL,
    "titulo" VARCHAR(200) NOT NULL,
    "descripcion" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "formularios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rol_formularios" (
    "id" SERIAL NOT NULL,
    "rol_id" INTEGER NOT NULL,
    "formulario_id" INTEGER NOT NULL,
    "tipo_acceso" VARCHAR(20) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rol_formularios_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "rol_formularios_rol_id_idx" ON "rol_formularios"("rol_id");

-- CreateIndex
CREATE INDEX "rol_formularios_formulario_id_idx" ON "rol_formularios"("formulario_id");

-- CreateIndex
CREATE INDEX "rol_formularios_tipo_acceso_idx" ON "rol_formularios"("tipo_acceso");

-- CreateIndex
CREATE UNIQUE INDEX "rol_formularios_rol_id_formulario_id_key" ON "rol_formularios"("rol_id", "formulario_id");

-- AddForeignKey
ALTER TABLE "rol_formularios" ADD CONSTRAINT "rol_formularios_rol_id_fkey" FOREIGN KEY ("rol_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rol_formularios" ADD CONSTRAINT "rol_formularios_formulario_id_fkey" FOREIGN KEY ("formulario_id") REFERENCES "formularios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
