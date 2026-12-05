# Backend — API do Evolua

API REST em Node.js + TypeScript + Express 5, com MariaDB (mysql2; consultas SQL parametrizadas
via Drizzle ORM), validação com zod, senhas com bcrypt e autenticação por JWT.

> Este arquivo é um resumo para quem trabalha na API. O passo a passo completo de instalação no
> Windows (MariaDB, importação do `ProjetoSocial.sql`, criação do usuário do banco e solução de
> problemas) está no [README principal](../README.md).

## Gerenciador de pacotes

O projeto usa **npm**. A API **não tem `package.json` próprio**: as dependências e os scripts
ficam no `package.json` da raiz. Por isso, **todos os comandos são executados na raiz do projeto**
(a pasta acima de `backend/`), nunca dentro de `backend/`.

Requisitos: Node.js **22.12 ou superior** (exigência do frontend, instalado junto) e npm.

```powershell
npm install
```

## Configuração do ambiente

```powershell
Copy-Item backend\.env.example backend\.env
notepad backend\.env
```

| Variável                                   | Obrigatória    | Descrição                                                         |
| ------------------------------------------ | -------------- | ----------------------------------------------------------------- |
| `NODE_ENV`                                 | não            | `development` (padrão), `test` ou `production`.                   |
| `PORT`                                     | não            | Porta da API. Padrão: `3333`.                                     |
| `DB_HOST`                                  | sim            | Endereço do MariaDB (ex.: `127.0.0.1`).                           |
| `DB_PORT`                                  | não            | Porta do MariaDB. Padrão do código: `3306`. Use a porta real.     |
| `DB_USER` / `DB_PASSWORD`                  | sim            | Usuário da aplicação (ex.: `evolua_local`) e sua senha.           |
| `DB_NAME`                                  | sim            | `ProjetoSocial` (nome criado pelo `ProjetoSocial.sql`).           |
| `JWT_SECRET`                               | sim            | Mínimo de 32 caracteres aleatórios.                               |
| `JWT_EXPIRES_IN`                           | não            | Validade do token. Padrão: `7d`.                                  |
| `CORS_ORIGIN`                              | não            | Origens do frontend, separadas por vírgula.                       |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | só para o seed | Conta de administrador de demonstração (senha com 6+ caracteres). |
| `SEED_ALUNO_EMAIL` / `SEED_ALUNO_PASSWORD` | só para o seed | Conta de aluno de demonstração (senha com 6+ caracteres).         |

Gerar um `JWT_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

A configuração é lida de `backend/.env` (com `.env` da raiz como alternativa) e validada na
inicialização: se faltar algo, a API, o migrate e o seed param e mostram apenas o **nome** da
variável com problema. O `backend/.env` nunca deve ser versionado.

## Banco de dados, migrations e seed

1. Importe o `ProjetoSocial.sql` (cria o banco e as 12 tabelas) e crie o usuário da aplicação —
   comandos em [Configuração do banco de dados](../README.md#configuração-do-banco-de-dados).
2. Na raiz do projeto:

   ```powershell
   npm run db:migrate   # garante tabelas e colunas; amplia colunas de URL antigas para 1000
   npm run db:seed      # cursos, módulos, aulas, eventos, FAQ, atividades e contas de demonstração
   ```

Os dois comandos são idempotentes e não destrutivos: podem ser executados de novo sem duplicar
nem apagar dados. O `db:seed` exige as quatro variáveis `SEED_*`; se a conta já existir, ela não é
recriada nem tem a senha alterada.

Arquivos em `src/database/`:

- `migrate.ts` — cria as tabelas que faltarem, atualiza bancos da primeira versão e só **amplia**
  colunas (nunca reduz nem apaga).
- `seed.ts` — dados de demonstração.
- `schema.ts` — descrição das tabelas para Drizzle (documentação/tipagem; não gera tabelas).

A estrutura de referência é o `ProjetoSocial.sql`, na raiz.

## Iniciar a API

```powershell
npm run backend:dev      # desenvolvimento (tsx), na raiz do projeto
```

Mensagem esperada: `Projeto Social API em http://localhost:3333`. Para encerrar: **Ctrl + C**.

Produção:

```powershell
npm run backend:build    # compila para backend\dist
npm run backend:start    # executa backend\dist\server.js (usa o mesmo backend\.env)
```

## Verificar a API

```powershell
Invoke-RestMethod http://localhost:3333/health
```

Resposta esperada: `success: True` e `status=ok`. Para confirmar a conexão com o banco, faça login
(consulta a tabela `usuarios`):

```powershell
$body = @{ email = "admin@evolua.local"; senha = "<SEED_ADMIN_PASSWORD>" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3333/api/auth/login -ContentType "application/json" -Body $body
```

Verificação de tipos (frontend e API): `npm run typecheck`.

## Portas

| Serviço        | Endereço / porta             | Configuração                   |
| -------------- | ---------------------------- | ------------------------------ |
| API            | http://localhost:3333/api    | `PORT` em `backend/.env`       |
| Health check   | http://localhost:3333/health | —                              |
| MariaDB        | 3306 (padrão) ou 3307        | `DB_PORT` em `backend/.env`    |
| Frontend (dev) | http://localhost:3000        | precisa estar em `CORS_ORIGIN` |

## Autenticação

`POST /api/auth/register` e `POST /api/auth/login` retornam um JWT. O frontend envia:

```text
Authorization: Bearer <token>
```

A cada requisição o usuário é recarregado do banco (usuário desativado perde o acesso na hora).
Senhas são armazenadas somente como hash bcrypt.

## Validação e erros

- Entradas validadas com zod; os limites de texto seguem as colunas do banco (ex.: títulos de
  curso/módulo/aula e categoria de curso até 150 caracteres, nome até 255, URLs até 1000).
- Dados inválidos → **400** com `message` em português; para textos acima do limite a mensagem
  informa o campo e o máximo (ex.: `Dados inválidos: o campo "título" deve ter no máximo 150
caracteres.`).
- Erros internos → **500** com mensagem genérica; o log registra apenas método, rota e código.

## Permissões

- **aluno**: leitura de cursos/aulas, progresso, certificados, atividades e entregas, eventos,
  notificações e edição do próprio perfil.
- **admin**: tudo do aluno + gerenciamento de usuários, cursos, módulos, aulas, vídeos,
  atividades, eventos e FAQ.
- Vídeos, imagens e PDFs são referenciados por URL (`https://`) ou caminho (`/videos/...`), nunca
  armazenados no banco.
