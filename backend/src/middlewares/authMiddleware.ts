import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { JwtPayload, Role } from "../types/auth.js";
import { fail } from "../utils/api.js";
import { findUserById } from "../repositories/authRepository.js";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

/**
 * Valida o JWT e confirma no banco que o usuário ainda existe e está ativo.
 * O papel (role) vem do banco, não do token: rebaixar ou desativar um usuário
 * tem efeito imediato, sem esperar o token expirar.
 */
export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.header("Authorization");
  if (!header?.startsWith("Bearer ")) return fail(res, "Token de autenticação ausente.", 401);

  let payload: JwtPayload;
  try {
    payload = jwt.verify(header.slice(7), env.JWT_SECRET, { algorithms: ["HS256"] }) as JwtPayload;
  } catch {
    return fail(res, "Token inválido ou expirado.", 401);
  }

  const user = await findUserById(Number(payload.sub));
  if (!user || !user.ativo) return fail(res, "Sessão inválida. Entre novamente.", 401);

  req.user = { sub: String(user.id), role: user.role as Role };
  next();
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role))
      return fail(res, "Você não possui permissão para esta operação.", 403);
    next();
  };
}
