import { config } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";
// Procura backend/.env (padrão documentado) e, como alternativa, .env na raiz.
for (const path of [resolve(process.cwd(), "backend/.env"), resolve(process.cwd(), ".env")]) {
    if (existsSync(path))
        config({ path, quiet: true });
}
const schema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3333),
    DB_HOST: z.string().min(1),
    DB_PORT: z.coerce.number().int().positive().default(3306),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string(),
    DB_NAME: z.string().min(1),
    JWT_SECRET: z.string().min(32, "JWT_SECRET precisa ter pelo menos 32 caracteres"),
    JWT_EXPIRES_IN: z.string().default("7d"),
    CORS_ORIGIN: z.string().default("http://localhost:3000,http://localhost:5173"),
});
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
    // Mostra apenas quais variáveis estão faltando/inválidas, nunca os valores.
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n  ");
    console.error(`Configuração inválida. Verifique backend/.env (veja backend/.env.example):\n  ${issues}`);
    process.exit(1);
}
export const env = parsed.data;
