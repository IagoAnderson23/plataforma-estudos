# Plataforma de Estudos

Plataforma web para disponibilizar conteúdos acadêmicos a alunos: disciplinas organizadas em módulos e conteúdos, materiais em PDF, quizzes, flashcards, progresso individual e um painel administrativo completo para gerenciar tudo isso.

## Arquitetura

- **Next.js 14 (App Router, TypeScript)**: frontend e backend na mesma aplicação. Leituras acontecem em Server Components direto no banco, escritas acontecem por Server Actions.
- **Prisma + SQLite** em desenvolvimento, **Postgres** em produção. Mesmo schema, troca-se só a `DATABASE_URL`.
- **Autenticação própria**: bcrypt para senha, sessão em cookie httpOnly assinado com JWT. Sem dependência de um provedor pago de autenticação.
- **Armazenamento de arquivos abstraído** em `src/lib/storage.ts`. Hoje grava em disco local, pronto para trocar por um bucket S3-compatível sem alterar o resto do código.
- **Tailwind CSS**, identidade branca com vermelho como accent.

A IA para geração automática de conteúdo a partir de PDF não está implementada nesta primeira versão. O schema já tem os campos (`generatedByAi`, `sourceMaterialId`) preparados para isso, conforme descrito na seção "Próximos passos" abaixo.

## Estrutura de pastas

```
src/
  app/
    login/              autenticação
    aluno/               área do aluno (dashboard, disciplinas, conteúdo, quiz, flashcards, progresso, busca)
    admin/                painel administrativo (dashboard, disciplinas, conteúdos, materiais, alunos)
    globals.css
  components/            componentes de interface reutilizáveis
  lib/
    db.ts                 cliente Prisma
    auth.ts               sessão, hash de senha
    storage.ts             upload de arquivos
    progress.ts            cálculo de progresso (sempre derivado do banco)
  middleware.ts            proteção de rotas por papel (RBAC)
prisma/
  schema.prisma            modelo de dados
  seed.ts                   cria o administrador inicial e dados de exemplo
```

## Modelo de dados

`User` (aluno ou admin) · `Subject` · `Module` · `Content` · `Material` (PDF) · `Reference` · `Quiz` · `Question` · `Answer` · `Flashcard` · `QuizAttempt` · `QuizAnswer` · `StudentProgress` · `FlashcardProgress`.

O progresso nunca é gravado manualmente: `StudentProgress` registra apenas quais conteúdos publicados cada aluno concluiu, e o percentual é calculado a partir disso em `src/lib/progress.ts`, por conteúdo, por módulo, por disciplina e no geral.

## Fluxo de publicação de conteúdo

```
Administrador envia o PDF (Materiais → Adicionar material)
  → arquivo salvo, registro criado com status "Em revisão"
Administrador cria o Conteúdo manualmente (título, texto, resumo)
  → associa o Material como PDF original, se quiser
Administrador cadastra as questões do quiz e os flashcards
Administrador muda o status do Conteúdo para "Publicado"
  → só a partir daqui o aluno enxerga esse conteúdo
```

Nenhum conteúdo aparece para o aluno antes de ser publicado, mesmo que já tenha PDF, questões ou flashcards cadastrados.

## Instalação local

Pré-requisitos: Node.js 18 ou superior.

```bash
npm install
cp .env.example .env        # já vem copiado neste projeto, mas confira os valores
npx prisma generate
npx prisma db push          # cria o banco SQLite local a partir do schema
npm run seed                 # cria o administrador e um exemplo de disciplina
npm run dev
```

A aplicação sobe em `http://localhost:3000`.

**Credenciais criadas pelo seed:**
- Administrador: o e-mail e a senha definidos em `ADMIN_EMAIL` e `ADMIN_PASSWORD` no `.env` (mude antes de usar em produção)
- Aluno de teste: `aluno@plataforma.local` / `estudante123`

## Variáveis de ambiente

Veja `.env.example`. As mais importantes:

- `DATABASE_URL`: string de conexão do banco. `file:./dev.db` em desenvolvimento, uma URL Postgres em produção.
- `SESSION_SECRET`: segredo usado para assinar o cookie de sessão. Gere um valor aleatório forte antes de colocar em produção, por exemplo com `openssl rand -base64 32`.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`: usados apenas pelo script de seed, para criar o primeiro administrador.
- `UPLOADS_DIR`: pasta onde os PDFs são salvos localmente.

Nenhum desses valores fica exposto no frontend. Nunca coloque o `.env` real em um repositório público.

## Deploy

1. Suba o repositório no GitHub.
2. Crie um banco Postgres gratuito (Neon ou Supabase) e copie a `DATABASE_URL`.
3. Importe o repositório no Vercel.
4. Configure as variáveis de ambiente no painel do Vercel (as mesmas do `.env.example`, com a `DATABASE_URL` do Postgres).
5. Rode `npx prisma db push` apontando para o banco de produção (uma vez, localmente ou via um passo de build) para criar as tabelas.
6. Rode o script de seed uma vez contra o banco de produção para criar o administrador inicial.

**Sobre armazenamento de PDFs em produção:** hospedagens serverless como o Vercel têm sistema de arquivos efêmero, então gravar em disco local não persiste os PDFs entre deploys. Para produção real, troque a implementação de `src/lib/storage.ts` por um provedor S3-compatível (Cloudflare R2 ou Supabase Storage têm camada gratuita). A assinatura das funções foi pensada para que essa troca não exija mudar nenhum outro arquivo.

## Backup

O banco de dados (SQLite em dev, Postgres em produção) guarda todo o conteúdo estruturado, o progresso dos alunos e o histórico de quizzes. Em produção, use o backup automático do provedor de banco (Neon e Supabase mantêm snapshots diários no plano gratuito). Os PDFs, se armazenados em um bucket S3-compatível, têm versionamento e backup próprios do provedor escolhido.

## O que esta primeira versão cobre

Login com e-mail ou matrícula, controle de acesso por papel, cadastro e desativação de alunos, criação e edição de disciplinas e módulos, criação manual de conteúdos com fluxo de rascunho → revisão → publicado → arquivado, upload de material em PDF com os mesmos estados, quiz de múltipla escolha com feedback por questão e explicação, flashcards com classificação de dificuldade, progresso calculado em todos os níveis, histórico de tentativas de quiz, tópicos de maior dificuldade, referências bibliográficas por conteúdo, busca global, e responsividade para celular.

## Próximos passos (fora do escopo desta versão)

- Extração automática de texto de PDF e geração assistida por IA de resumos, questões e flashcards, sempre como rascunho sujeito a revisão humana antes de publicar, como descrito no requisito original.
- OCR para PDFs escaneados sem texto selecionável.
- Importação em massa de vários PDFs de uma vez.
- Cronograma de estudos (o protótipo anterior tinha essa função; ela foi deixada de fora da primeira versão da plataforma, mas o modelo de dados não impede adicioná-la depois).
- Testes automatizados para os fluxos críticos (login, permissões, submissão de quiz).
- Gamificação leve (sequência de estudos, metas), sempre opcional.

## Aviso sobre este pacote específico

Este projeto foi desenvolvido e checado quanto a tipos (TypeScript, `next build`) em um ambiente de sandbox. O único passo que não pôde ser executado até o fim ali foi `prisma generate`, porque a rede desse sandbox bloqueia o domínio de onde o Prisma baixa o binário do seu motor de banco (`binaries.prisma.sh`). Isso é uma particularidade daquele ambiente de desenvolvimento, não do código: rodando `npm install` numa máquina ou serviço de deploy normal (Vercel, sua própria máquina, etc.), esse passo funciona sem nenhuma alteração.

## Troubleshooting

**"Failed to fetch sha256 checksum" ou erro parecido ao rodar `prisma generate`**: geralmente é bloqueio de rede/firewall corporativo para o domínio `binaries.prisma.sh`. Rode fora dessa rede ou libere o domínio.

**Upload de PDF falha silenciosamente**: confira se a pasta apontada por `UPLOADS_DIR` existe e tem permissão de escrita. O erro tratado mostra "Não foi possível enviar o arquivo. Tente novamente." sem apagar nenhum dado existente.

**Aluno não vê um conteúdo que o administrador acabou de criar**: confira se o status do conteúdo foi mudado para "Publicado". Rascunho e Em revisão ficam invisíveis para o aluno por definição.
