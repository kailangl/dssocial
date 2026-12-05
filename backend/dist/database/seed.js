/**
 * Dados iniciais para demonstração. Idempotente e NÃO destrutivo:
 * só insere o que ainda não existe (curso por slug, usuário por e-mail,
 * evento/FAQ/atividade por título). Nunca apaga nem sobrescreve registros.
 *
 * Uso: preencha SEED_ADMIN_* e SEED_ALUNO_* em backend/.env e rode `npm run db:seed`.
 */
import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";
import { pool } from "../config/database.js";
const conteudo = (titulo, descricao) => `${descricao}\n\nNesta aula sobre "${titulo}" você acompanha uma explicação passo a passo, com exemplos práticos que podem ser repetidos em casa ou no laboratório da escola. Ao final, revise os pontos principais e, se houver, responda à atividade do curso.`;
const courses = [
    {
        slug: "informatica-basica",
        titulo: "Informática Básica",
        descricao: "Primeiros passos com o computador e o sistema operacional.",
        categoria: "Informática Básica",
        modulos: [
            {
                titulo: "Introdução à Informática",
                aulas: [
                    {
                        titulo: "O que é um computador",
                        descricao: "Conceitos iniciais e tipos de computador.",
                        duracao: 8,
                        videoUrl: "https://www.youtube.com/embed/o00f-GlCgqA",
                    },
                    {
                        titulo: "Ligando e desligando com segurança",
                        descricao: "Boas práticas no uso do equipamento.",
                        duracao: 6,
                        videoUrl: "/videos/aula1.mp4",
                    },
                ],
            },
            {
                titulo: "Sistema operacional",
                aulas: [
                    {
                        titulo: "Área de trabalho e janelas",
                        descricao: "Navegando pelo sistema.",
                        duracao: 10,
                    },
                    {
                        titulo: "Arquivos e pastas",
                        descricao: "Como organizar seus documentos.",
                        duracao: 12,
                    },
                ],
            },
        ],
    },
    {
        slug: "internet-e-navegacao",
        titulo: "Internet e Navegação",
        descricao: "Buscas, e-mail, serviços públicos digitais e redes.",
        categoria: "Internet",
        modulos: [
            {
                titulo: "Navegando na web",
                aulas: [
                    { titulo: "Navegadores e sites", descricao: "Como abrir e pesquisar sites.", duracao: 9 },
                    {
                        titulo: "Pesquisas eficientes",
                        descricao: "Buscando informação confiável.",
                        duracao: 8,
                    },
                ],
            },
            {
                titulo: "Serviços digitais",
                aulas: [
                    {
                        titulo: "Criando e usando e-mail",
                        descricao: "Enviar, receber e anexar arquivos.",
                        duracao: 11,
                    },
                ],
            },
        ],
    },
    {
        slug: "hardware",
        titulo: "Hardware",
        descricao: "Componentes físicos, montagem e manutenção preventiva.",
        categoria: "Hardware",
        modulos: [
            {
                titulo: "Introdução ao hardware",
                aulas: [
                    {
                        titulo: "Peças de um computador",
                        descricao: "Gabinete, placa-mãe e periféricos.",
                        duracao: 10,
                    },
                    {
                        titulo: "Processador e memória",
                        descricao: "Como o computador processa dados.",
                        duracao: 12,
                    },
                ],
            },
            {
                titulo: "Montagem e manutenção",
                aulas: [
                    {
                        titulo: "Montando passo a passo",
                        descricao: "Encaixes, cabos e cuidados.",
                        duracao: 15,
                    },
                    { titulo: "Limpeza preventiva", descricao: "Rotina de manutenção segura.", duracao: 9 },
                ],
            },
        ],
    },
    {
        slug: "excel",
        titulo: "Excel",
        descricao: "Planilhas, fórmulas essenciais e organização de dados.",
        categoria: "Excel",
        modulos: [
            {
                titulo: "Primeiros passos",
                aulas: [
                    {
                        titulo: "Células, linhas e colunas",
                        descricao: "Estrutura de uma planilha.",
                        duracao: 8,
                    },
                    { titulo: "Formatando dados", descricao: "Deixando a planilha legível.", duracao: 9 },
                ],
            },
            {
                titulo: "Fórmulas",
                aulas: [
                    { titulo: "Soma, média e contagem", descricao: "As fórmulas do dia a dia.", duracao: 12 },
                    { titulo: "Gráficos simples", descricao: "Visualizando resultados.", duracao: 10 },
                ],
            },
        ],
    },
    {
        slug: "seguranca-digital",
        titulo: "Segurança Digital",
        descricao: "Senhas fortes, golpes online e proteção de dados.",
        categoria: "Segurança Digital",
        modulos: [
            {
                titulo: "Protegendo suas contas",
                aulas: [
                    { titulo: "Senhas fortes", descricao: "Como criar e guardar senhas.", duracao: 8 },
                    {
                        titulo: "Verificação em duas etapas",
                        descricao: "Uma camada extra de proteção.",
                        duracao: 7,
                    },
                ],
            },
            {
                titulo: "Golpes online",
                aulas: [
                    { titulo: "Reconhecendo golpes", descricao: "Mensagens e links suspeitos.", duracao: 9 },
                ],
            },
        ],
    },
];
const daysFromNow = (days, hour) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const [h, m] = hour.split(":").map(Number);
    d.setHours(h ?? 0, m ?? 0, 0, 0);
    return d;
};
const events = [
    {
        titulo: "Oficina de Informática Básica",
        descricao: "Encontro prático sobre uso do computador, arquivos e pastas.",
        dias: 5,
        horario: "14:00",
        local: "Laboratório 2",
    },
    {
        titulo: "Introdução ao Excel",
        descricao: "Planilhas do zero: células, fórmulas simples e gráficos.",
        dias: 10,
        horario: "15:30",
        local: "Laboratório 1",
    },
    {
        titulo: "Suporte e orientação para idosos",
        descricao: "Atendimento individual com monitores do curso.",
        dias: 14,
        horario: "09:00",
        local: "Auditório",
    },
    {
        titulo: "Oficina de Segurança Digital",
        descricao: "Golpes comuns, senhas fortes e proteção de dados pessoais.",
        dias: 21,
        horario: "16:00",
        local: "Online",
    },
    {
        titulo: "Mutirão de manutenção de computadores",
        descricao: "Limpeza e diagnóstico de equipamentos da comunidade.",
        dias: -12,
        horario: "13:30",
        local: "Laboratório 2",
    },
    {
        titulo: "Internet segura para famílias",
        descricao: "Conversa aberta sobre navegação consciente.",
        dias: -26,
        horario: "18:00",
        local: "Online",
    },
];
const faq = [
    {
        categoria: "Conta",
        pergunta: "Como faço para alterar meus dados?",
        resposta: "Abra o menu do usuário no canto superior direito, clique em “Meu perfil”, depois em “Editar perfil”, atualize seu nome ou e-mail e salve.",
    },
    {
        categoria: "Conta",
        pergunta: "Como altero minha senha?",
        resposta: "Em “Meu perfil”, seção Segurança, informe a senha atual, a nova senha e a confirmação. Depois clique em “Atualizar senha”.",
    },
    {
        categoria: "Cursos",
        pergunta: "Como faço para continuar um curso?",
        resposta: "Em Meus Cursos, abra o curso e use o botão “Continuar aula”. Você volta para a próxima aula ainda não concluída.",
    },
    {
        categoria: "Cursos",
        pergunta: "Como vejo meu progresso?",
        resposta: "A página Início mostra o progresso geral, e cada curso exibe as aulas concluídas. Ao terminar uma aula, clique em “Marcar como concluída”.",
    },
    {
        categoria: "Atividades",
        pergunta: "Como faço uma atividade?",
        resposta: "Abra a página Atividades, escolha uma atividade pendente, clique em “Responder”, escreva sua resposta e envie.",
    },
    {
        categoria: "Certificados",
        pergunta: "Quando recebo meu certificado?",
        resposta: "O certificado é emitido automaticamente quando você conclui 100% das aulas do curso. Ele aparece em Certificados com um código de validação.",
    },
    {
        categoria: "Eventos",
        pergunta: "Como participo de um evento?",
        resposta: "Na página Eventos, veja a data, o horário e o local dos próximos encontros e compareça no dia. Dúvidas podem ser enviadas pelo formulário de contato.",
    },
    {
        categoria: "Plataforma",
        pergunta: "Como altero o tema da plataforma?",
        resposta: "Use o botão de tema na barra superior, na sidebar ou em Configurações › Aparência.",
    },
];
const activities = [
    {
        curso: "informatica-basica",
        titulo: "Organize suas pastas",
        descricao: "Descreva como você organizaria em pastas os documentos da escola, fotos e trabalhos.",
        tipo: "Atividade",
        prazo: 7,
    },
    {
        curso: "hardware",
        titulo: "Identifique as peças",
        descricao: "Liste as principais peças de um computador e explique a função de cada uma.",
        tipo: "Questionário",
        prazo: 10,
    },
    {
        curso: "excel",
        titulo: "Planilha de gastos",
        descricao: "Explique como montaria uma planilha de gastos mensais usando SOMA e MÉDIA.",
        tipo: "Exercício",
        prazo: 14,
    },
    {
        curso: "seguranca-digital",
        titulo: "Golpe ou não?",
        descricao: "Descreva três sinais de que uma mensagem recebida pode ser um golpe.",
        tipo: "Quiz",
        prazo: 21,
    },
];
function requireEnv(name) {
    const value = process.env[name];
    if (!value)
        throw new Error(`Defina ${name} em backend/.env antes de rodar o seed.`);
    return value;
}
async function ensureUser(conn, nome, email, senha, role) {
    const [rows] = await conn.query(`SELECT id FROM usuarios WHERE email = ? LIMIT 1`, [email]);
    const found = rows[0];
    if (found)
        return { id: Number(found.id), created: false };
    if (senha.length < 6)
        throw new Error(`A senha de ${email} precisa ter pelo menos 6 caracteres.`);
    const [r] = await conn.query(`INSERT INTO usuarios (nome, email, senha, role, ativo) VALUES (?, ?, ?, ?, TRUE)`, [nome, email, await bcrypt.hash(senha, 12), role]);
    return { id: Number(r.insertId), created: true };
}
async function main() {
    const adminEmail = requireEnv("SEED_ADMIN_EMAIL").toLowerCase();
    const adminPassword = requireEnv("SEED_ADMIN_PASSWORD");
    const alunoEmail = requireEnv("SEED_ALUNO_EMAIL").toLowerCase();
    const alunoPassword = requireEnv("SEED_ALUNO_PASSWORD");
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const admin = await ensureUser(conn, "Administrador Evolua", adminEmail, adminPassword, "admin");
        const aluno = await ensureUser(conn, "Aluno Demonstração", alunoEmail, alunoPassword, "aluno");
        const lessonIdsByCourse = new Map();
        const courseIds = new Map();
        let createdCourses = 0;
        for (const course of courses) {
            const [existing] = await conn.query(`SELECT id FROM cursos WHERE slug = ? LIMIT 1`, [
                course.slug,
            ]);
            let courseId = Number(existing[0]?.id ?? 0);
            if (courseId) {
                courseIds.set(course.slug, courseId);
                continue;
            }
            const [r] = await conn.query(`INSERT INTO cursos (titulo, slug, descricao, categoria) VALUES (?, ?, ?, ?)`, [course.titulo, course.slug, course.descricao, course.categoria]);
            courseId = Number(r.insertId);
            courseIds.set(course.slug, courseId);
            createdCourses++;
            const lessonIds = [];
            for (const [mi, mod] of course.modulos.entries()) {
                const [mr] = await conn.query(`INSERT INTO modulos (curso_id, titulo, ordem) VALUES (?, ?, ?)`, [courseId, mod.titulo, mi + 1]);
                const moduleId = Number(mr.insertId);
                for (const [ai, aula] of mod.aulas.entries()) {
                    const [ar] = await conn.query(`INSERT INTO aulas (modulo_id, titulo, descricao, conteudo, video_url, duracao, ordem) VALUES (?, ?, ?, ?, ?, ?, ?)`, [
                        moduleId,
                        aula.titulo,
                        aula.descricao,
                        conteudo(aula.titulo, aula.descricao),
                        aula.videoUrl ?? null,
                        aula.duracao,
                        ai + 1,
                    ]);
                    lessonIds.push(Number(ar.insertId));
                }
            }
            lessonIdsByCourse.set(course.slug, lessonIds);
        }
        for (const ev of events) {
            const [e] = await conn.query(`SELECT id FROM eventos WHERE titulo = ? LIMIT 1`, [ev.titulo]);
            if (e[0])
                continue;
            await conn.query(`INSERT INTO eventos (titulo, descricao, data_evento, horario, local) VALUES (?, ?, ?, ?, ?)`, [ev.titulo, ev.descricao, daysFromNow(ev.dias, ev.horario), ev.horario, ev.local]);
        }
        for (const [i, item] of faq.entries()) {
            const [f] = await conn.query(`SELECT id FROM faq WHERE pergunta = ? LIMIT 1`, [
                item.pergunta,
            ]);
            if (f[0])
                continue;
            await conn.query(`INSERT INTO faq (pergunta, resposta, categoria, ordem) VALUES (?, ?, ?, ?)`, [item.pergunta, item.resposta, item.categoria, i + 1]);
        }
        for (const act of activities) {
            const courseId = courseIds.get(act.curso);
            if (!courseId)
                continue;
            const [a] = await conn.query(`SELECT id FROM atividades WHERE titulo = ? AND curso_id = ? LIMIT 1`, [act.titulo, courseId]);
            if (a[0])
                continue;
            await conn.query(`INSERT INTO atividades (curso_id, titulo, descricao, tipo, prazo) VALUES (?, ?, ?, ?, ?)`, [courseId, act.titulo, act.descricao, act.tipo, daysFromNow(act.prazo, "23:59")]);
        }
        // Progresso de demonstração apenas para um aluno recém-criado e cursos recém-criados.
        if (aluno.created) {
            const done = (slug, count) => (lessonIdsByCourse.get(slug) ?? []).slice(0, count);
            const completed = [
                ...done("informatica-basica", 4),
                ...done("hardware", 2),
                ...done("excel", 1),
            ];
            for (const aulaId of completed) {
                await conn.query(`INSERT IGNORE INTO progresso_aulas (usuario_id, aula_id, concluida, percentual, data_inicio, data_conclusao)
           VALUES (?, ?, TRUE, 100, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`, [aluno.id, aulaId]);
            }
            const infoId = courseIds.get("informatica-basica");
            if (infoId && done("informatica-basica", 4).length === 4) {
                await conn.query(`INSERT IGNORE INTO certificados (usuario_id, curso_id, codigo) VALUES (?, ?, ?)`, [
                    aluno.id,
                    infoId,
                    `EVO-${new Date().getFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`,
                ]);
            }
            await conn.query(`INSERT INTO notificacoes (usuario_id, titulo, mensagem, tipo) VALUES
         (?, 'Bem-vindo ao Evolua', 'Explore seus cursos e acompanhe seu progresso pela página Início.', 'sistema'),
         (?, 'Novo evento disponível', 'A Oficina de Informática Básica acontece em breve. Veja os detalhes em Eventos.', 'evento'),
         (?, 'Certificado disponível', 'Parabéns! Você concluiu Informática Básica e seu certificado já está disponível.', 'certificado')`, [aluno.id, aluno.id, aluno.id]);
        }
        await conn.commit();
        console.log(`Seed concluído: ${createdCourses} curso(s) novo(s); admin ${admin.created ? "criado" : "já existia"}; aluno ${aluno.created ? "criado" : "já existia"}.`);
    }
    catch (err) {
        await conn.rollback();
        throw err;
    }
    finally {
        conn.release();
        await pool.end();
    }
}
main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
