export function ok(res, data, status = 200) {
    return res.status(status).json({ success: true, data });
}
export function fail(res, message, status = 400) {
    return res.status(status).json({ success: false, message });
}
export function sanitizeUser(row) {
    return {
        id: Number(row.id),
        name: row.nome,
        email: row.email,
        role: row.role,
        avatarUrl: row.avatar_url ?? null,
        ...(row.data_cadastro ? { joinedAt: new Date(row.data_cadastro).toISOString() } : {}),
    };
}
