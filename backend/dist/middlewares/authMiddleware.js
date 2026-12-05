import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { fail } from "../utils/api.js";
import { findUserById } from "../repositories/authRepository.js";
/**
 * Valida o JWT e confirma no banco que o usuário ainda existe e está ativo.
 * O papel (role) vem do banco, não do token: rebaixar ou desativar um usuário
 * tem efeito imediato, sem esperar o token expirar.
 */
export async function authMiddleware(req, res, next) {
    const header = req.header("Authorization");
    if (!header?.startsWith("Bearer "))
        return fail(res, "Token de autenticação ausente.", 401);
    let payload;
    try {
        payload = jwt.verify(header.slice(7), env.JWT_SECRET, { algorithms: ["HS256"] });
    }
    catch {
        return fail(res, "Token inválido ou expirado.", 401);
    }
    const user = await findUserById(Number(payload.sub));
    if (!user || !user.ativo)
        return fail(res, "Sessão inválida. Entre novamente.", 401);
    req.user = { sub: String(user.id), role: user.role };
    next();
}
export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role))
            return fail(res, "Você não possui permissão para esta operação.", 403);
        next();
    };
}
