import type { Request, Response } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { sql } from "drizzle-orm";

import { db } from "../config/database.js";
import { fail, ok } from "../utils/api.js";

const progressSchema = z.object({
  percentual: z.coerce.number().min(0).max(100),
  concluida: z.boolean().optional(),
});

const getId = (value: unknown): number => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : 0;
};

/**
 * Emite o certificado quando todas as aulas ativas do curso estão concluídas.
 * Idempotente: a chave única (usuario_id, curso_id) impede duplicidade.
 */
async function issueCertificateIfCompleted(uid: number, cursoId: number) {
  const [rows] = await db.execute(
    sql`
            SELECT
                COUNT(a.id) AS total,
                COALESCE(SUM(CASE WHEN p.concluida THEN 1 ELSE 0 END), 0) AS feitas
            FROM aulas a
            JOIN modulos m ON m.id = a.modulo_id AND m.ativo = TRUE
            LEFT JOIN progresso_aulas p ON p.aula_id = a.id AND p.usuario_id = ${uid}
            WHERE m.curso_id = ${cursoId} AND a.ativo = TRUE
        `,
  );
  const row = (rows as unknown as any[])[0];
  const total = Number(row?.total ?? 0);
  if (!total || Number(row.feitas) < total) return null;

  const [existing] = await db.execute(
    sql`SELECT id, codigo FROM certificados WHERE usuario_id = ${uid} AND curso_id = ${cursoId} LIMIT 1`,
  );
  if ((existing as unknown as any[])[0]) return null;

  const codigo = `EVO-${new Date().getFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`;
  const [result] = await db.execute(
    sql`
            INSERT IGNORE INTO certificados (usuario_id, curso_id, codigo)
            VALUES (${uid}, ${cursoId}, ${codigo})
        `,
  );
  if (!(result as any).affectedRows) return null;

  const [courseRows] = await db.execute(
    sql`SELECT titulo FROM cursos WHERE id = ${cursoId} LIMIT 1`,
  );
  const titulo = (courseRows as unknown as any[])[0]?.titulo ?? "curso";
  await db.execute(
    sql`
            INSERT INTO notificacoes (usuario_id, titulo, mensagem, tipo)
            VALUES (
                ${uid},
                'Certificado disponível',
                ${`Parabéns! Você concluiu ${titulo} e seu certificado já está disponível.`},
                'certificado'
            )
        `,
  );
  return codigo;
}

export async function upsertProgress(req: Request, res: Response) {
  const data = progressSchema.parse(req.body);

  const uid = Number(req.user!.sub);
  const aulaId = getId(req.params.aulaId);

  if (!aulaId) {
    return fail(res, "ID da aula inválido.", 400);
  }

  const [lessonRows] = await db.execute(
    sql`
            SELECT m.curso_id
            FROM aulas a
            JOIN modulos m ON m.id = a.modulo_id
            WHERE a.id = ${aulaId} AND a.ativo = TRUE
            LIMIT 1
        `,
  );
  const lesson = (lessonRows as unknown as any[])[0];

  if (!lesson) {
    return fail(res, "Aula não encontrada.", 404);
  }

  const concluida = data.concluida ?? data.percentual >= 100;
  const percentual = concluida ? 100 : data.percentual;

  // Uma aula concluída nunca volta a "não concluída" ao rever o vídeo.
  await db.execute(
    sql`
            INSERT INTO progresso_aulas (
                usuario_id,
                aula_id,
                concluida,
                percentual,
                data_inicio,
                data_conclusao
            )
            VALUES (
                ${uid},
                ${aulaId},
                ${concluida},
                ${percentual},
                CURRENT_TIMESTAMP,
                ${concluida ? new Date() : null}
            )
            ON DUPLICATE KEY UPDATE
                data_conclusao = IF(concluida, data_conclusao, VALUES(data_conclusao)),
                concluida = concluida OR VALUES(concluida),
                percentual = GREATEST(percentual, VALUES(percentual)),
                data_atualizacao = CURRENT_TIMESTAMP
        `,
  );

  const certificado = concluida
    ? await issueCertificateIfCompleted(uid, Number(lesson.curso_id))
    : null;

  return ok(res, {
    aulaId,
    percentual,
    concluida,
    certificadoEmitido: certificado,
  });
}

export async function complete(req: Request, res: Response) {
  req.body = {
    percentual: 100,
    concluida: true,
  };

  return upsertProgress(req, res);
}

export async function listProgress(req: Request, res: Response) {
  const uid = Number(req.user!.sub);

  const [rows] = await db.execute(
    sql`
            SELECT p.*
            FROM progresso_aulas p
            WHERE p.usuario_id = ${uid}
            ORDER BY p.aula_id
        `,
  );

  return ok(res, rows);
}

export async function courseProgress(req: Request, res: Response) {
  const uid = Number(req.user!.sub);
  const cursoId = getId(req.params.cursoId);

  if (!cursoId) {
    return fail(res, "ID do curso inválido.", 400);
  }

  const [rows] = await db.execute(
    sql`
            SELECT
                COUNT(a.id) AS total_aulas,
                COALESCE(SUM(CASE WHEN p.concluida THEN 1 ELSE 0 END), 0) AS aulas_concluidas,
                ROUND(COALESCE(AVG(COALESCE(p.percentual, 0)), 0), 2) AS percentual
            FROM aulas a
            JOIN modulos m
                ON m.id = a.modulo_id
                AND m.ativo = TRUE
            LEFT JOIN progresso_aulas p
                ON p.aula_id = a.id
                AND p.usuario_id = ${uid}
            WHERE m.curso_id = ${cursoId}
              AND a.ativo = TRUE
        `,
  );

  return ok(res, (rows as unknown as any[])[0]);
}
