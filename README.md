# Evolua — Plataforma Educacional do Projeto Social

## Sumário

1. [Visão geral](#visão-geral)
2. [Tecnologias](#tecnologias)
3. [Estrutura do projeto](#estrutura-do-projeto)
4. [Pré-requisitos](#pré-requisitos)
5. [Instalação no Windows](#instalação-no-windows)
6. [Configuração do banco de dados](#configuração-do-banco-de-dados)
7. [Configuração dos arquivos .env](#configuração-dos-arquivos-env)
8. [Migrations e seed](#migrations-e-seed)
9. [Execução do backend e do frontend](#execução-do-backend-e-do-frontend)
10. [Contas de demonstração](#contas-de-demonstração)
11. [Como editar os conteúdos do Evolua](#como-editar-os-conteúdos-do-evolua)
12. [Roteiro de apresentação](#roteiro-de-apresentação)
13. [Solução de problemas comuns](#solução-de-problemas-comuns)
14. [Funcionalidades implementadas](#funcionalidades-implementadas)
15. [Verificações realizadas](#verificações-realizadas)
16. [Sobre o ProjetoSocial.sql](#sobre-o-projetosocialsql)
17. [Segurança](#segurança)
18. [Limitações conhecidas e pendências](#limitações-conhecidas-e-pendências)

---

## Visão geral

O **Evolua** é a área do aluno do projeto social: cursos de informática divididos em módulos e
aulas, acompanhamento de progresso, atividades com envio de respostas, certificados com código de
validação, eventos, notificações, perguntas frequentes (FAQ) e formulário de contato.

Há dois perfis de usuário:

- **Aluno** — estuda, marca aulas como concluídas, envia atividades e recebe certificados.
- **Administrador** — tudo o que o aluno faz, mais a página **Administração** (`/admin`) para
  gerenciar usuários, cursos, módulos, aulas, atividades, eventos e FAQ.

O repositório contém o **frontend** (na raiz) e a **API** (na pasta `backend/`). Os dois são
instalados juntos com um único `npm install` e executados em dois terminais separados.

## Tecnologias

| Camada    | Tecnologias                                                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend  | React 19, TanStack Start / Router (rotas por arquivo), TanStack Query, Vite 8, Nitro, Tailwind CSS 4, shadcn/ui (Radix), lucide-react |
| API       | Node.js, Express 5, TypeScript, mysql2 (consultas SQL parametrizadas via Drizzle ORM), zod, bcrypt, JSON Web Token, helmet, cors      |
| Banco     | MariaDB (verificado com MariaDB 12.3.3), charset `utf8mb4`, engine InnoDB                                                             |
| Qualidade | TypeScript estrito, ESLint, Prettier                                                                                                  |

## Estrutura do projeto

```text
Evolua-Frontend/
├── ProjetoSocial.sql          # cria o banco ProjetoSocial e as 12 tabelas (IF NOT EXISTS — não apaga nada)
├── .env.example               # modelo do .env do frontend (VITE_API_URL)
├── package.json               # scripts do frontend, da API e do banco
├── public/                    # arquivos estáticos (ex.: public/videos/aula1.mp4)
├── docs/
│   └── backup/                # cópia de segurança do ProjetoSocial.sql anterior à revisão
├── src/                       # FRONTEND
│   ├── routes/                # rotas (arquivo = URL). routeTree.gen.ts é gerado automaticamente
│   ├── pages/                 # telas (Dashboard, Courses, Lesson, Activities, Certificates, Admin…)
│   ├── components/            # layout (Sidebar, Topbar, UserMenu), ui-kit, QueryState
│   ├── services/              # chamadas à API (api.ts + um serviço por recurso)
│   ├── lib/                   # autenticação, perfil, notificações, tema, queries, formatação
│   └── types/                 # tipos compartilhados do frontend
└── backend/                   # API
    ├── .env.example           # modelo do .env da API
    └── src/
        ├── server.ts          # Express, helmet, CORS, rota /health
        ├── routes.ts          # todas as rotas /api
        ├── controllers/       # regras de cada recurso
        ├── middlewares/       # autenticação, papéis, limite de tentativas, erros
        ├── repositories/      # acesso a usuários
        ├── database/          # schema.ts, migrate.ts, seed.ts
        ├── config/            # leitura/validação do .env e conexão com o banco
        └── utils/             # respostas, validações, slug
```

## Pré-requisitos

| Ferramenta  | Versão                                     | Observação                                                                                                                                                       |
| ----------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Node.js** | **22.12.0 ou superior** (22 LTS ou 24 LTS) | Obrigatório. O `@tanstack/react-start` exige `node >= 22.12.0`; **Node 20 não funciona**. Verificado com Node 24.19.0.                                           |
| **npm**     | o que acompanha o Node (10 ou superior)    | Verificado com npm 11.17.0.                                                                                                                                      |
| **MariaDB** | 10.6 ou superior recomendado               | Verificado apenas com **MariaDB 12.3.3**. O SQL usa `CHECK`, `utf8mb4` e `DATETIME DEFAULT CURRENT_TIMESTAMP`. MySQL 8 deve ser compatível, mas não foi testado. |
| Git         | qualquer versão recente                    | Opcional — apenas para clonar o repositório.                                                                                                                     |

Não é necessário instalar Visual Studio Build Tools: o pacote `bcrypt` já traz binários prontos
para Windows x64.

Para conferir as versões instaladas (PowerShell):

```powershell
node -v
npm -v
```

## Instalação no Windows

Todos os comandos abaixo são para o **PowerShell** (Menu Iniciar → "Windows PowerShell").

### 1. Obter o projeto

Clonando com Git:

```powershell
cd $HOME\Documents
git clone https://github.com/1Dioo/Evolua-Frontend.git
cd Evolua-Frontend
```

Ou copie a pasta do projeto (pendrive/ZIP) e entre nela. Exemplo:

```powershell
cd C:\Users\SEU_USUARIO\Documents\Evolua-Frontend
```

> **Importante:** todos os comandos `npm run …` devem ser executados **na raiz do projeto** (a
> pasta que contém `package.json` e `ProjetoSocial.sql`). A API procura o arquivo `backend\.env` a
> partir dessa pasta.

### 2. Instalar as dependências

```powershell
npm install
```

Um único `npm install` instala as dependências do frontend e da API.

## Configuração do banco de dados

### 1. Instalar e iniciar o MariaDB

1. Baixe o instalador MSI do MariaDB (versão estável) em <https://mariadb.org/download/>.
2. Durante a instalação:
   - defina uma senha para o usuário **root** (guarde-a; ela só é usada para criar o banco);
   - mantenha marcada a opção de instalar como **serviço do Windows** (nome `MariaDB`);
   - anote a **porta TCP**. O padrão é **3306**. Se já houver outro MySQL/MariaDB usando a 3306, use
     outra porta (ex.: **3307**, como no computador do laboratório onde o projeto foi preparado).
   - mantenha o charset padrão `UTF8` (utf8mb4).
3. Confira se o serviço está em execução:

   ```powershell
   Get-Service MariaDB
   ```

   Se o status não for `Running`, inicie-o em um PowerShell **aberto como administrador**:

   ```powershell
   Start-Service MariaDB
   ```

### 2. Localizar o cliente `mariadb.exe`

O instalador normalmente **não** coloca o cliente no `PATH`. Para não precisar digitar o caminho
completo, guarde-o em uma variável (ajuste a versão da pasta, se for diferente):

```powershell
$mdb = "C:\Program Files\MariaDB 12.3\bin\mariadb.exe"
Test-Path $mdb      # deve mostrar True
```

> A variável `$mdb` só vale na janela do PowerShell em que foi criada. Se abrir outra janela, repita
> o comando.

Confirme a conexão e a **porta real** do servidor (troque `3306` pela porta escolhida na instalação;
a senha do root será solicitada):

```powershell
& $mdb -h 127.0.0.1 -P 3306 -u root -p -e "SELECT VERSION(), @@port;"
```

### 3. Importar o `ProjetoSocial.sql` (cria o banco e as tabelas)

Na raiz do projeto:

```powershell
& $mdb -h 127.0.0.1 -P 3306 -u root -p --default-character-set=utf8mb4 -e "source ProjetoSocial.sql"
```

O script cria o banco `ProjetoSocial` (utf8mb4 / `utf8mb4_unicode_ci`) e as 12 tabelas, e ao final
lista as tabelas criadas. Ele usa `CREATE … IF NOT EXISTS`: **não apaga nem altera dados** e pode ser
executado de novo sem risco.

> No PowerShell **não use** `mariadb … < ProjetoSocial.sql`: o operador `<` não existe no
> PowerShell. Use o `-e "source …"` mostrado acima. O parâmetro `--default-character-set=utf8mb4`
> garante a leitura correta dos acentos.

### 4. Criar o usuário da aplicação e conceder permissões

A API **não** deve usar o root. Crie um usuário com acesso somente ao banco `ProjetoSocial`. Abra o
cliente como root:

```powershell
& $mdb -h 127.0.0.1 -P 3306 -u root -p
```

No prompt `MariaDB [(none)]>`, cole os comandos abaixo, **trocando `TROQUE_ESTA_SENHA`** por uma
senha sua:

```sql
CREATE USER IF NOT EXISTS 'evolua_local'@'localhost' IDENTIFIED BY 'TROQUE_ESTA_SENHA';
CREATE USER IF NOT EXISTS 'evolua_local'@'127.0.0.1' IDENTIFIED BY 'TROQUE_ESTA_SENHA';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON ProjetoSocial.* TO 'evolua_local'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON ProjetoSocial.* TO 'evolua_local'@'127.0.0.1';

FLUSH PRIVILEGES;
EXIT;
```

Essas permissões são suficientes para a API, para `npm run db:migrate` e para `npm run db:seed`.

Teste o acesso com o novo usuário (a senha será solicitada):

```powershell
& $mdb -h 127.0.0.1 -P 3306 -u evolua_local -p ProjetoSocial -e "SHOW TABLES;"
```

Devem aparecer 12 tabelas: `atividades`, `aulas`, `certificados`, `contatos`, `cursos`,
`entregas_atividades`, `eventos`, `faq`, `modulos`, `notificacoes`, `progresso_aulas`, `usuarios`.

### 5. Configurar a conexão

Os dados de conexão (host, porta, usuário, senha e nome do banco) vão no arquivo `backend\.env`,
explicado na próxima seção. Depois disso, execute as [migrations e o seed](#migrations-e-seed).

## Configuração dos arquivos .env

O projeto usa dois arquivos de ambiente, criados a partir dos modelos versionados. Na raiz do
projeto:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item .env.example .env
notepad backend\.env
```

Os arquivos `.env` estão no `.gitignore` e **nunca** devem ser enviados ao GitHub.

### `backend\.env` (API, migrations e seed)

| Variável              | Obrigatória              | Para que serve                                                                      | Exemplo                                       |
| --------------------- | ------------------------ | ----------------------------------------------------------------------------------- | --------------------------------------------- |
| `NODE_ENV`            | não                      | Ambiente: `development`, `test` ou `production`. Padrão: `development`.             | `development`                                 |
| `PORT`                | não                      | Porta da API. Padrão: `3333`.                                                       | `3333`                                        |
| `DB_HOST`             | **sim**                  | Endereço do MariaDB.                                                                | `127.0.0.1`                                   |
| `DB_PORT`             | não                      | Porta do MariaDB. Padrão do código: `3306`. **Use a porta real da sua instalação.** | `3306` (ou `3307`)                            |
| `DB_USER`             | **sim**                  | Usuário da aplicação criado no passo 4.                                             | `evolua_local`                                |
| `DB_PASSWORD`         | **sim** (pode ser vazia) | Senha desse usuário.                                                                | _a senha que você definiu_                    |
| `DB_NAME`             | **sim**                  | Nome do banco. Deve ser o mesmo criado pelo `ProjetoSocial.sql`.                    | `ProjetoSocial`                               |
| `JWT_SECRET`          | **sim**                  | Chave que assina os tokens de login. **Mínimo de 32 caracteres**, aleatória.        | _gerada pelo comando abaixo_                  |
| `JWT_EXPIRES_IN`      | não                      | Validade do login. Padrão: `7d`.                                                    | `7d`                                          |
| `CORS_ORIGIN`         | não                      | Endereços do frontend autorizados a chamar a API, separados por vírgula.            | `http://localhost:3000,http://localhost:5173` |
| `SEED_ADMIN_EMAIL`    | só para o seed           | E-mail da conta de administrador de demonstração.                                   | `admin@evolua.local`                          |
| `SEED_ADMIN_PASSWORD` | só para o seed           | Senha da conta de administrador (mínimo de 6 caracteres).                           | _defina uma senha_                            |
| `SEED_ALUNO_EMAIL`    | só para o seed           | E-mail da conta de aluno de demonstração.                                           | `aluno@evolua.local`                          |
| `SEED_ALUNO_PASSWORD` | só para o seed           | Senha da conta de aluno (mínimo de 6 caracteres).                                   | _defina uma senha_                            |

Para gerar o `JWT_SECRET`, execute e copie o resultado (96 caracteres) para o arquivo:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Exemplo de `backend\.env` preenchido (os valores entre `<…>` são seus):

```dotenv
NODE_ENV=development
PORT=3333

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=evolua_local
DB_PASSWORD=<senha do usuário evolua_local>
DB_NAME=ProjetoSocial

JWT_SECRET=<resultado do comando acima>
JWT_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:3000,http://localhost:5173

SEED_ADMIN_EMAIL=admin@evolua.local
SEED_ADMIN_PASSWORD=<senha do administrador de demonstração>
SEED_ALUNO_EMAIL=aluno@evolua.local
SEED_ALUNO_PASSWORD=<senha do aluno de demonstração>
```

> O `backend\.env.example` vem com `DB_PORT=3307` porque o computador onde o projeto foi preparado
> tem outro servidor ocupando a 3306. Em uma instalação nova do MariaDB, normalmente a porta é
> **3306** — confira com `SELECT @@port;` (passo 2 da seção anterior).

Se alguma variável obrigatória estiver ausente ou inválida, a API, o `db:migrate` e o `db:seed`
param imediatamente e mostram **apenas o nome** da variável com problema (nunca os valores). Por
isso o `backend\.env` precisa estar completo — inclusive o `JWT_SECRET` — **antes** de rodar as
migrations.

### `.env` na raiz (frontend)

| Variável       | Obrigatória | Para que serve        | Exemplo                     |
| -------------- | ----------- | --------------------- | --------------------------- |
| `VITE_API_URL` | não         | Endereço base da API. | `http://localhost:3333/api` |

Sem esse arquivo, o frontend usa `http://localhost:3333/api`. Só é preciso alterá-lo se a API rodar
em outra porta ou em outro computador. Depois de alterar o `.env`, reinicie o `npm run dev`.

## Migrations e seed

Com o banco importado e o `backend\.env` preenchido, na raiz do projeto:

```powershell
npm run db:migrate
npm run db:seed
```

Saídas esperadas na primeira execução:

```text
Banco ProjetoSocial estruturado e compatível com a versão inicial.
Seed concluído: 5 curso(s) novo(s); admin criado; aluno criado.
```

- **`db:migrate`** garante que todas as tabelas e colunas existam. Em um banco criado pelo
  `ProjetoSocial.sql` atual ele não altera nada; ele também atualiza, sem apagar dados, bancos da
  primeira versão do projeto e amplia para 1000 caracteres as colunas de URL de bancos antigos
  (`avatar_url` e `imagem_url`, que tinham 500).
- **`db:seed`** insere os dados de demonstração: 5 cursos (Informática Básica, Internet e
  Navegação, Hardware, Excel, Segurança Digital), 10 módulos, 18 aulas, 6 eventos (datas relativas
  ao dia da execução), 8 perguntas frequentes, 4 atividades e as duas contas de demonstração.

Os dois comandos são **idempotentes e não destrutivos**: podem ser executados novamente sem
duplicar nem sobrescrever dados. Na segunda execução o seed mostra
`Seed concluído: 0 curso(s) novo(s); admin já existia; aluno já existia.`

## Execução do backend e do frontend

São necessários **dois terminais** abertos na raiz do projeto, e o MariaDB em execução.

**Terminal 1 — API (backend):**

```powershell
cd C:\Users\SEU_USUARIO\Documents\Evolua-Frontend
npm run backend:dev
```

Aguarde a mensagem `Projeto Social API em http://localhost:3333`.

**Terminal 2 — Frontend:**

```powershell
cd C:\Users\SEU_USUARIO\Documents\Evolua-Frontend
npm run dev
```

Aguarde a linha `➜  Local:   http://localhost:3000/`.

**Acesse o sistema em: <http://localhost:3000>**

O primeiro carregamento no modo de desenvolvimento leva alguns segundos (compilação inicial).

### Verificar se o backend está funcionando

No navegador, abra <http://localhost:3333/health>, ou no PowerShell:

```powershell
Invoke-RestMethod http://localhost:3333/health
```

Resposta esperada: `success: True` e `data: @{status=ok; service=projeto-social-api}`.

Para confirmar também a conexão com o banco, faça login no sistema com uma das contas de
demonstração: o login consulta a tabela `usuarios`.

### Portas e endereços

| Serviço        | Endereço                     | Onde é definida                          |
| -------------- | ---------------------------- | ---------------------------------------- |
| Frontend (dev) | http://localhost:3000        | padrão do `npm run dev` (TanStack Start) |
| API            | http://localhost:3333/api    | `PORT` em `backend\.env`                 |
| Health check   | http://localhost:3333/health | —                                        |
| MariaDB        | 127.0.0.1:3306 (ou 3307)     | `DB_PORT` em `backend\.env`              |

Se a porta 3000 estiver ocupada, rode `npm run dev -- --port 5173` e acesse
<http://localhost:5173> (a porta 5173 já está liberada no `CORS_ORIGIN` de exemplo).

### Encerrar os processos

Em cada terminal, pressione **Ctrl + C** (confirme com `S` se for perguntado). Se uma porta
continuar ocupada, descubra e encerre o processo (exemplo para a 3333):

```powershell
Get-NetTCPConnection -LocalPort 3333 -State Listen | Select-Object OwningProcess
Stop-Process -Id <número mostrado em OwningProcess>
```

O MariaDB é um serviço do Windows e pode continuar rodando. Para pará-lo (PowerShell como
administrador): `Stop-Service MariaDB`.

### Build de produção (opcional)

```powershell
npm run build            # frontend (gera .output/)
npm run backend:build    # compila a API para backend\dist
npm run backend:start    # inicia a API compilada (usa o mesmo backend\.env)
```

Para publicar: defina `VITE_API_URL` com a URL **HTTPS** pública da API, `CORS_ORIGIN` com o
domínio do frontend e sirva a API atrás de HTTPS.

## Contas de demonstração

As contas são criadas pelo `npm run db:seed`, com os valores do `backend\.env`:

| Perfil        | E-mail                                                  | Senha                          |
| ------------- | ------------------------------------------------------- | ------------------------------ |
| Administrador | valor de `SEED_ADMIN_EMAIL` (ex.: `admin@evolua.local`) | valor de `SEED_ADMIN_PASSWORD` |
| Aluno         | valor de `SEED_ALUNO_EMAIL` (ex.: `aluno@evolua.local`) | valor de `SEED_ALUNO_PASSWORD` |

Como funciona:

- **Não existe senha padrão** no código nem no `ProjetoSocial.sql`: cada instalação define as suas.
  O seed grava somente o hash bcrypt da senha.
- Se uma das quatro variáveis `SEED_*` estiver vazia, o seed para sem gravar nada e informa qual
  falta (ex.: `Defina SEED_ALUNO_PASSWORD em backend/.env antes de rodar o seed.`).
- As senhas precisam ter pelo menos 6 caracteres.
- Se o e-mail já existir no banco, a conta **não** é recriada nem tem a senha alterada. Alterar
  `SEED_*_PASSWORD` depois do primeiro seed não muda a senha da conta existente.
- O **aluno** de demonstração, quando criado pela primeira vez junto com os cursos, já vem com
  progresso: Informática Básica concluída (com 1 certificado), 2 aulas de Hardware e 1 de Excel
  concluídas, e 3 notificações.
- Outros usuários podem se cadastrar pela tela de cadastro (entram como aluno). Para promover alguém
  a administrador, use a página **Administração** ou:

  ```sql
  UPDATE usuarios SET role = 'admin' WHERE email = 'email@exemplo.com';
  ```

Use as contas de demonstração apenas em ambiente local.

## Como editar os conteúdos do Evolua

Este guia mostra **onde** cada conteúdo fica e **como** trocá-lo, sem mexer na programação. Os
conteúdos ficam em três lugares:

| Onde                                                | O que fica lá                                                          | Como mexer                           |
| --------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------ |
| **Painel Administração** (`/admin`, conta admin)    | Cursos, módulos, aulas (com vídeo), atividades, eventos, FAQ, usuários | Pela tela do navegador               |
| **Banco de dados** (`ProjetoSocial`)                | Os mesmos conteúdos acima, já cadastrados                              | Comandos SQL curtos (modelos abaixo) |
| **Arquivos do projeto** (`public\` e `src\assets\`) | Vídeos locais, logotipo, ilustrações, ícone da aba                     | Copiar/substituir arquivos na pasta  |

> **Importante:** o painel de administração permite **criar** e **remover**, mas **não tem botão de
> editar**. Para corrigir algo que já existe (trocar o vídeo de uma aula, corrigir um título, mudar
> a data de um evento) use os comandos SQL desta seção. Evite "remover e criar de novo": uma aula
> recriada perde o progresso dos alunos, e um curso removido não libera o título para reutilização.

### Resumo rápido

| Conteúdo                     | Criar pelo painel               | Editar existente             | Reiniciar algo?                                       | Rodar o seed de novo? |
| ---------------------------- | ------------------------------- | ---------------------------- | ----------------------------------------------------- | --------------------- |
| Vídeo de aula                | Sim (aula nova)                 | SQL — `aulas.video_url`      | Não — só F5 no navegador                              | Não                   |
| Vídeo em arquivo local       | —                               | Copiar para `public\videos\` | Não (em produção: `npm run build`)                    | Não                   |
| Curso (título, descrição)    | Sim                             | SQL — tabela `cursos`        | Não — F5                                              | Não                   |
| Módulo (nome, ordem)         | Sim (só o nome)                 | SQL — tabela `modulos`       | Não — F5                                              | Não                   |
| Aula (título, textos)        | Sim                             | SQL — tabela `aulas`         | Não — F5                                              | Não                   |
| Atividade                    | Sim                             | SQL — tabela `atividades`    | Não — F5                                              | Não                   |
| Evento                       | Sim (sem imagem)                | SQL — tabela `eventos`       | Não — F5                                              | Não                   |
| Pergunta do FAQ              | Sim                             | SQL — tabela `faq`           | Não — F5                                              | Não                   |
| Foto de perfil               | Cada usuário, em **Meu perfil** | Mesma tela                   | Não                                                   | Não                   |
| Logotipo, ilustrações, ícone | —                               | Substituir o arquivo         | Não em desenvolvimento (em produção: `npm run build`) | Não                   |

**F5:** o navegador guarda as informações por até 30 segundos. Depois de uma alteração no banco,
atualize a página (F5). Nem o backend nem o frontend precisam ser reiniciados: a API lê o banco a
cada acesso.

### Antes de editar pelo banco: abrir o banco e fazer uma cópia de segurança

No PowerShell, na raiz do projeto (troque `3306` pela porta do seu MariaDB, como em
[Configuração do banco de dados](#configuração-do-banco-de-dados)):

```powershell
$mdb  = "C:\Program Files\MariaDB 12.3\bin\mariadb.exe"
$dump = "C:\Program Files\MariaDB 12.3\bin\mariadb-dump.exe"

# 1) Cópia de segurança do banco inteiro (salva em Documentos\backup-evolua.sql, fora do projeto)
& $dump -h 127.0.0.1 -P 3306 -u evolua_local -p --default-character-set=utf8mb4 --single-transaction ProjetoSocial --result-file="$HOME\Documents\backup-evolua.sql"

# 2) Abrir o banco para digitar os comandos
& $mdb -h 127.0.0.1 -P 3306 -u evolua_local -p --default-character-set=utf8mb4 ProjetoSocial
```

O arquivo `backup-evolua.sql` contém dados dos usuários (e-mails e senhas criptografadas): mantenha-o
fora da pasta do projeto e não o envie ao GitHub. Para restaurar o banco a partir dele, peça ajuda a
quem administra o MariaDB (a restauração substitui os dados atuais).

No prompt `MariaDB [ProjetoSocial]>`, cole os comandos e tecle Enter. Para sair: `EXIT;`.

Regras de segurança para qualquer comando de edição:

1. Primeiro rode o `SELECT` do exemplo para descobrir o **número (id)** do item.
2. Todo `UPDATE` deve terminar com `WHERE id = <número>`. **Sem o `WHERE`, todos os registros da
   tabela seriam alterados.**
3. Depois do `UPDATE`, o MariaDB mostra `Rows matched: 1  Changed: 1`. Se aparecer outro número,
   confira o `id`.
4. Textos ficam entre aspas simples. Se o texto tiver um apóstrofo, escreva-o duas vezes
   (`'Dia D''Água'`).
5. Não use `DELETE`: para tirar um item do ar, use **Remover** no painel (ele só oculta o item e
   preserva o histórico dos alunos).
6. Não altere as tabelas `usuarios`, `progresso_aulas`, `entregas_atividades` e `certificados`:
   elas guardam dados dos alunos.

Tamanhos máximos (texto maior é recusado com `Data too long` e nada é gravado): título de curso,
módulo e aula **150** caracteres; título de atividade e de evento **180**; categoria do curso
**150**; pergunta do FAQ **500**; categoria do FAQ **100**; local do evento **255**; horário do
evento **20**; links (vídeo e imagens) **1000**.

### Vídeos das aulas

**Onde fica:** coluna `video_url` da tabela `aulas` (banco de dados). Em uma aula nova, é o campo
**"Vídeo"** do formulário **Nova aula** no painel (Administração → aba **Cursos** → botão
**Conteúdo** do curso). A tela que exibe o vídeo é `src\components\VideoPlayer.tsx` (não precisa
ser alterada).

**Formatos aceitos** (o link deve começar com `https://` ou com `/`):

| Tipo de vídeo         | Formato a usar                                 | Observação                                        |
| --------------------- | ---------------------------------------------- | ------------------------------------------------- |
| YouTube               | Qualquer link copiado do YouTube (veja abaixo) | Convertido automaticamente pelo player.           |
| Vimeo                 | `https://vimeo.com/NUMERO_DO_VIDEO`            | Também aceita `player.vimeo.com/video/NUMERO`.    |
| Arquivo no projeto    | `/videos/nome-do-arquivo.mp4`                  | O arquivo fica em `public\videos\` (veja abaixo). |
| Arquivo em outro site | `https://endereco-do-site/arquivo.mp4`         | Link direto para o arquivo `.mp4`.                |

**Links do YouTube:** cole o link como ele vem do YouTube (botão **Compartilhar** ou barra de
endereço). O player converte sozinho para o formato de incorporação; o banco guarda o link
original. Formatos reconhecidos:

| Link copiado                                           | Exibido pelo player como                        |
| ------------------------------------------------------ | ----------------------------------------------- |
| `https://www.youtube.com/watch?v=CODIGO_DO_VIDEO`      | `https://www.youtube.com/embed/CODIGO_DO_VIDEO` |
| `https://youtu.be/CODIGO_DO_VIDEO`                     | `https://www.youtube.com/embed/CODIGO_DO_VIDEO` |
| `https://www.youtube.com/embed/CODIGO_DO_VIDEO`        | (sem mudança)                                   |
| `https://www.youtube.com/shorts/CODIGO_DO_VIDEO`       | `https://www.youtube.com/embed/CODIGO_DO_VIDEO` |
| `https://www.youtube.com/watch?v=CODIGO_DO_VIDEO&t=90` | começa aos 90 segundos                          |

A conversão fica em `src\lib\video.ts`. Parâmetros extras (playlist, `si=`) são ignorados.

**Antes de cadastrar, confira se o vídeo é público e permite incorporação.** Vídeos privados,
removidos ou com incorporação desativada aparecem dentro do player com a mensagem do próprio
YouTube ("Vídeo indisponível"). Para testar, abra
`https://www.youtube.com/oembed?url=LINK_DO_VIDEO&format=json` no navegador: se aparecer o título
do vídeo, ele pode ser usado; "Not Found" ou "Unauthorized" indicam que não pode.

Se um arquivo de vídeo não carregar (por exemplo, `/videos/...` com nome errado) ou o link for
inválido, o player mostra **"Vídeo temporariamente indisponível"** e o restante da aula continua
acessível.

**Vídeo em arquivo local:**

1. Copie o arquivo `.mp4` para a pasta `public\videos\` do projeto (ex.:
   `public\videos\excel-formulas.mp4`). Use nomes sem espaços e sem acentos.
2. Cadastre o caminho **sem** a palavra `public`: `/videos/excel-formulas.mp4`.
3. Prefira MP4 (vídeo H.264), formato que todos os navegadores reproduzem. O vídeo de exemplo
   `public\videos\aula1.mp4` já existe e é usado na aula "Ligando e desligando com segurança".
4. Arquivos grandes deixam o projeto pesado para copiar e enviar ao GitHub; para vídeos longos,
   prefira o YouTube.

Em desenvolvimento (`npm run dev`) o arquivo novo aparece na hora (verificado). Em produção é
preciso gerar o build de novo (`npm run build`), que copia a pasta `public\` para `.output\public\`.

**Trocar o vídeo de uma aula que já existe:**

```sql
-- 1) Encontre a aula (troque 'excel' pelo endereço do curso: o final da URL /cursos/excel)
SELECT a.id, m.titulo AS modulo, a.titulo AS aula, a.video_url
FROM aulas a
JOIN modulos m ON m.id = a.modulo_id
JOIN cursos  c ON c.id = m.curso_id
WHERE c.slug = 'excel' AND a.ativo = TRUE
ORDER BY m.ordem, a.ordem;

-- 2) Troque o vídeo da aula escolhida (use o id mostrado no passo 1)
UPDATE aulas SET video_url = 'https://www.youtube.com/embed/CODIGO_DO_VIDEO' WHERE id = 13;

-- Ou um arquivo local:
UPDATE aulas SET video_url = '/videos/excel-formulas.mp4' WHERE id = 13;

-- Para tirar o vídeo (a aula passa a mostrar "Vídeo em breve"):
UPDATE aulas SET video_url = NULL WHERE id = 13;
```

**Como garantir que o vídeo vai para a aula certa:** confira no resultado do `SELECT` o nome do
módulo e da aula antes de usar o `id`. Para ver todas as aulas de todos os cursos, apague a linha
`WHERE c.slug = 'excel' AND` e deixe só `WHERE a.ativo = TRUE`. A lista mostra os cursos na ordem
do sistema.

**Capa do vídeo (opcional):** coluna `thumbnail_url` da tabela `aulas`. Ela aparece quando a aula
ainda não tem vídeo e como imagem inicial de vídeos em arquivo `.mp4` (não aparece em vídeos do
YouTube). Exemplo: `UPDATE aulas SET thumbnail_url = '/assets/capas/excel.jpg' WHERE id = 13;`
(com o arquivo em `public\assets\capas\excel.jpg`).

Reiniciar: não (F5 no navegador). Seed: não.

### Imagens

**Arquivos do projeto ou links externos?** Para as imagens fixas do site (logotipo, ilustrações,
ícone), use **arquivos dentro do projeto**: funcionam sem internet e não dependem de outro site.
Para imagens de conteúdo (evento, capa de aula), as duas opções funcionam: arquivo em `public\`
(cadastrado como `/caminho/arquivo.jpg`) ou link `https://` estável. Links de outros sites podem
deixar de funcionar se o site remover a imagem.

| Imagem                          | Arquivo / local                                          | Como trocar                                                                                                                                                                            |
| ------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Logotipo (barra lateral e topo) | `src\assets\logo.png`                                    | Substitua o arquivo mantendo o **mesmo nome** e o formato PNG (preferencialmente quadrado e com fundo transparente).                                                                   |
| Ilustração da tela de login     | `public\assets\login-illustration.png`                   | Substitua mantendo o mesmo nome.                                                                                                                                                       |
| Ilustração da tela de cadastro  | `public\assets\register-illustration.png`                | Substitua mantendo o mesmo nome.                                                                                                                                                       |
| Ícone da aba do navegador       | `public\favicon.png`                                     | Substitua mantendo o mesmo nome (imagem quadrada pequena, ex.: 64×64). O navegador pode demorar a mostrar o novo ícone (Ctrl + F5).                                                    |
| Foto de perfil                  | Banco: `usuarios.avatar_url` — definida por cada usuário | Menu do usuário → **Meu perfil** → **Foto de perfil** → cole um link `https://` de imagem → **Salvar foto**. A tela aceita apenas links `https://` (não aceita arquivo do computador). |
| Imagem do evento                | Banco: `eventos.imagem_url`                              | Não há campo no painel. Use SQL (exemplo abaixo). Ela aparece na janela que abre ao clicar no evento, na página **Eventos**.                                                           |
| Imagem do curso                 | Banco: `cursos.imagem_url`                               | A coluna existe, mas **nenhuma tela exibe a imagem do curso hoje**: alterá-la não muda nada visualmente.                                                                               |
| Capa de aula                    | Banco: `aulas.thumbnail_url`                             | Veja "Capa do vídeo" acima.                                                                                                                                                            |

A pasta `public\assets\` também tem uma cópia `logo.png`, mas as telas usam a de `src\assets\`.

Exemplo — imagem de um evento com arquivo do projeto:

1. Copie a imagem para `public\assets\eventos\oficina-excel.jpg` (crie a pasta `eventos`).
2. No banco:

   ```sql
   SELECT id, titulo, data_evento FROM eventos WHERE ativo = TRUE ORDER BY data_evento;
   UPDATE eventos SET imagem_url = '/assets/eventos/oficina-excel.jpg' WHERE id = 2;
   ```

Reiniciar: não (logotipo e ilustrações atualizam sozinhos com `npm run dev`; se não atualizar,
F5). Em produção, rode `npm run build` depois de trocar arquivos. Seed: não.

### Cursos

**Criar:** Administração → aba **Cursos** → formulário **Novo curso** (título, categoria e
descrição). **Remover:** botão de lixeira ao lado do curso (o curso deixa de aparecer; o histórico
dos alunos é preservado).

**Editar** (tabela `cursos`, colunas `titulo`, `descricao` e `categoria`):

```sql
SELECT id, titulo, slug, categoria FROM cursos WHERE ativo = TRUE;

UPDATE cursos
SET titulo = 'Excel Essencial',
    descricao = 'Planilhas, fórmulas e gráficos para o dia a dia.'
WHERE id = 4;
```

O endereço do curso (`/cursos/excel`, coluna `slug`) **não muda** quando o título é alterado — não
edite a coluna `slug`, para não quebrar links já usados.

### Módulos

**Criar:** Administração → **Cursos** → **Conteúdo** do curso → **Novo módulo** (somente o nome;
ele entra no fim da lista). **Remover:** lixeira ao lado do módulo.

**Editar** (tabela `modulos`, colunas `titulo` e `ordem`):

```sql
SELECT m.id, c.titulo AS curso, m.titulo AS modulo, m.ordem
FROM modulos m JOIN cursos c ON c.id = m.curso_id
WHERE m.ativo = TRUE ORDER BY c.id, m.ordem;

UPDATE modulos SET titulo = 'Fórmulas do dia a dia' WHERE id = 8;
UPDATE modulos SET ordem = 1 WHERE id = 8;   -- muda a posição do módulo no curso
```

A coluna `descricao` do módulo existe, mas não aparece em nenhuma tela hoje.

### Aulas

**Criar:** Administração → **Cursos** → **Conteúdo** → **Nova aula**: escolha o módulo e preencha
título, **Resumo**, **Conteúdo da aula**, **Vídeo** e **Duração (min)**. **Remover:** lixeira ao
lado da aula.

| Campo na tela    | Coluna em `aulas` | Onde aparece para o aluno                                          |
| ---------------- | ----------------- | ------------------------------------------------------------------ |
| Título           | `titulo`          | Lista do curso e topo da aula                                      |
| Resumo           | `descricao`       | Logo abaixo do vídeo                                               |
| Conteúdo da aula | `conteudo`        | Texto da aula, abaixo do resumo (as quebras de linha são mantidas) |
| Vídeo            | `video_url`       | Player da aula                                                     |
| Duração (min)    | `duracao`         | "xx min" na lista do curso e na aula                               |
| —                | `ordem`           | Posição da aula dentro do módulo                                   |

**Editar:**

```sql
UPDATE aulas
SET titulo = 'Formatando dados',
    descricao = 'Deixando a planilha legível.',
    conteudo = 'Primeiro parágrafo da aula.\n\nSegundo parágrafo da aula.',
    duracao = 10
WHERE id = 13;
```

Dentro do texto, `\n` cria uma quebra de linha. Para descobrir o `id`, use o `SELECT` da seção
[Vídeos das aulas](#vídeos-das-aulas).

Atenção: uma **aula nova** em um curso faz a porcentagem dos alunos que já tinham concluído esse
curso deixar de ser 100% até assistirem a nova aula (os certificados já emitidos continuam
válidos).

### Atividades

**Criar:** Administração → aba **Atividades** (curso, título, enunciado, tipo e prazo).
**Remover:** lixeira ao lado da atividade.

**Editar** (tabela `atividades`, colunas `titulo`, `descricao` = enunciado, `tipo` e `prazo`):

```sql
SELECT a.id, c.titulo AS curso, a.titulo, a.prazo
FROM atividades a JOIN cursos c ON c.id = a.curso_id
WHERE a.ativo = TRUE;

UPDATE atividades
SET descricao = 'Explique como montaria uma planilha de gastos usando SOMA e MÉDIA.',
    prazo = '2027-03-30 23:59:00'
WHERE id = 3;
```

As respostas dos alunos ficam na tabela `entregas_atividades` e **não devem ser alteradas**.

### Eventos

**Criar:** Administração → aba **Eventos** (título, descrição, data, horário e local).
**Remover:** lixeira ao lado do evento.

**Editar** (tabela `eventos`):

```sql
SELECT id, titulo, data_evento, horario, local FROM eventos WHERE ativo = TRUE ORDER BY data_evento;

UPDATE eventos
SET data_evento = '2027-03-15 14:00:00',
    horario = '14:00',
    local = 'Laboratório 3'
WHERE id = 2;
```

A data usa o formato `'AAAA-MM-DD HH:MM:SS'`. O campo `horario` é o texto exibido ao lado da data;
mantenha-o igual à hora de `data_evento`. A imagem do evento está em [Imagens](#imagens).

### Perguntas frequentes (FAQ)

**Criar:** Administração → aba **FAQ** (categoria, pergunta e resposta). **Remover:** lixeira ao
lado da pergunta.

**Editar** (tabela `faq`, colunas `pergunta`, `resposta`, `categoria` e `ordem`):

```sql
SELECT id, categoria, ordem, pergunta FROM faq WHERE ativo = TRUE ORDER BY categoria, ordem;

UPDATE faq
SET resposta = 'Abra o menu do usuário, clique em "Meu perfil" e depois em "Editar perfil".'
WHERE id = 1;
```

As perguntas aparecem na página **Ajuda**, ordenadas por categoria e pela coluna `ordem`; cada
categoria nova vira um botão de filtro automaticamente.

**Mensagens do formulário de contato** (página Ajuda): ficam na tabela `contatos` e não há tela
para lê-las. Para consultar (somente leitura):

```sql
SELECT id, nome, email, assunto, mensagem, data_criacao FROM contatos ORDER BY data_criacao DESC;
```

### E o seed? (`backend\src\database\seed.ts`)

O arquivo `backend\src\database\seed.ts` contém os **dados de demonstração** (cursos, aulas,
vídeos, eventos, FAQ e atividades iniciais). Ele serve para preencher um **banco novo**. Por isso:

- Alterar o `seed.ts` **não muda** um banco que já tem dados: o seed nunca atualiza nem apaga o que
  existe.
- **Não rode o seed de novo para "aplicar" mudanças.** Se você mudar o título de um evento, de uma
  pergunta do FAQ ou de uma atividade no `seed.ts` e rodá-lo de novo, ele cria um **item
  duplicado** (procura pelo título, não encontra e cadastra outro).
- Para mudar o conteúdo de uma instalação existente, use o painel ou os comandos SQL desta seção.
- Edite o `seed.ts` apenas se quiser que um **banco novo** já nasça com outro conteúdo (por exemplo,
  ao preparar outro computador para a apresentação).

## Roteiro de apresentação

### Preparação

1. Banco preparado na ordem: `ProjetoSocial.sql` → usuário da aplicação → `npm run db:migrate` →
   `npm run db:seed`. Para a apresentação, prefira um banco **recém-criado com o seed** (os números
   abaixo valem para esse estado).
2. Tenha à mão as senhas definidas em `SEED_ADMIN_PASSWORD` e `SEED_ALUNO_PASSWORD`.
3. Inicie `npm run backend:dev` e `npm run dev`; confira <http://localhost:3333/health>.
4. Abra <http://localhost:3000> **alguns segundos antes** de começar.
5. Internet só é necessária para o vídeo do YouTube da aula 1 de Informática Básica (a aula 2 usa o
   vídeo local `public/videos/aula1.mp4`).
6. Evite errar a senha muitas vezes: após 20 tentativas em 15 minutos a API responde "Muitas
   tentativas" (reiniciar a API zera o contador).

### Sequência (≈ 10 minutos)

| #   | Ação                                                                                                                                                          | O que mostrar                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | Em `/login`, entre com o e-mail e a senha do **aluno** de demonstração.                                                                                       | Mensagem de login realizado.                                               |
| 2   | **Início** (dashboard).                                                                                                                                       | Progresso geral (39% = 7 de 18 aulas), atividades pendentes, certificados. |
| 3   | **Meus Cursos** → **Excel**.                                                                                                                                  | Módulos, aulas, status de cada aula e % do curso.                          |
| 4   | Abra a próxima aula pendente ("Formatando dados") e clique **Marcar como concluída**.                                                                         | Selo "Concluída" e aviso de sucesso.                                       |
| 5   | Volte ao **Início**.                                                                                                                                          | Progresso geral aumentou (39% → 44%).                                      |
| 6   | **Atividades** → **Responder** em uma pendente → escreva → **Enviar resposta**.                                                                               | Atividade passa para "Entregue"; pendentes diminuem.                       |
| 7   | **Certificados** → **Visualizar** (Informática Básica) → **Baixar / imprimir**.                                                                               | Nome, curso e código `EVO-…`; janela de impressão.                         |
| 8   | **Sair da conta** e entre com o **administrador** de demonstração.                                                                                            | O menu passa a mostrar **Administração**.                                  |
| 9   | **Administração** → aba **Usuários**; depois aba **Cursos** → crie um curso → **Conteúdo** → crie um módulo → crie uma aula (ex.: vídeo `/videos/aula1.mp4`). | Totais, papéis e ativação; o curso novo aparece em **Meus Cursos**.        |

Extras opcionais: bloqueio de `/admin` quando logado como aluno; calendário em **Eventos**; FAQ em
**Ajuda**; recarregar a página mantém a sessão.

Se a apresentação for repetida no mesmo banco, os números mudam (a aula e a atividade já estarão
concluídas): escolha outra aula pendente e outra atividade, ou recrie o banco. Use um título de
curso diferente a cada repetição (um título já usado, mesmo de curso removido, gera conflito).

## Solução de problemas comuns

| Sintoma                                                                                          | Causa provável e solução                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm : O arquivo …\npm.ps1 não pode ser carregado porque a execução de scripts foi desabilitada` | Política de execução do PowerShell. Rode uma vez `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` e confirme, ou use `npm.cmd` no lugar de `npm`.                             |
| Erro no `npm install` / `npm run dev` mencionando a versão do Node (`engine`, `Unsupported`)     | Node.js abaixo de 22.12. Instale o Node 22 LTS ou 24 LTS e confira com `node -v`.                                                                                                  |
| `mariadb : O termo 'mariadb' não é reconhecido…`                                                 | O cliente não está no `PATH`. Use a variável `$mdb` (seção [Configuração do banco](#2-localizar-o-cliente-mariadbexe)).                                                            |
| `O operador '<' está reservado para uso futuro`                                                  | Redirecionamento `<` não existe no PowerShell. Use `& $mdb … -e "source ProjetoSocial.sql"`.                                                                                       |
| `Configuração inválida. Verifique backend/.env` + nome da variável                               | `backend\.env` ausente ou incompleto. Copie o `backend\.env.example` e preencha. Ex.: `JWT_SECRET precisa ter pelo menos 32 caracteres`.                                           |
| `Error: connect ECONNREFUSED 127.0.0.1:3306`                                                     | MariaDB parado ou porta errada. Confira `Get-Service MariaDB` e a porta real (`SELECT @@port;`) e ajuste `DB_PORT`.                                                                |
| `Access denied for user 'evolua_local'@'localhost' (using password: YES)`                        | Senha em `DB_PASSWORD` diferente da definida no `CREATE USER`, ou usuário não criado.                                                                                              |
| `Access denied for user 'evolua_local'@'localhost' to database '…'`                              | `DB_NAME` diferente de `ProjetoSocial`, banco não importado, ou `GRANT` não executado.                                                                                             |
| `Defina SEED_… em backend/.env antes de rodar o seed.`                                           | Preencha as quatro variáveis `SEED_*` e rode `npm run db:seed` novamente.                                                                                                          |
| Não consigo entrar com a conta de demonstração                                                   | A conta já existia antes e manteve a senha antiga (o seed não sobrescreve). Use a senha da primeira execução ou cadastre outro usuário.                                            |
| Tela de login mostra erro de conexão / "Failed to fetch"                                         | API não está rodando (Terminal 1) ou `VITE_API_URL` aponta para outra porta. Confira <http://localhost:3333/health>.                                                               |
| Erro de CORS no console do navegador                                                             | O endereço do frontend não está em `CORS_ORIGIN`. Inclua-o (ex.: `http://localhost:3000`) e reinicie a API.                                                                        |
| `Muitas tentativas` (HTTP 429)                                                                   | Limite de tentativas de login atingido. Aguarde 15 minutos ou reinicie a API.                                                                                                      |
| Porta 3000 ou 3333 ocupada                                                                       | Encerre o processo (seção [Encerrar os processos](#encerrar-os-processos)) ou use outra porta (`npm run dev -- --port 5173`; `PORT` no `backend\.env` + `VITE_API_URL` no `.env`). |
| Acentos aparecendo errados em dados inseridos manualmente                                        | Use sempre `--default-character-set=utf8mb4` no cliente `mariadb`.                                                                                                                 |

## Funcionalidades implementadas

| Funcionalidade                                                                        | Situação                                                                  |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Cadastro e login (e-mail normalizado, e-mail duplicado recusado)                      | Implementado                                                              |
| Logout e restauração da sessão ao recarregar                                          | Implementado                                                              |
| Proteção de rotas e permissões aluno/administrador                                    | Implementado (API e telas; `/admin` redireciona o aluno)                  |
| Dashboard com progresso real                                                          | Implementado                                                              |
| Cursos, detalhes, módulos e aulas (vídeo do YouTube/Vimeo e arquivo local)            | Implementado                                                              |
| Marcar aula como concluída / progresso persistente (não regride)                      | Implementado                                                              |
| Certificado automático ao concluir 100% do curso (sem duplicar)                       | Implementado                                                              |
| Certificados: listar, visualizar, imprimir/baixar                                     | Implementado                                                              |
| Validação pública de certificado por código (`GET /api/certificados/validar/:codigo`) | Implementado na API; **não há tela pública própria**                      |
| Atividades: listar, enviar e reenviar resposta                                        | Implementado                                                              |
| Eventos com calendário                                                                | Implementado                                                              |
| Notificações: listar, marcar como lida, marcar todas, excluir                         | Implementado                                                              |
| Perfil (nome, e-mail, foto por URL `https://`) e troca de senha                       | Implementado                                                              |
| FAQ e formulário de contato                                                           | Implementado (o contato é gravado na tabela `contatos`; não envia e-mail) |
| Administração: usuários (papel, ativar/desativar)                                     | Implementado                                                              |
| Administração: cursos, módulos, aulas, atividades, eventos e FAQ                      | Implementado                                                              |
| Correção/nota de atividades pelo administrador                                        | **Não implementado** (as colunas existem no banco, sem tela/rota)         |
| Recuperação de senha por e-mail, login com Google/GitHub                              | **Não implementado** (botões apenas visuais)                              |
| Upload de arquivos (foto, vídeo)                                                      | **Não implementado** (somente por URL)                                    |

O que foi efetivamente testado está descrito em [Verificações realizadas](#verificações-realizadas).

## Verificações realizadas

### Correções de validação e do migrate — 04/12/2026

Mesmo ambiente da revisão abaixo (instância MariaDB 12.3.3 temporária e isolada).

| Verificação                                                                                                                                         | Resultado                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Limites exatos aceitos: título de curso, módulo e aula = 150 (criação e edição), categoria = 150, nome do perfil = 255                              | ✅ 200/201                                                         |
| Um caractere acima (151 / 256), na criação e na edição                                                                                              | ✅ 400 com mensagem indicando o campo e o máximo; nenhum erro 500  |
| URLs com exatamente 1000 caracteres (imagem de curso, imagem de evento, vídeo de aula, foto de perfil) gravadas por inteiro; com 1001 → 400         | ✅                                                                 |
| Fluxos normais (curso com acentos, título curto → 400, aluno criando curso → 403, cadastro com nome longo → 400)                                    | ✅ 30/30 chamadas com o status esperado                            |
| `db:migrate` em banco vazio, em banco com a estrutura anterior (500) e dados, em banco da primeira versão e em banco criado pelo SQL atual, 2× cada | ✅ colunas com 1000; dados preservados; 2ª execução sem alterações |
| `npm run typecheck`, `npm run lint`, `npm run build`, `npm run backend:build`                                                                       | ✅ (lint: 0 erros, 60 avisos)                                      |

### Revisão do banco e da documentação — 04/12/2026

Ambiente: Windows 11, Node.js 24.19.0, npm 11.17.0, **instância MariaDB 12.3.3 temporária e
isolada** (diretório de dados próprio, porta própria), criada só para o teste — nenhum banco real
foi alterado.

| Verificação                                                                                                                                                                                                                                                                          | Resultado                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Importação do `ProjetoSocial.sql` em servidor vazio, com o comando `-e "source …"` deste README (PowerShell)                                                                                                                                                                         | ✅ 12 tabelas, todas InnoDB e `utf8mb4_unicode_ci`                            |
| Criação do usuário `evolua_local` com o `GRANT` deste README                                                                                                                                                                                                                         | ✅ suficiente para API, migrate e seed                                        |
| `npm run db:migrate` + `npm run db:seed`                                                                                                                                                                                                                                             | ✅ 2 usuários, 5 cursos, 10 módulos, 18 aulas, 6 eventos, 8 FAQ, 4 atividades |
| Segunda execução de migrate + seed (idempotência)                                                                                                                                                                                                                                    | ✅ nenhuma duplicação                                                         |
| Integridade: 12 chaves estrangeiras, 3 `CHECK`, nenhum registro órfão                                                                                                                                                                                                                | ✅                                                                            |
| Acentuação gravada e lida corretamente (UTF-8)                                                                                                                                                                                                                                       | ✅                                                                            |
| API ↔ banco: 28 chamadas (health, login, dashboard, cursos, aula, progresso, conclusão, certificados, validação pública, atividades, entrega, eventos, notificações, FAQ, contato, permissões, criação de curso com acentos, slug duplicado → 409, chave estrangeira inválida → 400) | ✅ todas com o status esperado                                                |
| Frontend `npm run dev` responde em http://localhost:3000; CORS da API libera essa origem                                                                                                                                                                                             | ✅                                                                            |
| API compilada (`npm run backend:start`) responde em `/health`                                                                                                                                                                                                                        | ✅                                                                            |
| `npm run typecheck`                                                                                                                                                                                                                                                                  | ✅ sem erros                                                                  |
| `npm run lint`                                                                                                                                                                                                                                                                       | ✅ 0 erros (60 avisos, principalmente `no-explicit-any` na API)               |
| `npm run build`                                                                                                                                                                                                                                                                      | ✅                                                                            |
| `npm run backend:build`                                                                                                                                                                                                                                                              | ✅                                                                            |

Não testado nestas revisões: navegação pelas telas no navegador, cadastro bem-sucedido de usuário,
troca de senha, remoção pelo painel de administração e MySQL 8 (edição de perfil, curso, módulo e
aula foi testada pela API na rodada de correções de validação). Testes de integração
mais amplos e testes no navegador foram relatados em uma etapa anterior do projeto, mas não foram
repetidos aqui. Os scripts de teste não fazem parte do repositório e não há suíte de testes
automatizados versionada.

## Sobre o ProjetoSocial.sql

- Cria o banco `ProjetoSocial` (`utf8mb4` / `utf8mb4_unicode_ci`) e 12 tabelas InnoDB com chaves
  primárias, chaves estrangeiras (`ON DELETE CASCADE` ou `SET NULL`), índices e `CHECK`
  (`role` ∈ {aluno, admin}; `percentual` e `nota` entre 0 e 100).
- É **a referência** da estrutura do banco. O `backend/src/database/migrate.ts` cria as mesmas
  tabelas e colunas caso não existam (versão simplificada: `INT` sem `UNSIGNED`, menos índices), com
  os mesmos tamanhos de coluna, e não altera tabelas já criadas pelo SQL atual. O `backend/src/database/schema.ts` (Drizzle) serve apenas
  como documentação/tipagem: a API executa SQL parametrizado e não gera tabelas a partir dele.
- Não contém dados nem senhas: os dados de demonstração vêm do `npm run db:seed`.

Ajustes feitos na revisão de 04/12/2026 (a versão anterior está em
`docs/backup/ProjetoSocial.original.sql`):

1. `usuarios.avatar_url`, `cursos.imagem_url` e `eventos.imagem_url` passaram de `VARCHAR(500)` para
   `VARCHAR(1000)`. A API aceita URLs de até 1000 caracteres; com 500, uma URL longa gerava erro 500
   (`Data too long`). Agora é gravada normalmente.
2. Removido o índice `idx_usuarios_email`, cópia exata do índice único `uq_usuarios_email` (só
   aumentava o custo de escrita; o MySQL 8 sinaliza índices duplicados como obsoletos).
3. Comentários atualizados: como importar e que os dados de demonstração vêm do `db:seed`.

**Banco criado antes dessa revisão?** Ele continua funcionando. Basta rodar `npm run db:migrate`:
ele amplia `avatar_url` e os dois `imagem_url` de 500 para 1000 caracteres, preservando os dados,
o `NULL`, o charset e a collation (e mostra `Coluna … ampliada para VARCHAR(1000).`). O migrate
nunca reduz nem apaga colunas. A remoção do índice duplicado é opcional e manual (como root):

```sql
USE ProjetoSocial;
ALTER TABLE usuarios DROP INDEX idx_usuarios_email;
```

## Segurança

- Senhas com bcrypt; as respostas da API nunca incluem o hash.
- JWT HS256; a cada requisição o usuário é recarregado do banco: **usuário desativado perde o
  acesso imediatamente** e mudanças de papel valem na hora.
- O aluno só acessa os próprios certificados, entregas e notificações.
- Rotas administrativas exigem papel `admin` (aluno recebe 403).
- Limite de tentativas por IP: login/cadastro 20 a cada 15 min, contato 10 a cada 15 min,
  validação pública de certificado 30 por minuto (→ 429).
- Validação de entrada com zod (IDs numéricos, e-mails, datas, URLs somente `https://` ou
  `/caminho` com até 1000 caracteres, títulos e nomes limitados ao tamanho das colunas); dados
  inválidos retornam 400 com mensagem em português, indicando o campo e o máximo quando o texto é
  longo demais. SQL sempre parametrizado.
- Erros 500 não expõem detalhes; o log registra só método, rota e código do erro (sem SQL,
  parâmetros ou senhas).
- helmet, CORS restrito a `CORS_ORIGIN` e limite de tamanho do corpo JSON.
- Ressalvas: o logout é feito no navegador (o token continua válido até expirar, conforme
  `JWT_EXPIRES_IN`); o token fica em `localStorage`; o limite de tentativas fica em memória
  (reinicia com a API e não é compartilhado entre instâncias).

## Limitações conhecidas e pendências

- As descrições de curso, módulo e aula (colunas `TEXT`, até 65.535 bytes) não têm limite de
  tamanho na validação; um texto extremamente longo ainda resultaria em erro 500. Não ocorre em uso
  normal.
- Tabelas criadas apenas pelo `migrate.ts` (sem importar o `ProjetoSocial.sql`) usam a collation
  padrão do servidor em vez de `utf8mb4_unicode_ci` (no MariaDB 12, `utf8mb4_uca1400_ai_ci`).
  Funciona, mas o fluxo recomendado continua sendo importar o SQL primeiro.
- Tela pública de validação de certificado (a rota da API já existe).
- Correção e nota de atividades pelo administrador; notificação ao aluno quando corrigida.
- Recuperação de senha e login social (hoje são apenas botões visuais).
- Upload de imagens/vídeos (hoje apenas URLs `https://` ou arquivos em `public/`).
- Recriar curso com o mesmo título de um curso removido gera conflito de slug (409); use outro
  título.
- Lista negra de tokens no logout e/ou cookies `httpOnly`; limite de tentativas compartilhado
  (Redis) se houver mais de uma instância da API.
- Suíte de testes automatizados versionada (integração da API e E2E).
- Avisos de lint (`no-explicit-any`) na API.
