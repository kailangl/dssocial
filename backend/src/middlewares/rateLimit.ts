import type { NextFunction, Request, Response } from "express";
import { fail } from "../utils/api.js";

/**
 * Limitador simples em memória (por IP + rota). Suficiente para uma única
 * instância da API; em produção com várias instâncias, trocar por Redis.
 */
export function rateLimit({ windowMs, max }: { windowMs: number; max: number }) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      if (hits.size > 10_000) {
        for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      }
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return fail(res, "Muitas tentativas. Aguarde alguns minutos e tente novamente.", 429);
    }
    return next();
  };
}
