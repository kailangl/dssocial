import { ZodError } from "zod";
const fieldLabels = {
    titulo: "título",
    nome: "nome",
    categoria: "categoria",
    descricao: "descrição",
    pergunta: "pergunta",
    resposta: "resposta",
    assunto: "assunto",
    mensagem: "mensagem",
    local: "local",
    horario: "horário",
    tipo: "tipo",
    email: "e-mail",
    imagemUrl: "URL da imagem",
    avatarUrl: "URL da foto",
    videoUrl: "URL do vídeo",
    thumbnailUrl: "URL da miniatura",
};
/**
 * O frontend exibe apenas `message`. Para textos acima do limite da coluna,
 * informa o campo e o tamanho máximo; nos demais casos mantém a mensagem genérica.
 */
function validationMessage(err) {
    const issue = err.issues[0];
    if (issue?.code === "too_big" && issue.type === "string") {
        const key = String(issue.path[issue.path.length - 1] ?? "");
        const label = fieldLabels[key] ?? key;
        return label
            ? `Dados inválidos: o campo "${label}" deve ter no máximo ${issue.maximum} caracteres.`
            : `Dados inválidos: o texto deve ter no máximo ${issue.maximum} caracteres.`;
    }
    return "Dados inválidos.";
}
export const errorHandler = (err, req, res, _next) => {
    if (err instanceof ZodError) {
        return res
            .status(400)
            .json({ success: false, message: validationMessage(err), errors: err.flatten() });
    }
    // JSON malformado ou corpo grande demais (body-parser).
    if (err?.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "JSON inválido." });
    }
    if (err?.type === "entity.too.large") {
        return res.status(413).json({ success: false, message: "Requisição muito grande." });
    }
    // O Drizzle embrulha o erro do mysql2: o código real fica em err.cause.
    const dbError = err?.cause && typeof err.cause === "object" ? err.cause : err;
    const code = dbError?.code ?? err?.code;
    if (code === "ER_DUP_ENTRY") {
        return res.status(409).json({ success: false, message: "Registro duplicado." });
    }
    if (code === "ER_NO_REFERENCED_ROW_2" || code === "ER_NO_REFERENCED_ROW") {
        return res
            .status(400)
            .json({ success: false, message: "Registro relacionado não encontrado." });
    }
    // Nunca registra a mensagem do Drizzle (contém o SQL e os parâmetros, como
    // e-mails e hashes de senha). Registra apenas rota, código e a mensagem do driver.
    const detail = dbError !== err ? (dbError?.sqlMessage ?? dbError?.message ?? "") : (err?.message ?? "");
    console.error(`[erro] ${req.method} ${req.path} — ${code ?? err?.name ?? "Error"}: ${detail}`);
    return res.status(500).json({ success: false, message: "Erro interno do servidor." });
};
