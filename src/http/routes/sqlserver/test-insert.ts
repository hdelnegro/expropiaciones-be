import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';
import { getSqlServerPool, sql } from '@/lib/mssql';

export async function sqlServerTestInsertRoute(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .post(
      '/sqlserver/test-insert',
      {
        schema: {
          tags: ['SQL Server'],
          summary: 'Inserta registros de prueba en SQL Server',
          description:
            'Crea la tabla dbo.TestRecords si no existe e inserta registros de ejemplo.',
          response: {
            200: z.object({
              ok: z.literal(true),
              inserted: z.number().int(),
              recent: z
                .array(
                  z.object({
                    id: z.number().int(),
                    name: z.string(),
                    created_at: z.string(),
                  })
                )
                .default([]),
            }),
            500: z.object({
              ok: z.literal(false),
              error: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        try {
          const pool = await getSqlServerPool();

          // Crear tabla si no existe
          await pool.request().query(`
            IF NOT EXISTS (
              SELECT 1
              FROM sys.tables t
              JOIN sys.schemas s ON t.schema_id = s.schema_id
              WHERE t.name = 'TestRecords' AND s.name = 'dbo'
            )
            BEGIN
              CREATE TABLE dbo.TestRecords (
                id INT IDENTITY(1,1) PRIMARY KEY,
                name NVARCHAR(100) NOT NULL,
                created_at DATETIME2 NOT NULL CONSTRAINT DF_TestRecords_created_at DEFAULT SYSUTCDATETIME()
              );
            END
          `);

          const names = ['Alice', 'Bob', 'Charlie'];
          let inserted = 0;

          for (const name of names) {
            const result = await pool
              .request()
              .input('name', sql.NVarChar(100), name)
              .query('INSERT INTO dbo.TestRecords (name) VALUES (@name);');
            inserted += result.rowsAffected?.[0] ?? 0;
          }

          const rows = await pool
            .request()
            .query(
              'SELECT TOP (10) id, name, created_at FROM dbo.TestRecords ORDER BY id DESC;'
            );

          // Convertir las fechas a strings para el esquema
          const recent = rows.recordset.map((row: any) => ({
            id: row.id,
            name: row.name,
            created_at: row.created_at.toISOString(),
          }));

          return reply.send({ ok: true, inserted, recent });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Unknown error';
          return reply.status(500).send({ ok: false, error: message });
        }
      }
    );
}


