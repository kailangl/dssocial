import type { Request, Response } from "express";
import { z } from "zod";
import { sql } from "drizzle-orm";

import { db } from "../config/database.js";
import { fail, ok, sanitizeUser } from "../utils/api.js";
import { emailSchema, urlSchema } from "../utils/validation.js";

export async function me(req: Request, res: Response) {
  const id = Number(req.user!.sub);

  const [rows] = await db.execute(
    sql`
            SELECT
                id,
                nome,
                email,
                role,
                avatar_url,
                ativo,
                data_cadastro
            FROM usuarios
            WHERE id = ${id}
            LIMIT 1
        `,
  );

  const user = (rows as unknown as any[])[0];

  if (!user) {
    return fail(res, "Usuário não encontrado.", 404);
  }

  return ok(res, sanitizeUser(user));
}

export async function updateMe(req: Request, res: Response) {
  const data = z
    .object({
      nome: z.string().min(3).max(255).optional(),
      email: emailSchema.optional(),
      avatarUrl: urlSchema.nullish(),
    })
    .parse(req.body);

  const id = Number(req.user!.sub);

  if (data.email) {
    const [duplicate] = await db.execute(
      sql`
                SELECT id
                FROM usuarios
                WHERE email = ${data.email}
                  AND id <> ${id}
                LIMIT 1
            `,
    );

    if ((duplicate as unknown as any[]).length > 0) {
      return fail(res, "E-mail já está em uso.", 409);
    }
  }

  await db.execute(
    sql`
            UPDATE usuarios
            SET
                nome = COALESCE(${data.nome ?? null}, nome),
                email = COALESCE(${data.email ?? null}, email),
                avatar_url = IF(
                    ${data.avatarUrl !== undefined},
                    ${data.avatarUrl ?? null},
                    avatar_url
                ),
                data_atualizacao = CURRENT_TIMESTAMP
            WHERE id = ${id}
        `,
  );

  return me(req, res);
}
/** Admin: lista usuários (sem senha) com contagem de progresso. */
export async function listUsers(_req: Request, res: Response) {
  const [rows] = await db.execute(
    sql`
            SELECT
                u.id,
                u.nome,
                u.email,
                u.role,
                u.ativo,
                u.data_cadastro,
                (SELECT COUNT(*) FROM progresso_aulas p WHERE p.usuario_id = u.id AND p.concluida) AS aulas_concluidas,
                (SELECT COUNT(*) FROM certificados c WHERE c.usuario_id = u.id AND c.ativo) AS certificados
            FROM usuarios u
            ORDER BY u.data_cadastro DESC, u.id DESC
        `,
  );

  return ok(res, rows);
}

/** Admin: altera papel (aluno/admin) ou ativa/desativa um usuário. */
export async function adminUpdateUser(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return fail(res, "ID inválido.", 400);
  }

  const data = z
    .object({
      role: z.enum(["aluno", "admin"]).optional(),
      ativo: z.boolean().optional(),
    })
    .parse(req.body);

  if (id === Number(req.user!.sub) && (data.role === "aluno" || data.ativo === false)) {
    return fail(res, "Você não pode remover o próprio acesso de administrador.", 400);
  }

  await db.execute(
    sql`
            UPDATE usuarios
            SET
                role = COALESCE(${data.role ?? null}, role),
                ativo = COALESCE(${data.ativo ?? null}, ativo),
                data_atualizacao = CURRENT_TIMESTAMP
            WHERE id = ${id}
        `,
  );

  const [rows] = await db.execute(
    sql`SELECT id, nome, email, role, ativo, data_cadastro FROM usuarios WHERE id = ${id} LIMIT 1`,
  );
  const updated = (rows as unknown as any[])[0];

  if (!updated) {
    return fail(res, "Usuário não encontrado.", 404);
  }

  return ok(res, updated);
}
