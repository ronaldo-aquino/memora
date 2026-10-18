# Memora — Documentação do projeto

> Documento vivo: descreve o **estado atual** do projeto e é atualizado a cada alteração (ver Regra 6 do [CLAUDE.md](./CLAUDE.md)).
> As regras de como desenvolver ficam no `CLAUDE.md`; aqui fica **o que existe e como funciona**.

Última atualização: 2026-10-18

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Como rodar](#2-como-rodar)
3. [Variáveis de ambiente](#3-variáveis-de-ambiente)
4. [Scripts](#4-scripts)
5. [Stack](#5-stack)
6. [Arquitetura](#6-arquitetura)
7. [Funcionalidades](#7-funcionalidades)
8. [Internacionalização (i18n)](#8-internacionalização-i18n)
9. [Tema (dark mode)](#9-tema-dark-mode)
10. [Backend (Supabase)](#10-backend-supabase)
11. [Analytics (PostHog)](#11-analytics-posthog)
12. [Testes](#12-testes)
13. [Qualidade de código](#13-qualidade-de-código)
14. [Decisões técnicas](#14-decisões-técnicas)
15. [Pendências e próximos passos](#15-pendências-e-próximos-passos)
16. [Histórico de alterações](#16-histórico-de-alterações)

---

## 1. Visão geral

Aplicação web React (SPA) com:

- Interface em **português (Brasil) por padrão**, com opção de inglês (EUA).
- Tema claro, escuro ou do sistema.
- Cadastro (criar conta) com confirmação por e-mail e login com e-mail e senha, via Supabase Auth.
- Roteamento com React Router.
- Analytics de produto via PostHog.
- Dashboard (dados mock por enquanto) dentro do layout do app (barra lateral / navegação inferior).

Desenvolvida com **TDD** e com a lógica isolada dos componentes (ver [Arquitetura](#6-arquitetura)).

### Produto e método de estudo

O Memora é um app de **flashcards com repetição espaçada**: o usuário organiza o conteúdo em baralhos de cards (frente/verso), estuda um pouco por dia e avalia cada resposta (**De novo · Difícil · Bom · Fácil**); o algoritmo decide quando cada card volta.

**Algoritmo de agendamento: FSRS** (Free Spaced Repetition Scheduler) — **implementado** com `ts-fsrs` 5.4.2 (MIT) em `src/lib/scheduling/scheduler.ts`; roda no app (o backend só guardará o estado do card e o histórico).

- Cada card guarda **dificuldade**, **estabilidade** e **recuperabilidade**; a próxima revisão é calculada para atingir uma **meta de retenção** (ex.: 90%).
- Os parâmetros podem ser otimizados com o histórico de cada usuário.
- Parâmetros: padrão do FSRS, meta de retenção 90%, sem _fuzz_ (intervalos determinísticos). Limite de **20 cards novos por dia** (`NEW_CARDS_PER_DAY`).
- **Requisito de dados desde o primeiro dia:** registrar **toda revisão** (card, nota, data/hora, tempo de resposta e **tipo**: revisão oficial, aprendizado ou treino). Sem esse histórico o FSRS não se ajusta ao usuário e as estatísticas do dashboard não existem.

Diretrizes de produto já discutidas (a implementar com as páginas de baralhos, estudo e configurações):

- **Um card = uma informação** (frases curtas, de preferência com contexto); direções diferentes (ex.: inglês → português e português → inglês) são cards diferentes.
- **Poucos baralhos amplos** (um por objetivo) + **etiquetas** para subtemas; "Estudar" mistura todos os baralhos vencidos.
- **Limite de novos cards por dia global** (não por baralho); revisões diárias tendem a ~10× as novas por dia — mostrar essa consequência ao usuário.
- **Nada para revisar:** oferecer aprender mais novas (com aviso da carga futura), treinar os difíceis ou um tema; o **treino livre não altera a agenda**, mas conta para a sequência e o tempo de estudo.
- Futuro: detectar cards duplicados/parecidos, herdar dificuldade de cards semelhantes, sugerir a nota pelo tempo de resposta, previsão de carga e modo prova.

## 2. Como rodar

Pré-requisitos: [Bun](https://bun.sh) (≥ 1.4). Docker apenas se for usar o Supabase local.

No Supabase na nuvem, configure uma vez em **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:5173` (em produção, o domínio real).
- **Redirect URLs:** `http://localhost:5173/welcome` (destino do link de confirmação de e-mail).

E em **Authentication → Sign In / Providers → Email**: deixe **Confirm email** ligado e defina a senha mínima como 8 caracteres com letras e números (mesma regra do app).

```bash
bun install
cp .env.example .env.local   # preencha as variáveis (seção 3)
bun dev                      # http://localhost:5173
```

Para ver o app com dados de demonstração, use `VITE_USE_MOCK_DATA=true` no `.env.local`.

Se as variáveis obrigatórias estiverem ausentes ou inválidas, o app exibe a tela **"Configuração incompleta"** com o detalhe do erro (em vez de uma página em branco).

O Vite só lê o `.env.local` ao iniciar: depois de alterá-lo, reinicie o `bun dev`.

## 3. Variáveis de ambiente

Validadas com Zod em [src/config/env.ts](src/config/env.ts). Tipadas em [src/vite-env.d.ts](src/vite-env.d.ts). Modelo em [.env.example](.env.example).

| Variável                        | Obrigatória | Descrição                                                                                                                                                                                                             |
| ------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | Sim         | URL do projeto, **sem caminho**: `https://<ref>.supabase.co`. URLs com `/rest/v1` são rejeitadas.                                                                                                                     |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Sim         | Publishable key (`sb_publishable_...`) ou a anon key legada. **Nunca** a `service_role`/secret.                                                                                                                       |
| `VITE_PUBLIC_POSTHOG_KEY`       | Não         | Project API key do PostHog (`phc_...`). Vazia = analytics desativado (no-op).                                                                                                                                         |
| `VITE_PUBLIC_POSTHOG_HOST`      | Não         | `https://us.i.posthog.com` (padrão) ou `https://eu.i.posthog.com`.                                                                                                                                                    |
| `VITE_USE_MOCK_DATA`            | Não         | `true` = telas com **dados de demonstração** (mock); `false` ou ausente = **backend real**. Só afeta os dados (dashboard, baralhos, cards, revisões); a autenticação é sempre real. Qualquer outro valor é rejeitado. |

Onde encontrar:

- **Supabase:** botão **Connect** no topo do painel, ou **Project Settings → Data API** (URL) e **Project Settings → API Keys** (chave).
- **PostHog:** **Settings → Project → Project API key**.

## 4. Scripts

| Comando                    | O que faz                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `bun dev`                  | Servidor de desenvolvimento                                                                            |
| `bun run build`            | Typecheck + build de produção em `dist/`                                                               |
| `bun run build:release`    | Build de produção com source maps enviados ao PostHog (error tracking) e apagados do `dist` em seguida |
| `bun run preview`          | Serve o build localmente                                                                               |
| `bun run test`             | Vitest em modo watch (ciclo TDD)                                                                       |
| `bun run test:run`         | Roda a suíte uma vez                                                                                   |
| `bun run test:coverage`    | Cobertura (v8)                                                                                         |
| `bun run typecheck`        | `tsc -b`                                                                                               |
| `bun run lint`             | oxlint                                                                                                 |
| `bun run format`           | Prettier — formata tudo                                                                                |
| `bun run format:check`     | Prettier — só verifica                                                                                 |
| `bun run db:start`         | Sobe o Supabase local (requer Docker)                                                                  |
| `bun run db:stop`          | Para o Supabase local                                                                                  |
| `bun run db:status`        | Mostra URLs e chaves do Supabase local                                                                 |
| `bun run db:migration <n>` | Cria `supabase/migrations/<timestamp>_<n>.sql`                                                         |
| `bun run db:reset`         | Recria o banco local aplicando migrations e seed                                                       |
| `bun run db:types`         | Gera `src/lib/supabase/database.types.ts` a partir do banco                                            |

## 5. Stack

| Área                      | Tecnologia                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Runtime / pacotes         | Bun                                                                                                        |
| Build                     | Vite 8                                                                                                     |
| UI                        | React 19 + TypeScript 6 (strict)                                                                           |
| Estilo                    | Tailwind CSS v4 (tokens em `src/index.css`)                                                                |
| Componentes               | shadcn/ui (preset `radix-nova`), ícones `lucide-react`                                                     |
| Fontes                    | Instrument Sans (texto), Bricolage Grotesque (títulos), Newsreader (serifada) — via `@fontsource-variable` |
| Rotas                     | React Router 7                                                                                             |
| Dados do servidor / cache | TanStack Query (`@tanstack/react-query`)                                                                   |
| Formulários               | react-hook-form + Zod 4                                                                                    |
| i18n                      | i18next + react-i18next                                                                                    |
| Backend                   | Supabase (`@supabase/supabase-js` + Supabase CLI)                                                          |
| Analytics                 | PostHog (`posthog-js`)                                                                                     |
| Testes                    | Vitest 5 + Testing Library + jsdom                                                                         |
| Qualidade                 | oxlint + Prettier (`prettier-plugin-tailwindcss`)                                                          |

## 6. Arquitetura

### Fluxo de dependências

```
main.tsx
  └─ bootstrap(env)                      ← composition root
       ├─ parseEnv()                     ← valida variáveis
       ├─ createSupabaseClient()
       ├─ createAnalytics()              ← PostHog ou no-op
       └─ createServices() → Services { auth, dashboard, decks, analytics }
            └─ <AppProviders services>   ← ServicesContext + SessionProvider + i18n + tema
                 └─ <App> → RouterProvider(appRoutes)
                      └─ página → hook → useServices() → contrato → adapter → SDK
```

- **Páginas** (`features/<feature>/pages/`) chamam o hook e distribuem o estado para componentes de apresentação.
- **Componentes** só renderizam.
- **Hooks** concentram estado e orquestração; acessam o mundo externo só via `useServices()`.
- **Contratos** (`AuthRepository`, `Analytics`) são tipos do próprio app; **adapters** (`supabase-*`, `posthog-*`) são as únicas peças que conhecem os SDKs.
- **Sessão:** `SessionProvider` lê a sessão salva (`getCurrentUser`) e acompanha login/logout (`onAuthChange`); `useSession()` expõe `{ status: 'loading' | 'authenticated' | 'unauthenticated', user }`. `ProtectedRoute` protege rotas.
- Em testes, `createFakeServices({ user })` substitui todos os serviços por `vi.fn()`, com um auth em memória que avisa os ouvintes no login/logout.

### Pastas

```
src/
├── app/                     # shell
│   ├── app.tsx              # RouterProvider
│   ├── router.tsx           # appRoutes (tabela de rotas)
│   ├── bootstrap.ts         # composition root
│   ├── config-error.tsx     # tela de configuração incompleta
│   ├── pages/               # páginas do app: status-page, welcome-page, not-found-page, route-error-page
│   ├── shell/               # layout do app logado: app-shell, app-sidebar, mobile-header, bottom-nav, navigation
│   └── providers.tsx        # BaseProviders (i18n, tema) / AppProviders (+ services)
├── components/
│   ├── ui/                  # shadcn/ui (gerado)
│   ├── app-preferences.tsx  # idioma + tema (páginas sem header)
│   ├── app-toaster.tsx      # avisos flutuantes (sonner) com o tema do app
│   ├── brand-logo.tsx
│   ├── icon-input.tsx       # input com ícone à esquerda (input-group)
│   ├── language-switcher.tsx
│   ├── page-loader.tsx      # carregando em tela cheia
│   ├── password-input.tsx   # input-group com ícone opcional + mostrar/ocultar senha
│   └── theme-toggle.tsx
├── config/
│   ├── env.ts               # validação das variáveis de ambiente
│   └── routes.ts            # ROUTES + deckRoute(id), studyDeckRoute(id)
├── features/
│   └── auth/
│       ├── api/             # auth-repository.ts (contrato) + supabase-auth-repository.ts
│       ├── components/      # auth-layout, auth-showcase, sign-up-form, check-email, password-strength-meter, sign-in-form, sign-in-alert, protected-route...
│       ├── hooks/           # use-sign-up-form.ts, use-sign-in-form.ts, use-sign-out.ts
│       ├── lib/             # password-strength.ts (função pura)
│       ├── pages/           # sign-up-page.tsx, sign-in-page.tsx
│       ├── schemas/         # sign-up-schema.ts, sign-in-schema.ts
│       ├── session/         # SessionProvider, useSession
│       └── index.ts         # API pública
│   └── dashboard/
│       ├── api/             # dashboard-repository.ts (contrato) + mock-dashboard-repository.ts
│       ├── components/      # today-hero, stat-tiles, weekly-activity-card, consistency-card, mastered-card, recent-sessions-card, attention-card, deck-progress-card...
│       ├── hooks/           # use-dashboard-summary.ts
│       ├── lib/             # dashboard-metrics.ts, format.ts (funções puras)
│       └── pages/           # dashboard-page.tsx
│   └── decks/
│       ├── api/             # decks-repository, cards-repository (contratos), mock-library (armazenamento mock compartilhado), mock-decks/cards-repository
│       ├── components/      # deck-form-dialog, create-deck-dialog, delete-deck-dialog, deck-card, deck-table, decks-toolbar, deck-filters, deck-actions-menu...
│       │   ├── editor/      # deck-editor-header, card-list, card-editor-panel, card-preview, delete-card-dialog, side-tag
│       │   └── import/      # bulk-import-panel, import-content/mapping/preview steps, import-summary, import-guide, discard-import-dialog
│       ├── hooks/           # use-decks-page, use-deck-form, use-deck-labels, use-deck-editor, use-card-import
│       ├── lib/             # deck-list.ts, card-import.ts (leitor da importação), import-samples.ts
│       ├── pages/           # decks-page.tsx, deck-editor-page.tsx
│       └── schemas/         # deck-schema.ts, card-schema.ts
│   └── study/
│       ├── components/      # study-header, study-meta, study-card, study-actions, keyboard-hints, pause-overlay, exit-session-dialog, session-complete, study-message
│       ├── hooks/           # use-study-session, use-study-keyboard
│       ├── lib/             # study-session.ts (fila e máquina de estados), study-format.ts (intervalos/durações por idioma)
│       └── pages/           # study-page.tsx, study-launcher-page.tsx
├── i18n/                    # config, resources, locales/, use-language, use-translate-error
├── lib/
│   ├── analytics/           # analytics.ts (contrato + catálogo), posthog-analytics, create-analytics, safe-track
│   ├── errors/app-error.ts  # AppError + toAppError
│   ├── dates.ts             # daysSince()
│   ├── format.ts            # números/datas por idioma (Intl)
│   ├── initials.ts          # getInitials()
│   ├── scheduling/          # scheduler.ts — FSRS (createNewSchedule, previewRatings, applyRating, isDue)
│   ├── supabase/            # client, database.types (gerado), map-supabase-error
│   └── utils.ts             # cn()
├── hooks/                   # use-media-query.ts
├── providers/page-header/   # usePageHeader: título/voltar/ação da barra do topo no mobile
├── providers/theme/         # ThemeProvider, useTheme, funções puras de tema
├── services/                # Services, ServicesContext, useServices, createServices
├── test/                    # setup.ts, render.tsx, fake-services.ts
└── main.tsx
supabase/                    # config.toml (Supabase CLI); migrations/ quando houver
design/                      # protótipo HTML + prints das telas (referência, não é código)
```

### Cache de dados (TanStack Query)

- `QueryClientProvider` em `AppProviders` (o `QueryClient` vem de `createQueryClient`: `staleTime` 5 min, `gcTime` 30 min, 1 nova tentativa; nos testes, sem novas tentativas).
- **Chaves** em `src/lib/query/query-keys.ts`: `['decks', 'list']`, `['decks', 'detail', id]`, `['decks', 'cards', deckId]`, `['dashboard', 'summary']`, `['preferences']`. Ficam em `lib/` (e não numa feature) porque `dashboard` já importa de `decks`.
- **Quem lê do cache:** lista de baralhos, editor (baralho + cards), dashboard e barra lateral (a mesma consulta — antes eram requisições separadas, inclusive na tela de estudo), escolha do baralho em `/study` e preferências.
- **Invalidação:** `invalidateLearningData` marca baralhos, cards e dashboard como desatualizados. Chamada ao salvar um baralho (`useDeckForm`, de qualquer tela), nas alterações do editor e da importação, ao excluir/restaurar baralho, a cada avaliação no estudo (só marca) e ao concluir a sessão.
- **Dados frescos:** a sessão de estudo e o editor depois de uma alteração usam `fetchQuery` com `staleTime: 0` (sempre vão ao servidor e atualizam o cache).
- **Skeleton só sem cache:** lista de baralhos, editor, dashboard, estudo (`StudySkeleton`, também em `/study`) e preferências de estudo. Com cache, a tela aparece na hora e atualiza em segundo plano.
- **Troca de usuário:** `QueryCacheReset` apaga o cache quando o usuário sai ou muda, para ninguém ver dados da conta anterior.
- O editor é recriado quando o id do baralho muda (`key={deckId}`), para não manter o card selecionado de outro baralho.
- Em `bun dev`, o `StrictMode` do React roda os efeitos duas vezes; com o React Query as requisições iguais viram uma só.

### Tratamento de erros

1. O adapter recebe o erro do SDK e chama `mapSupabaseError()` → `AppError` com `code` = chave i18n (`errors.*`).
2. O hook captura com `toAppError(error).code` e guarda como erro do formulário.
3. O componente exibe com `useTranslateError()`. Qualquer texto que não seja chave vira `errors.unexpected` — mensagens cruas do backend nunca chegam ao usuário.

## 7. Funcionalidades

### Rotas ([src/app/router.tsx](src/app/router.tsx))

| Rota                                                      | Página                | Acesso                                         | Observação                                                                                |
| --------------------------------------------------------- | --------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `/`                                                       | Home                  | público                                        | Apresentação do produto e chamada para criar conta; logado, os botões viram "Abrir o app" |
| `/signup`                                                 | Criar conta           | público                                        | Design `design/pages/01-criar-conta`                                                      |
| `/login`                                                  | Login                 | público                                        | Design `design/pages/02-login`                                                            |
| `/welcome`                                                | Boas-vindas           | público                                        | Provisório: destino do link de confirmação de e-mail                                      |
| `/dashboard`                                              | Dashboard             | **protegido**                                  | Design `design/pages/03-dashboard`; dados **mock**                                        |
| `/decks`                                                  | Baralhos              | **protegido**                                  | Design `design/pages/04-decks`; dados **mock**                                            |
| `/decks/:id`                                              | Editor do baralho     | **protegido**                                  | Design `design/pages/05-editor-baralho`; dados **mock**                                   |
| `/study`                                                  | —                     | **protegido**                                  | Abre o baralho com mais pendentes (`/study/:id`) ou mostra "Tudo em dia!"                 |
| `/study/:id` (`?mode=practice` para treino)               | Estudo                | **protegido**, **tela cheia (fora do layout)** | Design `design/pages/06-estudo`; FSRS real, armazenamento mock                            |
| `/settings`                                               | Configurações         | **protegido**                                  | Design `design/pages/07-configuracoes`; preferências **mock**                             |
| `/forgot-password`, `/terms`, `/privacy` e qualquer outra | Página não encontrada | público                                        | Recuperar senha, Termos e Privacidade ainda serão criados                                 |

### Home (`/`, `features/home`)

Página pública de apresentação (sem print no `design/`; segue a identidade das outras telas).

- **Cabeçalho fixo:** logo, links para as seções (Como funciona, Recursos, O método — rolagem suave via `scrollToSection`, que atualiza o `#` da URL e pula a animação com `prefers-reduced-motion`), idioma/tema, **Entrar** e **Criar conta**. Logado, mostra só **Abrir o app** (`/dashboard`).
- **Hero:** "Lembre de tudo o que você estuda.", descrição do método, **Criar conta grátis** e **Já tenho conta**; à direita, uma prévia ilustrativa do card de estudo (frente em inglês, verso em português) com os botões de avaliação, a sequência e a meta do dia (valores de exemplo nas traduções `home.preview.*`).
- **Como funciona:** 3 passos (criar baralhos, estudar alguns minutos, o FSRS agenda).
- **Recursos:** FSRS, importação em lote, progresso, modo treino, atalhos de teclado, celular/tema/idiomas.
- **Por que funciona:** curva do esquecimento com um gráfico ilustrativo em SVG (com × sem revisões).
- **Chamada final** e **rodapé** (Termos de uso, Privacidade, ano atual).
- Não há depoimentos nem números de uso: nada que não seja verdade sobre o produto.

### Criar conta (`/signup`)

- Layout dividido: painel escuro com proposta de valor, benefícios e card de exemplo (≥ 1100px) + coluna do formulário. Abaixo de 1100px só o formulário, com o logo no topo.
- Seletores de idioma e tema no canto superior direito.
- Campos: nome completo, e-mail, senha, confirmar senha (ambos com mostrar/ocultar) e aceite dos Termos de Uso e da Política de Privacidade (links abrem em nova aba).
- Validação (Zod, exibida após o primeiro envio e depois a cada alteração): nome com 2+ caracteres; e-mail obrigatório e válido; senha obrigatória, 8+ caracteres e com número; confirmação obrigatória e igual à senha; termos aceitos.
- Botão "Criar conta" sempre habilitado (exceto durante o envio): com dados inválidos o clique só exibe os erros, sem chamar o Supabase.
- Medidor de força da senha (0–4): +1 por 8+ caracteres, número, maiúsculas e minúsculas, símbolo ou 14+ caracteres. Rótulos: —, Fraca, Razoável, Boa, Forte.
- "As senhas coincidem" quando a confirmação é igual e a senha tem 8+ caracteres.
- Envio: `supabase.auth.signUp` com `full_name` em `user_metadata` e `emailRedirectTo` = `<origem>/welcome`. Durante o envio o botão mostra "Criando sua conta…".
- Sucesso com confirmação de e-mail (padrão): estado **"Verifique seu e-mail"** com o endereço, dica de spam, botão **"Usar outro e-mail"** (volta ao formulário mantendo o nome) e link para login. Se o e-mail já estiver cadastrado, o Supabase responde igual (proteção contra enumeração de contas) e o mesmo estado é exibido.
- Sucesso sem confirmação (se desligada no Supabase): vai para `/welcome`.
- Falha: alerta traduzido acima do botão (ex.: e-mail já cadastrado, senha fraca, limite de tentativas, rede).
- Analytics: `identify(userId)` + `sign_up_succeeded` ou `sign_up_failed`.

### Login (`/login`)

- Mesmo layout do cadastro (painel escuro + formulário), com seletores de idioma e tema.
- Campos: e-mail (ícone de envelope) e senha (ícone de cadeado, mostrar/ocultar). Link **"Esqueceu a senha?"** para `/forgot-password` (página futura).
- Sem "Lembrar de mim": a sessão do Supabase fica salva no navegador até o logout.
- Validação (Zod, após o primeiro envio): e-mail obrigatório e válido; senha obrigatória. **Sem regra de tamanho** — contas antigas podem ter outras senhas.
- Envio: `supabase.auth.signInWithPassword`. Botão mostra "Entrando…".
- Sucesso: `identify(user.id)` + `sign_in_succeeded` e redireciona para a rota protegida que o usuário tentou abrir (`state.from`) ou para `/dashboard`.
- Falha — alerta no topo do formulário:
  - credenciais erradas: "Não foi possível entrar. Esse e-mail e senha não conferem…";
  - **conta não confirmada**: "Confirme seu e-mail." com o endereço e o botão **"Reenviar e-mail de confirmação"** (`supabase.auth.resend`, mesmo redirect para `/welcome`); após reenviar, "Enviamos um novo link para {e-mail}."; falhas do reenvio (ex.: limite de envio) aparecem traduzidas; evento `confirmation_email_resent`;
  - outros erros (rede, limite de tentativas...): título + mensagem traduzida.
- Evento `sign_in_failed` com o código do erro.
- Link "Novo no Memora? Criar conta" para `/signup`.

### Layout do app logado (`src/app/shell/`)

- Envolve as páginas protegidas (dashboard, baralhos e editor). O título da barra do topo no mobile acompanha a página ("Hoje", "Baralhos"); uma página pode trocar título, botão de voltar e ação com `usePageHeader` (o editor mostra o nome do baralho, voltar e Estudar).
- **≥ 1100px:** barra lateral de 252px com logo, menu (Dashboard, Baralhos, Estudar com nº de pendentes, Configurações), **Baralhos recentes** (5, com cor e pendentes), card da sequência e usuário (avatar com iniciais, nome e e-mail → `/settings`).
- **700–1099px:** a mesma barra só com ícones (76px).
- **< 700px:** cabeçalho fixo (logo, "Hoje", avatar → `/settings`) + **navegação inferior** (Início, Baralhos, Estudar em destaque, Conta).
- Sem seletores de idioma/tema e sem "Sair" (ficarão em Configurações).
- Links levam às rotas futuras, que por enquanto mostram "Página não encontrada".

### Dashboard (`/dashboard`)

- **Modo mock:** `createMockDashboardRepository()` (os números do protótipo, com datas relativas a hoje).
- **Modo real:** `createDecksDashboardRepository({ decks })` monta o resumo com `buildDashboardSummary(baralhos, agora)` (`features/dashboard/lib`): baralhos, total de cards, pendentes, domínio, "Precisa de atenção" e progresso vêm do Supabase; as métricas de revisão (revisados hoje, sequência, tempo, atividade semanal, consistência, cards dominados por semana e sessões) começam **zeradas/vazias** até o histórico de revisões existir — nada é inventado. Meta diária padrão das preferências.
- **Reais:** saudação pelo horário (Bom dia/Boa tarde/Boa noite) + primeiro nome do usuário, data de hoje, formatação de números e datas pelo idioma ativo (`Intl`).
- Conteúdo: cabeçalho (data, saudação, botão **Novo baralho**), destaque escuro "Revisões de hoje" (cards pendentes, tempo estimado — 8 s por card —, meta diária com progresso, "Começar revisões de hoje", próximo baralho), 5 indicadores, **Atividade semanal** (barras, Recharts via `chart` do shadcn), **Consistência** (mapa de calor de 18 semanas: a cor de cada dia vem dos cards revisados — 0 = vazio, 1–24, 25–42, 43–64, 65+ —, `getConsistencyLevel`; ao passar o mouse, dica com a data e os cards ou "sem revisões"), **Cards dominados** (linha de 8 semanas), **Sessões recentes** (tabela), **Precisa de atenção** (até 3 baralhos: parados há 7+ dias, ou 15+ pendentes sem estudo hoje, ou domínio < 35%; com motivos e "Revisar") e **Progresso dos baralhos** (6 mais recentes).
- Estados: carregando (skeleton) e erro.
- **Estados vazios:** sem baralhos, o dashboard mostra só as **boas-vindas** ("Crie seu primeiro baralho", 3 passos e **Criar primeiro baralho**, que abre o modal). Sem pendentes, o destaque vira **"Tudo em dia!"** com **Ver baralhos**. Sem sequência, a frase convida a começar ("Revise hoje para começar sua sequência."). Atividade semanal sem revisões, cards dominados sem histórico e sessões vazias mostram uma explicação no lugar do gráfico/tabela (`CardEmptyState`). Plurais do zero: "0 dias", "0 dias seguidos".
- Regras de cálculo em `features/dashboard/lib/dashboard-metrics.ts` e formatos em `lib/format.ts` (funções puras, testadas).

### Criar baralho (modal, `features/decks`)

- Botão **"Novo baralho"** no cabeçalho do dashboard (desktop/tablet) abre o modal "Criar novo baralho" (design do protótipo, **sem categoria**). No mobile o modal vira uma folha inferior.
- Campos: **Nome do baralho** (obrigatório, até 80 caracteres) e **Descrição** (opcional, até 160). Foco inicial no nome.
- Textos: "Criar novo baralho" / "Você vai adicionar os cards logo em seguida." (sem menção a importar). Ações: Cancelar, X (Fechar), clique fora/Esc e **"Criar e adicionar cards"**. Ao reabrir, o formulário volta vazio.
- Envio: `services.decks.createDeck` — **mock em memória** (`createMockDecksRepository`, nada é salvo; some ao recarregar). Sucesso: fecha o modal, aviso "Baralho “{nome}” criado" e evento `deck_created`. Falha: alerta traduzido no modal.
- **Depois de criar, abre o editor do baralho novo** (`/decks/:id`), já em "Novo card", para adicionar cards.
- O botão "Importar" do protótipo foi removido.

### Baralhos (`/decks`)

- **Dados mock:** `createMockDecksRepository()` com os 7 baralhos do protótipo (nomes e descrições em pt-BR), compartilhado com o modal de criação — criar, editar, excluir e desfazer aparecem na hora, mas nada é salvo (some ao recarregar). A barra lateral e o dashboard continuam com o mock do dashboard (não refletem essas mudanças).
- Cabeçalho: "Baralhos", resumo ("7 baralhos · 1.357 cards · 128 pendentes hoje") e **Novo baralho** (desktop). No mobile o título vai para a barra do topo e o novo baralho é um **botão flutuante "+"**. Sem Importar e **sem categoria**.
- Barra: **busca** por nome/descrição (ignora maiúsculas e acentos, com botão de limpar), **ordenação** (`Select` do shadcn: estudados recentemente, mais pendentes, nome A–Z, menos dominados, mais cards) e **grade/lista** (`ToggleGroup`, **só no desktop**; escolha salva em `localStorage` `memora:decks-view`; no mobile sempre cards).
- **Filtros com contador:** Todos, Pendentes hoje, Precisa de atenção (mesma regra do dashboard, `needsAttention`), Dominados (≥ 85%), Não iniciados.
- **Card:** iniciais coloridas, título (link para `/decks/:id`), descrição, nº de cards, selo (pendentes — laranja ≥ 25, azul abaixo; "Em dia"; "Vazio"), barra de domínio, último estudo ("Estudado hoje", "Ontem", "Há N dias", "Há 1 semana", "Há N semanas", "Ainda não estudado") e ação **Estudar** (com pendentes) / **Praticar** (em dia) → `/study/:id`, ou **Adicionar cards** (vazio) → `/decks/:id`.
- **Lista (desktop):** Baralho, Cards, Pendentes, Domínio, Último estudo (≥ 1100px) e ações.
- **Menu ⋯:** Estudar agora, Adicionar cards, **Renomear e editar** (mesmo modal em modo edição: "Editar baralho" / "Salvar alterações") e **Excluir baralho** (confirmação com `AlertDialog` → remove → aviso com **Desfazer**, que restaura na mesma posição).
- Estados: carregando (skeleton), erro, **nenhum baralho** ("Criar seu primeiro baralho") e **nenhum encontrado** ("Limpar busca e filtros").
- Eventos: `deck_created`, `deck_updated`, `deck_deleted`, `deck_restored`.

### Editor do baralho (`/decks/:id`)

- **Dados mock:** `createMockCardsRepository()` e `createMockDecksRepository()` compartilham o mesmo `createMockLibrary()`, então criar/excluir/importar cards atualiza na hora a contagem do baralho (como fará o banco real). O espanhol tem os 10 cards do protótipo com respostas em pt-BR; os outros baralhos têm poucos cards. Nada é salvo.
- Cabeçalho: voltar a "Todos os baralhos" (desktop), iniciais, título, resumo ("420 cards · 38 pendentes · 62% dominado", **sem categoria**), **Editar detalhes** (modal de edição) e **Estudar agora** (`/study/:id`; desabilitado sem cards). No mobile a barra do topo mostra voltar, o nome do baralho e um atalho de estudar.
- Abas (`Tabs` do shadcn): **Cards** (com a contagem) e **Importação em lote**.
- **Aba Cards:**
  - Lista "Todos os cards" ("Mostrando 10 recentes · mais 410 no baralho") e botão **Novo**; abaixo de 1100px a lista vai para baixo do editor.
  - Editor "Card N de M": anterior/próximo, **duplicar** (insere a cópia logo depois) e **excluir** (confirmação; aviso "Card excluído"), com dicas (`Tooltip`).
  - **Frente** (até 300) e **Verso** (até 500) com contador; obrigatórios ("A frente precisa de uma pergunta ou comando" / "O verso precisa de uma resposta").
  - **Salvar alterações** / **Adicionar outro**; em card novo, **Adicionar card** / **Limpar** e a mensagem "Card N adicionado — escreva o próximo".
  - **Salvamento automático** ao trocar de card, quando os valores mudaram e são válidos ("Card anterior salvo").
  - **Prévia ao vivo** com o card virando em 3D (Frente/Verso ou clique), igual ao estudo. Abaixo de 1280px a prévia fica acima dos campos.
  - Cards novos nascem com `state: 'new'` (estado inicial do FSRS).
- **Aba Importação em lote** (a única forma de importar — não há botão "Importar" em outras telas):
  1. Conteúdo: **Colar texto** ("Inserir exemplo") ou **Enviar arquivo** (arrastar/clicar; `.csv`, `.tsv`, `.txt`, até 5 MB; exemplos de CSV/TSV).
  2. Mapear colunas: separador (automático, `;`, `,`, Tab), "a primeira linha tem os nomes das colunas", coluna da frente e do verso com exemplo e **inverter**; aviso se forem a mesma coluna.
  3. Prévia linha a linha (até 50) com filtro Todas/Problemas: ✅ Pronta, ⚠️ "Coluna extra ignorada" (importada), ❌ "Sem separador", "Frente vazia", "Verso vazio" (ignoradas).
  - Resumo lateral: total importável, válidas/com avisos/malformadas, **Importar N cards** e **Cancelar** (pede confirmação se houver conteúdo). Guia de formatos.
  - Leitura: linhas vazias e começando com `#` são ignoradas; CSV respeita aspas e `""`. Regras em `lib/card-import.ts`.
  - Ao importar: aviso "N cards importados · M ignorados", volta para a aba Cards no primeiro card importado.
- Baralho inexistente: "Baralho não encontrado" + "Voltar aos baralhos".
- Eventos: `card_created`, `card_updated`, `card_duplicated`, `card_deleted`, `cards_imported` (`count`, `skipped`, `source`).

### Estudo (`/study/:id`)

- **Sempre de um baralho.** Os atalhos gerais (Estudar no menu, "Começar revisões de hoje") passam por `/study`, que abre o baralho com mais pendentes.
- Tela cheia: sair (X), título, "Card N de M · tempo" (cronômetro no formato do idioma), pausar e barra de progresso. Placar: restantes e contagem de De novo/Difícil/Bom/Fácil.
- **Card que vira** (Pergunta → Resposta com a pergunta acima); tocar no card ou **Mostrar resposta** revela.
- **Avaliação:** De novo, Difícil, Bom, Fácil com o **próximo intervalo calculado pelo FSRS** ("1 min", "10 min", "8 dias" — unidades do `Intl` no idioma ativo). No mobile, grade 2×2; no desktop, linha com as teclas.
- **"De novo"** recoloca o card no fim da sessão (uma vez).
- Cada avaliação: aplica o FSRS ao card (`applyRating`) e grava a revisão (`cards.saveReview`: nota, tipo `review`/`learning`/`practice`, data, duração).
- **Fila** (`buildQueue`): cards vencidos (por data) + novos até 20 por dia. **Modo treino** (`?mode=practice`, botão "Praticar"): todos os cards, intervalos não exibidos e **agenda não alterada** (só registra o treino).
- **Atalhos (desktop):** Espaço/Enter revela, 1–4 avaliam (Enter = Bom), P pausa, Esc sai. Desligados enquanto um diálogo está aberto.
- **Pausa:** para o cronômetro ("Sessão pausada — o cronômetro parou em 01:51"), com Retomar.
- **Sair:** sem revisões, volta direto; com revisões, confirmação "Encerrar a sessão antes?" (pausa automática) → aviso "Sessão salva · N cards revisados".
- **Sessão concluída:** frase conforme o acerto (≥ 85% boa memória; abaixo, "os que você errou voltam antes"; treino tem frase própria), cards revisados, acerto, tempo gasto, barra "Como você avaliou" com tempo por card, sequência (mock do dashboard) e pendentes restantes, **Continuar estudando** (nova sessão do mesmo baralho) e **Voltar ao dashboard**. No mobile os botões ficam empilhados (primário em cima), com o padrão de 52px do app.
- **Tudo em dia!** (sem vencidos): Praticar este baralho / Voltar ao dashboard. Baralho sem cards: "Adicionar cards".
- **Salvar avaliação:** cada nota vai para o banco na hora (`saveReview`). Se falhar, aparece "Não foi possível salvar esta avaliação." com o motivo traduzido e a sessão continua até a conclusão.
- Eventos: `study_session_started`, `study_session_completed`, `study_session_ended_early`.

### Configurações (`/settings`)

Aberta pelo usuário (barra lateral e avatar do topo no mobile) e pelo item "Configurações"/"Conta". Design `design/pages/07-configuracoes` (só desktop; o mobile segue o padrão do app: título na barra do topo, cards empilhados, campos de 46px e botões de 52px em largura total).

- **Perfil:** avatar com iniciais, **Nome** editável (salvo em `user_metadata.full_name` via `auth.updateProfile`) e **E-mail** preenchido e desabilitado. "Salvar perfil" só fica ativo com alteração; aviso "Perfil salvo"; erros traduzidos.
- **Aparência:** **Idioma** (pt-BR/en-US) e **Tema** (claro/escuro/sistema) com o `Select` do shadcn.
- **Preferências de estudo** (salvas ao sair do campo ou ao trocar o switch):
  - **Novos cards por dia** (padrão 20, 0–999) → limite de novos na sessão de estudo;
  - **Meta diária de revisões** (padrão 80, 1–999) → meta do dashboard e da barra lateral;
  - **Mostrar os próximos intervalos** → intervalos nos botões de avaliação;
  - **Animação de virar o card** → desligada, a resposta aparece na hora.
  - Se as preferências não carregarem, a seção mostra "Não foi possível carregar suas preferências." e fica desabilitada (o app usa os padrões). Se salvar falhar, aparece "Não foi possível salvar a preferência." com o motivo, e o switch volta ao valor anterior.
- **Conta:** **Sair** com confirmação ("Sair do Memora?") → `/login`.
- Fora do escopo por decisão de produto: lembrete diário (sem notificações) e "Dados de exemplo" (substituído por `VITE_USE_MOCK_DATA`).
- Preferências: `PreferencesRepository` (`getPreferences`, `updatePreferences`) + `PreferencesProvider`/`usePreferences` (`features/settings`, em cache do React Query) e `useStudyPreferences` (salvar + aviso de erro + evento). No modo real ficam na tabela `user_preferences` (valem em todos os aparelhos); no mock, no `localStorage` (`memora:preferences`). **Idioma e tema** continuam no navegador, por aparelho.
- Eventos: `profile_updated`, `preferences_updated`.

### Sessão e rotas protegidas

- `SessionProvider` (dentro de `AppProviders`) começa em `loading`, restaura a sessão salva e reage a login/logout.
- `ProtectedRoute`: enquanto carrega mostra `PageLoader`; sem sessão redireciona para `/login` guardando a rota de origem em `state.from`; com sessão renderiza a página.
- `useSignOut()`: `auth.signOut()` → `analytics.reset()` → `/login`.
- Ainda não implementado: redirecionar quem já está logado para fora de `/login` e `/signup`.

### Páginas de status (`app/pages/`)

- **Boas-vindas** (`/welcome`): "E-mail confirmado!" — placeholder até o dashboard.
- **Não encontrada** (`*`): mensagem traduzida + botão "Voltar ao início".
- **Erro inesperado** (`errorElement` da rota raiz, que envolve todas as rotas): "Algo deu errado" com **Recarregar a página** e **Voltar ao início**. O erro é enviado ao error tracking pelo hook `useReportError` (uma vez por erro).

### Seletor de idioma (`components/language-switcher.tsx`)

Dropdown com pt-BR e en-US. A escolha é salva em `localStorage` (`memora:language`).

### Seletor de tema (`components/theme-toggle.tsx`)

Dropdown com Claro, Escuro e Sistema. Salvo em `localStorage` (`memora:theme`).

### Design de referência (`design/`)

- `design/prototype/`: protótipo HTML geral (pasta completa).
- `design/pages/<ordem>-<pagina>/`: uma pasta por página com os prints (`desktop.png`, `mobile.png`, estados...) e um `notes.md` opcional.
- `design/README.md`: índice das páginas com feature/rota e status de implementação.
- As páginas são desenvolvidas uma por vez, na ordem das pastas.
- Ignorado pelo Prettier; não é importado pelo app.

### Tela de configuração incompleta (`app/config-error.tsx`)

Exibida quando `parseEnv` falha; mostra a explicação traduzida e o detalhe técnico.

## 8. Internacionalização (i18n)

- Idiomas: **`pt-BR` (padrão)** e `en-US` — [src/i18n/config.ts](src/i18n/config.ts).
- **O app sempre abre em pt-BR.** O idioma do navegador **não** é detectado; só a escolha explícita do usuário (salva em `localStorage`) troca o idioma.
- Traduções: `src/i18n/locales/<idioma>/common.json`. Grupos de chaves atuais: `app`, `theme`, `language`, `authShowcase`, `signUp`, `signIn`, `password`, `validation`, `errors`, `welcome`, `notFound`, `configError`.
- **Zero no plural:** em pt-BR as regras CLDR tratam 0 como singular ("0 card"); contagens que podem ser zero têm a variante `_zero` ("0 cards"). Teste em `src/i18n/plurals.test.ts`.
- Textos com links/negrito usam o componente `<Trans>` (ex.: `signUp.terms`, `signUp.checkEmail.description`).
- Chaves tipadas a partir do pt-BR ([i18next.d.ts](src/i18n/i18next.d.ts)).
- O teste [locales.test.ts](src/i18n/locales.test.ts) garante que todos os idiomas têm as mesmas chaves e nenhuma tradução vazia.
- `<html lang>` acompanha o idioma ativo.

## 9. Tema (dark mode)

- `ThemeProvider` aplica a classe `light`/`dark` e `color-scheme` no `<html>`.
- `system` segue `prefers-color-scheme` e reage a mudanças do sistema operacional.
- Cores definidas como variáveis CSS em `:root` e `.dark` ([src/index.css](src/index.css)); componentes usam só tokens semânticos (`bg-background`, `text-foreground`, ...).
- **Paleta do design** (`design/prototype/.../app.css`) aplicada aos tokens do shadcn: primária `#3346D3`, fundo `#F4F4F1`, superfície `#FFFFFF`, texto `#16171A`, muted `#62666F`, bordas `#E3E3DE`/`#D2D2CC`, erro `#B42318`, sucesso `#17784A`. Raio base 10px.
- **Dark mode** não existe no design: a paleta escura foi derivada (fundo `#0F1013`, superfície `#15161A`, primária `#7583EC` com texto escuro).
- Mapa de calor: no tema claro, mais cards = azul mais escuro; no **dark mode, mais cards = azul mais claro/brilhante** (contraste com o fundo escuro), e a legenda "Menos → Mais" acompanha.
- Gráficos: `--chart-1` (barras) e `--chart-2` (destaque/linha); mapa de calor: `heat-0..4`; `warning-soft` para avisos.
- Tokens próprios do Memora: `success`/`success-soft`, `warning`, `destructive-soft`, `brand-soft`, `strength-1..4`/`strength-empty` (medidor de senha), `showcase-*` (painel sempre escuro do auth e card de exemplo) e `rating-again|hard|good|easy` (+`-soft`) para as avaliações de cartões.
- Fontes: `font-sans` (Instrument Sans), `font-heading` (Bricolage Grotesque), `font-serif` (Newsreader).
- Cursor: regra global (fora das camadas do Tailwind) em `src/index.css` dá `cursor: pointer` a botões, `[role=button]` e itens de menu/opções (`menuitem`, `menuitemradio`, `menuitemcheckbox`, `option`) habilitados — vence o `cursor-default` dos itens do shadcn.

## 10. Backend (Supabase)

- **Projeto:** Supabase na nuvem (o Supabase local não está em uso porque o Docker não está instalado).
- **Auth:** e-mail e senha, com **confirmação de e-mail obrigatória**. Nome completo salvo em `user_metadata.full_name` (ainda sem tabela de perfis).
- **Modelo de card (já pronto para o banco):** `id`, `deckId`, `front`, `back`, `createdAt` e `schedule` (estado FSRS: `state`, `due`, `stability`, `difficulty`, `scheduledDays`, `learningSteps`, `reps`, `lapses`, `lastReview`). **Histórico de revisões:** `cardId`, `deckId`, `rating`, `kind` (`review`/`learning`/`practice`), `reviewedAt`, `durationMs`, `scheduledDays`.
- **Modo dos dados (`VITE_USE_MOCK_DATA`):** `createServices` escolhe, para cada repositório de dados, a implementação **mock** ou a **real**. Hoje no modo real: auth; **baralhos** — listar, criar e abrir, com contagens e último estudo reais; **cards** — listar, adicionar, importar, editar, duplicar e excluir; **estudo** — cada avaliação é salva (`save_review`); **dashboard** — a partir dos baralhos, com as métricas de revisão vazias; **preferências de estudo**. Ainda indisponíveis (recusam com `errors.backendUnavailable`, "Esta parte do app ainda não está conectada ao servidor."): editar, excluir e restaurar baralho.
- **Tabelas:**

| Tabela             | Colunas                                                                                                                                                                                                                                                                                                                                                              | Regras                                                                                                                                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `decks`            | `id` (uuid), `user_id` (padrão `auth.uid()`, FK `auth.users`, `on delete cascade`), `title` (1–80, sem contar espaços nas pontas), `description` (até 160, padrão `''`), `color` (hex; padrão sorteado da paleta dos baralhos), `last_studied_at` (data da última revisão, mantida pela função `save_review`), `created_at`, `updated_at` (trigger `set_updated_at`) | **RLS:** o usuário logado só vê, cria, edita e exclui os próprios baralhos (`auth.uid() = user_id` em todas as policies, inclusive no `with check` do update, que impede trocar o dono). O app nunca envia `user_id`. Índice `(user_id, created_at desc)`. Migration `20261018132759_create_decks.sql` |
| `cards`            | `id`, `user_id` (padrão `auth.uid()`), `deck_id` (FK `decks`, `on delete cascade`), `front` (1–300), `back` (1–500), estado FSRS (`state` new/learning/review/relearning, `due`, `stability`, `difficulty`, `scheduled_days`, `learning_steps`, `reps`, `lapses`, `last_review`), `created_at`, `updated_at` (trigger)                                               | **RLS:** o usuário só vê/edita/exclui os próprios cards e só **adiciona ou move cards para baralhos que são dele** (`exists` no `decks` com `user_id = auth.uid()` no `with check`). Índices `(deck_id, created_at)` e `(user_id, due)`. Migration `20261018135043_create_cards.sql`                   |
| `reviews`          | `id`, `user_id` (padrão `auth.uid()`), `card_id` (FK `cards`), `deck_id` (FK `decks`), `rating` (again/hard/good/easy), `kind` (review/learning/practice), `reviewed_at`, `duration_ms`, `scheduled_days`, `created_at`                                                                                                                                              | **Histórico imutável:** o usuário só lê e registra revisões de **cards dele** (o `deck_id` precisa ser o do card); sem policies de update/delete. Índices `(user_id, reviewed_at desc)`, `(deck_id, reviewed_at)`, `(card_id)`. Migration `20261018143426_create_reviews.sql`                          |
| `user_preferences` | `user_id` (PK, padrão `auth.uid()`), `new_cards_per_day` (0–999, padrão 20), `daily_goal` (1–999, padrão 80), `show_intervals`, `flip_animation` (padrão `true`), `created_at`, `updated_at` (trigger)                                                                                                                                                               | **RLS:** cada usuário só lê, cria e altera a própria linha. Sem linha = padrões. O app grava só o campo alterado com `upsert` (`on conflict user_id`): a primeira alteração cria a linha. Migration `20261018144133_create_user_preferences.sql`                                                       |

- **RLS verificado no banco real (2026-10-18):** sem login, `select` volta vazio e `insert` é recusado (`42501`), mesmo com `user_id` forjado; logado, o dono é preenchido sozinho, criar para outro usuário e trocar o dono são recusados e baralhos de outros não aparecem (teste em transação desfeita). **Cards:** o dono adiciona cards no próprio baralho; outro usuário não adiciona nem lê cards desse baralho; mover um card para baralho que não é seu é recusado.
- **Função `save_review`** (`security invoker`, só para `authenticated`; visitantes recebem `permission denied`): numa única transação grava a revisão em `reviews`, atualiza o estado FSRS do card (exceto em `practice`, que só registra, guardando o intervalo atual) e avança `decks.last_studied_at`. Card de outro usuário → `card not found` (o RLS esconde o card).
- **RLS das preferências verificado no banco real:** a primeira alteração cria a linha com os padrões e as seguintes mudam só o campo enviado; valor fora da faixa é recusado; outro usuário não cria, lê nem altera as preferências de ninguém.
- **RLS das revisões verificado no banco real:** o dono revisa (card, revisão e "último estudo" atualizados juntos); treino registra sem mudar a agenda; outro usuário não chama a função para o card, não insere revisão direto nem lê revisões; revisões não podem ser editadas.
- **Contagens dos baralhos (uma consulta):** `card_count:cards(count)`, `due_count:cards(count)` filtrado por `due <= agora` e `mastered_count:cards(count)` filtrado por `state = review` e `scheduled_days >= 21`; `mastery` = dominados ÷ total. `lastStudiedAt` vem de `decks.last_studied_at`.
- **Cards novos** nascem com `createNewSchedule` no app (o banco só guarda o estado). A importação em lote grava todos num único insert, com `created_at` crescente de 1 ms para manter a ordem do arquivo.
- **Aplicar migrations e gerar tipos sem Docker** (conexão direta com o banco; a senha nunca vai para variáveis `VITE_*`):

```bash
bunx supabase db push --db-url "postgresql://postgres:<senha-url-encoded>@db.<ref>.supabase.co:5432/postgres"
bunx supabase gen types typescript --db-url "<mesma url>" --schema public > src/lib/supabase/database.types.ts
bun run format
```

- **Repositórios:**

| Serviço       | Contrato                | Adapter                                                                                                                                                                                                                                                                           | Métodos                                                                                                            |
| ------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `auth`        | `AuthRepository`        | `features/auth/api/supabase-auth-repository.ts`                                                                                                                                                                                                                                   | `signInWithPassword`, `signUp`, `signOut`, `getCurrentUser`, `onAuthChange`, `resendConfirmation`, `updateProfile` |
| `preferences` | `PreferencesRepository` | `features/settings/api/supabase-preferences-repository.ts` (real) · `mock-preferences-repository.ts` (**mock**, `localStorage`)                                                                                                                                                   | `getPreferences`, `updatePreferences`                                                                              |
| `dashboard`   | `DashboardRepository`   | `features/dashboard/api/decks-dashboard-repository.ts` (real: a partir dos baralhos do Supabase; métricas de revisão vazias) · `mock-dashboard-repository.ts` (**mock**)                                                                                                          | `getSummary`                                                                                                       |
| `decks`       | `DecksRepository`       | `features/decks/api/supabase-decks-repository.ts` (real: `listDecks` — mais novos primeiro —, `createDeck`, `getDeck`, com `cardCount`, `dueCount` e `mastery` contados no banco; demais métodos recusam com `errors.backendUnavailable`) · `mock-decks-repository.ts` (**mock**) | `listDecks`, `getDeck`, `createDeck`, `updateDeck`, `deleteDeck`, `restoreDeck`                                    |
| `cards`       | `CardsRepository`       | `features/decks/api/supabase-cards-repository.ts` (real: `listCards`, `createCard`, `importCards`, `saveReview` — via `rpc('save_review')` —, `listReviews`, `updateCard`, `duplicateCard`, `deleteCard` — todos os métodos) · `mock-cards-repository.ts` (**mock**)              | `listCards`, `createCard`, `updateCard`, `duplicateCard`, `deleteCard`, `importCards`, `saveReview`, `listReviews` |

- **Erros mapeados** ([map-supabase-error.ts](src/lib/supabase/map-supabase-error.ts)):

| Origem                                                                  | `AppError.code`                 |
| ----------------------------------------------------------------------- | ------------------------------- |
| `invalid_credentials`                                                   | `errors.invalidCredentials`     |
| `email_not_confirmed`                                                   | `errors.emailNotConfirmed`      |
| `user_already_exists`, `email_exists`                                   | `errors.emailAlreadyRegistered` |
| `weak_password`                                                         | `errors.weakPassword`           |
| `over_request_rate_limit`, `over_email_send_rate_limit`, HTTP 429       | `errors.rateLimited`            |
| `AuthRetryableFetchError` ou mensagem `Failed to fetch` (falha de rede) | `errors.network`                |
| `42501` (recusado pelo RLS / sem permissão)                             | `errors.forbidden`              |
| Qualquer outro                                                          | `errors.unexpected`             |

- `supabase/config.toml` (Supabase local): `site_url` = `http://127.0.0.1:5173`, redirect para `/welcome`, `enable_confirmations = true`, senha mínima 8 com `letters_digits`.

## 11. Analytics (PostHog)

- Inicializado em [posthog-analytics.ts](src/lib/analytics/posthog-analytics.ts) com `defaults: '2026-08-30'` (pageviews e autocapture automáticos).
- Sem `VITE_PUBLIC_POSTHOG_KEY`, usa implementação no-op.
- Toda chamada passa por `safeTrack()` — falhas de analytics nunca quebram o fluxo.
- Usuário identificado apenas pelo id; nenhum dado pessoal em eventos.

**Error tracking:**

- `capture_exceptions: true` no `posthog.init`: erros não tratados (`window.onerror`) e promessas rejeitadas sem `catch` são enviados automaticamente como `$exception`.
- Erros de render dentro das rotas são capturados pelo React Router (não chegam ao `window`); a página `RouteErrorPage` os envia com `analytics.captureException(error, { source: 'route' })`.
- `captureException` faz parte do contrato `Analytics` (no-op sem chave; `vi.fn()` nos testes). `ErrorSource` lista as origens aceitas.
- Erros esperados (`AppError`, como credencial inválida ou falta de rede) **não** vão para o error tracking: viram mensagens traduzidas e, quando relevante, eventos com o código `errors.*`.
- Os erros aparecem no PostHog em **Error tracking** (o produto precisa estar habilitado no projeto).
- **Source maps:** `bun run build:release` gera o build com source maps (`vite build --sourcemap`), injeta os IDs de chunk e envia os mapas com o `@posthog/cli` (`sourcemap process --release-name memora`, versão tirada do git) e apaga os `.map` e os comentários `sourceMappingURL` do `dist` (`--delete-after`) — o código-fonte não vai para o ar. Precisa de `POSTHOG_CLI_API_KEY` (chave pessoal, secreta, escopo de error tracking), `POSTHOG_CLI_PROJECT_ID` e `POSTHOG_CLI_HOST` no ambiente (secrets do CI ou shell; o Bun também lê do `.env.local`). Sem elas, o comando falha. O `bun run build` comum continua sem source maps.

**Catálogo de eventos** ([analytics.ts](src/lib/analytics/analytics.ts)):

| Evento                                                               | Propriedades                                       | Quando                                                            |
| -------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| `sign_in_succeeded`                                                  | —                                                  | Login realizado com sucesso                                       |
| `sign_in_failed`                                                     | `reason` (`errors.*`)                              | Login rejeitado ou com falha                                      |
| `sign_up_succeeded`                                                  | `needs_email_confirmation` (boolean)               | Conta criada                                                      |
| `sign_up_failed`                                                     | `reason` (`errors.*`)                              | Cadastro rejeitado ou com falha                                   |
| `confirmation_email_resent`                                          | —                                                  | Reenvio do e-mail de confirmação a partir do login                |
| `deck_created`                                                       | —                                                  | Baralho criado pelo modal (sem o nome, que é conteúdo do usuário) |
| `deck_updated`                                                       | —                                                  | Baralho renomeado/editado                                         |
| `deck_deleted`                                                       | —                                                  | Baralho excluído                                                  |
| `deck_restored`                                                      | —                                                  | Exclusão desfeita                                                 |
| `card_created` / `card_updated` / `card_duplicated` / `card_deleted` | —                                                  | Ações no editor de cards                                          |
| `cards_imported`                                                     | `count`, `skipped`, `source` (`paste`/`file`)      | Importação em lote concluída                                      |
| `study_session_started`                                              | `mode`, `cards`                                    | Sessão de estudo iniciada                                         |
| `study_session_completed`                                            | `mode`, `reviewed`, `accuracy`, `duration_seconds` | Sessão concluída                                                  |
| `study_session_ended_early`                                          | `mode`, `reviewed`                                 | Sessão encerrada antes do fim                                     |
| `profile_updated`                                                    | —                                                  | Nome do perfil salvo                                              |
| `preferences_updated`                                                | `field`                                            | Preferência de estudo alterada                                    |

## 12. Testes

- Vitest + Testing Library em jsdom; testes ao lado dos arquivos (`*.test.ts(x)`).
- [src/test/setup.ts](src/test/setup.ts): jest-dom, polyfills (matchMedia, pointer capture, ResizeObserver), limpa `localStorage` e fixa pt-BR antes de cada teste.
- [src/test/render.tsx](src/test/render.tsx): `renderWithProviders(ui, { services, route })` e `createWrapper({ services, route })` para `renderHook`; ambos incluem um `MemoryRouter`.
- Datas fixas nos testes com `vi.useFakeTimers({ toFake: ['Date'] })` + `vi.setSystemTime(...)` (não interfere no `userEvent`).
- `createWrapper`/`renderWithProviders` aceitam `route` como string ou `{ pathname, state }`; `createFakeServices({ user: FAKE_USER })` simula usuário logado.
- Rotas completas são testadas com `createMemoryRouter(appRoutes)` ([app.test.tsx](src/app/app.test.tsx)).
- [no-comments.test.ts](src/test/no-comments.test.ts) falha se houver comentário em `src/` (exceto `components/ui`, `database.types.ts` e diretivas `/// <reference>`).
- [src/test/fake-services.ts](src/test/fake-services.ts): `createFakeServices()` — nenhum teste acessa rede, Supabase ou PostHog.
- Situação atual: **340 testes** passando.

## 13. Qualidade de código

- **oxlint** ([.oxlintrc.json](.oxlintrc.json)); ignora `src/components/ui`, `src/test`, `database.types.ts` e `design/`.
- **Prettier** ([.prettierrc.json](.prettierrc.json)): aspas simples, sem ponto e vírgula, vírgula final, 120 colunas, ordenação de classes Tailwind.
- VS Code: formatar ao salvar ([.vscode/settings.json](.vscode/settings.json)) e extensões recomendadas.
- Para concluir qualquer tarefa: `test:run`, `typecheck`, `lint` e `format:check` passando.

## 14. Decisões técnicas

| Decisão                                                                                  | Motivo                                                                                                                                                 |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Contratos + adapters para Supabase e PostHog, injetados via `useServices()`              | Hooks testáveis sem rede; troca de fornecedor sem tocar na UI                                                                                          |
| Mensagens de erro (Zod e backend) são chaves i18n                                        | Schemas puros e erros que mudam de idioma junto com a UI                                                                                               |
| Sem detecção de idioma do navegador                                                      | Português é o idioma padrão do produto                                                                                                                 |
| PostHog configurado manualmente (sem wizard)                                             | O wizard edita `main.tsx` fora da arquitetura                                                                                                          |
| `bootstrap()` não lança exceção                                                          | Config inválida mostra tela de erro em vez de página em branco                                                                                         |
| Analytics no-op sem chave                                                                | Dev e testes não enviam eventos por acidente                                                                                                           |
| Prettier (em vez de oxfmt)                                                               | Mais maduro e com plugin oficial de ordenação de classes Tailwind                                                                                      |
| Confirmação de e-mail obrigatória no cadastro                                            | Mais seguro; evita contas com e-mail falso                                                                                                             |
| E-mail já cadastrado mostra o mesmo "Verifique seu e-mail"                               | Comportamento do Supabase contra enumeração de contas                                                                                                  |
| Nome em `user_metadata` (sem tabela de perfis por enquanto)                              | Suficiente para o cadastro; tabela vem quando houver mais dados de perfil                                                                              |
| React Router 7 com `ROUTES` centralizado                                                 | Padrão de mercado; URLs nunca escritas à mão                                                                                                           |
| Sem comentários no código; explicações no `DOC.md` e comportamento garantido por testes  | Comentários desatualizam; documentação e testes são a fonte da verdade                                                                                 |
| Sem "Lembrar de mim" no login                                                            | Decisão de produto; limitar a duração da sessão no servidor é recurso do plano Pro do Supabase                                                         |
| Sessão via `SessionProvider` + `ProtectedRoute`                                          | Uma fonte da verdade para quem está logado; rotas protegidas declaradas no router                                                                      |
| Login sem regra de tamanho de senha                                                      | Contas existentes podem ter senhas de outras regras; a regra vale só no cadastro                                                                       |
| Dashboard com `DashboardRepository` mock injetado                                        | Os dados dependem de páginas futuras; a UI já fica pronta e testada, e só a implementação será trocada                                                 |
| Layout do app próprio (sem o `sidebar` do shadcn)                                        | O design tem 3 modos (lateral, só ícones, navegação inferior); o `sidebar` do shadcn vira painel lateral no mobile                                     |
| Gráficos com o `chart` do shadcn (Recharts) e mapa de calor em CSS grid                  | Componentes shadcn quando existem; o shadcn não tem mapa de calor                                                                                      |
| Criar baralho com repositório mock                                                       | Pedido de produto: a persistência virá com a página de baralhos                                                                                        |
| Modal responsivo com o `dialog` do shadcn (folha inferior no mobile via classes)         | Um único componente; sem dependência extra de drawer                                                                                                   |
| Avisos flutuantes com `sonner` + `AppToaster` próprio                                    | O `sonner` do shadcn depende de `next-themes`; o nosso usa o `ThemeProvider` do app                                                                    |
| Cor do mapa de calor calculada a partir dos cards do dia                                 | Uma fonte da verdade: o dado guarda só a quantidade, e a cor nunca pode contradizer o número                                                           |
| No dark mode, maior intensidade = tom mais claro                                         | Padrão de mapas de calor em fundo escuro (ex.: GitHub): o valor máximo precisa se destacar do fundo                                                    |
| **FSRS** como algoritmo de repetição espaçada                                            | Mais preciso que SM-2/Leitner, meta de retenção configurável e otimização pelo histórico do usuário; padrão atual do Anki                              |
| Lista de baralhos só no desktop                                                          | Pedido de produto: no mobile os cards funcionam melhor                                                                                                 |
| Regra "precisa de atenção" única (`needsAttention` em `features/decks`)                  | Dashboard e Baralhos mostram a mesma coisa                                                                                                             |
| Formatos de número/data em `src/lib/format.ts`                                           | Usados por mais de uma feature (features só se importam pelo `index.ts`)                                                                               |
| Mocks de baralhos e cards com armazenamento compartilhado (`createMockLibrary`)          | Contagens do baralho acompanham os cards, como no banco real                                                                                           |
| Importação só dentro do editor do baralho                                                | Pedido de produto; a importação sempre tem um baralho de destino                                                                                       |
| Leitor de importação próprio (`card-import.ts`)                                          | Regras simples e testadas (detecção de separador, aspas do CSV, classificação de linhas) sem dependência extra                                         |
| `usePageHeader` para a barra do topo no mobile                                           | Páginas como o editor precisam de título dinâmico, voltar e ação, sem o layout conhecer cada página                                                    |
| FSRS implementado antes do backend (`src/lib/scheduling`)                                | O cálculo é uma função pura que roda no app; o backend só guarda estado e histórico — evita refazer a tela de estudo e as tabelas                      |
| Estudo sempre de um baralho; `/study` escolhe o de mais pendentes                        | Pedido de produto                                                                                                                                      |
| Treino (`?mode=practice`) não altera a agenda                                            | Treinar várias vezes não pode "ensinar" ao FSRS que o card é fácil                                                                                     |
| Formatos de tempo com `Intl.NumberFormat` (unidades) e `Intl.DurationFormat`             | Seguem o idioma ativo sem textos fixos                                                                                                                 |
| `VITE_USE_MOCK_DATA` escolhe mock ou real por repositório                                | Permite desenvolver e demonstrar sem backend e integrar uma parte de cada vez; padrão `false` para nunca subir dados falsos em produção                |
| Paleta escura derivada da clara                                                          | O design só tem tema claro                                                                                                                             |
| Preferências com repositório próprio (mock em `localStorage`)                            | Mesmo fluxo dos outros dados: a UI e o estudo já usam as preferências; a tabela no Supabase entra na integração                                        |
| Sem lembrete diário nem "Dados de exemplo" nas Configurações                             | Pedido de produto (sem notificações); `VITE_USE_MOCK_DATA` já cobre os dados de exemplo                                                                |
| Error tracking configurado à mão (sem `npx @posthog/wizard error-tracking`)              | O wizard edita `main.tsx` fora da arquitetura; a captura fica no adapter e no contrato `Analytics`                                                     |
| Rolagem suave da home em JavaScript (`scrollIntoView`), não com `scroll-behavior` global | Não afeta a rolagem das outras páginas e respeita `prefers-reduced-motion`                                                                             |
| Home pública em `/` (antes redirecionava para o cadastro)                                | Explica o produto antes de pedir a conta; logado, a home leva ao app em vez de redirecionar                                                            |
| Dono do baralho definido pelo banco (`user_id default auth.uid()` + RLS)                 | O app não consegue criar baralho para outra pessoa, nem com requisição forjada                                                                         |
| Cor do baralho sorteada pelo banco (padrão da coluna `color`)                            | O insert só envia título e descrição; a paleta fica junto da regra que a valida                                                                        |
| Contagens do baralho real calculadas no banco por contagens embutidas do PostgREST       | Uma consulta por lista, sem view nem função extra; `lastStudiedAt` espera a tabela de revisões                                                         |
| TanStack Query para dados do servidor                                                    | Cache entre páginas, requisições duplicadas unificadas e invalidação após alterações; os repositórios e os testes com serviços falsos continuam iguais |
| `staleTime` de 5 minutos                                                                 | Os dados só mudam pelas ações do próprio usuário, que invalidam o cache; evita requisições a cada navegação sem deixar dados velhos                    |
| Página de não encontrada para `/terms` e `/privacy`                                      | Links mantidos até as páginas existirem, sem tela em branco nem texto fixo em inglês                                                                   |

## 15. Pendências e próximos passos

**Backend**

- [ ] Editar, excluir e restaurar baralho no Supabase (hoje recusam com `errors.backendUnavailable`). É o que falta da integração; `createUnavailableRepository` não é mais usado por nenhum serviço.
- [ ] Dashboard: calcular as métricas de revisão a partir da tabela `reviews` (revisados hoje, sequência e recorde, tempo de estudo, atividade semanal, consistência, cards dominados por semana, sessões recentes). Também alimentam a barra lateral e a tela de conclusão do estudo.
- [ ] Otimizar os parâmetros do FSRS pelo histórico de cada usuário (servidor).

**Deploy (Vercel)**

- [ ] Trocar `VITE_USE_MOCK_DATA` para `false` em Production e fazer redeploy (hoje está `true`: o site publicado mostra os dados de demonstração).
- [ ] Criar `vercel.json` com rewrite de todas as rotas para `index.html` (recarregar `/decks`, `/dashboard` etc. dá 404 sem isso).
- [ ] Build de produção com `bun run build:release` só em Production (via `VERCEL_ENV`), mantendo o build comum nos previews; a chave `POSTHOG_CLI_API_KEY` (Secret) e as demais `POSTHOG_CLI_*` já estão na Vercel.
- [ ] Cadastrar as `VITE_*` também em Preview, se for usar deploys de preview.
- [ ] Supabase (nuvem): cadastrar o domínio da Vercel como Site URL e `https://<domínio>/welcome` como Redirect URL; conferir Confirm email e política de senha (seção 2).

**Produto**

- [ ] Páginas de recuperar senha, Termos de Uso e Política de Privacidade (hoje levam à página de não encontrada).
- [ ] Redirecionar usuários logados para fora de `/login` e `/signup`.
- [ ] Estudo: "aprender mais novas" e "treinar difíceis" quando estiver tudo em dia.
- [ ] Configurações: troca de e-mail.
- [ ] Baralhos: categoria/etiquetas.
- [ ] Preferências: quando salvar um campo numérico falha, voltar a caixa ao valor anterior (o switch já volta).
- [ ] Revisar os textos em pt-BR das páginas de cadastro e login.

**Segurança e qualidade**

- [ ] Tirar `SUPABASE_BANCO_PASSWORD` do `.env.local` (guardar num gerenciador de senhas; é usada só para aplicar migrations) e trocar a senha do banco.
- [ ] Senhas vazadas: ligar **Prevent use of leaked passwords** ao migrar para o plano Pro do Supabase (Authentication → Sign In / Providers → Email; indisponível no Free, aviso do Security Advisor) ou checar no cadastro pela API Pwned Passwords (k-anonimato). O app já trata `weak_password`.
- [ ] Code splitting (o bundle principal passa de 500 kB).

## 16. Histórico de alterações

Entradas mais recentes primeiro.

### 2026-10-18

- **Documentação:** pendências revisadas e agrupadas (backend, deploy, produto, segurança); removidos os itens já feitos (estado FSRS e histórico no banco, chave do PostHog, troca dos mocks por Supabase) e adicionados os do deploy na Vercel.
- **Backend — cards:** editar, duplicar e excluir card no Supabase (RLS verificado: outro usuário não edita nem exclui). O editor localiza o card duplicado pelo id (no banco a cópia vai para o fim da lista).
- **Error tracking — source maps:** `@posthog/cli` + `bun run build:release` (envia os source maps ao PostHog e os apaga do `dist`). Variáveis `POSTHOG_CLI_*` documentadas no `.env.example`.
- **Configurações:** o campo de e-mail fica preenchido e desabilitado, sem o aviso "A troca de e-mail estará disponível em breve.".
- **Backend — configurações:** tabela `user_preferences` (uma linha por usuário, RLS, padrões quando não há linha) e `createSupabasePreferencesRepository` (`upsert` só do campo alterado); RLS verificado no banco real. A seção de preferências avisa quando não carrega ou não salva (antes falhava em silêncio) e a lógica de salvar foi para o hook `useStudyPreferences`. Idioma e tema continuam por aparelho.
- **Backend — estudo:** tabela `reviews` (histórico imutável, RLS por usuário), coluna `decks.last_studied_at` e função `save_review` que grava revisão + estado FSRS + último estudo numa transação (treino não altera a agenda). `saveReview`/`listReviews` no Supabase; RLS verificado no banco real. A tela de estudo avisa quando uma avaliação não foi salva e não trava mais a sessão.
- **Dashboard real (inicial):** no modo real o resumo vem dos baralhos/cards do Supabase (`createDecksDashboardRepository` + `buildDashboardSummary`), com as métricas de revisão vazias até o histórico existir. Novos estados vazios: boas-vindas para conta sem baralhos, "Tudo em dia!", convite para começar a sequência e explicações nos gráficos/listas sem dados; plurais do zero corrigidos.
- **Cache com TanStack Query:** todas as leituras (baralhos, editor, dashboard/barra lateral, estudo, preferências) passaram para o cache; voltar a uma página não faz nova requisição por 5 minutos e não mostra carregamento. Skeleton no formato da tela quando não há cache (novo `StudySkeleton` no lugar do spinner do estudo e skeleton das preferências de estudo). Alterações invalidam o cache no ponto da mudança (criar baralho pelo dashboard agora atualiza a lista). Cache apagado ao sair. Regra 9 no `CLAUDE.md`.
- **Backend — adicionar cards:** tabela `cards` com o estado FSRS e RLS que só permite cards em baralhos do próprio usuário (verificado no banco real); `createSupabaseCardsRepository` com `listCards`, `createCard` e `importCards`; baralhos com `cardCount`, `dueCount` e `mastery` reais. O editor e a importação agora mostram um aviso traduzido quando uma ação falha (antes a falha passava em silêncio) e mantêm o que foi digitado/colado.
- **Backend — listar baralhos:** `listDecks` no Supabase (`order by created_at desc`; o RLS devolve só os baralhos do usuário). A página `/decks` funciona no modo real; contagens ficam zeradas até a tabela de cards.
- **Backend — criar baralho:** `createSupabaseDecksRepository` com `createDeck` e `getDeck` ligado ao modo real (o insert envia só título e descrição); id inválido na URL vira "não encontrado".
- **Supabase configurado:** primeira migration (`decks` com RLS por usuário) aplicada no Supabase da nuvem sem Docker (`db push --db-url`), tipos gerados do banco, novo erro `errors.forbidden` (`42501`) e falhas de rede do banco mapeadas para `errors.network`. RLS verificado no banco real.

### 2026-10-17

- **README:** reescrito para o GitHub (apresentação, funcionalidades, telas, stack, como rodar, variáveis, scripts, arquitetura, qualidade, convenções e status), com capturas em `docs/screenshots/`.
- **Home:** exemplo do card trocado para uma frase em inglês com a tradução em português (baralho "Inglês — Frases do dia a dia"); links do menu com rolagem suave até a seção.
- **Home (`/`)**: nova página pública (`features/home`) com cabeçalho, hero com prévia do card de estudo, Como funciona, Recursos, Por que funciona (curva do esquecimento), chamada final e rodapé. `/` deixou de redirecionar para `/signup`; "Voltar ao início" das páginas de erro leva à home.
- **Git:** repositório inicializado (branch `main`), commits no padrão Conventional Commits; `.vscode/settings.json` passou a ser versionado.
- **Error tracking (PostHog):** captura automática de exceções (`capture_exceptions: true`), `captureException` no contrato `Analytics` e página **"Algo deu errado"** (`RouteErrorPage`) como `errorElement` de todas as rotas, que reporta o erro e oferece recarregar ou voltar ao início. Configurado sem o wizard.
- **Configurações (`/settings`)** a partir de `design/pages/07-configuracoes`: Perfil (nome editável, e-mail somente leitura), Aparência (idioma e tema), Preferências de estudo (novos por dia, meta diária, intervalos, animação) e Conta (Sair com confirmação). Sem lembrete diário e sem "Dados de exemplo". Novo `PreferencesRepository` (mock em `localStorage`), `PreferencesProvider`, `auth.updateProfile`; o estudo passou a usar novos por dia, intervalos e animação, e o dashboard/barra lateral a meta diária. shadcn `switch`.
- **Variável `VITE_USE_MOCK_DATA`:** `true` mostra os dados mock; `false` (padrão) usa o backend real. `createServices` escolhe a implementação de cada repositório de dados; os ainda não conectados usam `createUnavailableRepository` (erro traduzido `errors.backendUnavailable`). Autenticação sempre real.
- **Correção (estudo, mobile):** na Sessão concluída o botão "Voltar ao dashboard" ficava colado na borda — a área de conteúdo só fica travada na altura da tela durante a sessão; fora dela cresce com o conteúdo e soma a área segura (`safe-area-inset-bottom`).
- **Estudo (`/study/:id`)** com **FSRS real** (`ts-fsrs` em `src/lib/scheduling`): tela cheia com card que vira, intervalos calculados nos botões, "De novo" volta ao fim, pausa, sair com confirmação, atalhos de teclado, modo treino (não altera a agenda), "Tudo em dia!" e **Sessão concluída**. Cards ganharam `schedule` (estado FSRS) e o repositório grava o **histórico de revisões** (`saveReview`). `/study` abre o baralho com mais pendentes. Botões do mobile no padrão do app.
- **Modal "Criar novo baralho":** removida a menção a importar ("Você vai adicionar os cards logo em seguida." / "Criar e adicionar cards"); **ao criar, o app abre o editor do baralho novo** para adicionar cards.
- **Editor do baralho (`/decks/:id`)**: implementado a partir de `design/pages/05-editor-baralho` com dados **mock** — aba Cards (lista, criar/editar/duplicar/excluir, salvamento automático ao trocar de card, prévia 3D) e aba Importação em lote (colar texto ou enviar arquivo, mapeamento de colunas, prévia com status por linha, resumo e guia). `CardsRepository` + `createMockLibrary` compartilhado; `DecksRepository.getDeck`; `usePageHeader`; shadcn `tabs`; plurais `_zero` em pt-BR. Depois de criar um baralho, o app ia para `/decks` (substituído — ver entrada mais recente).
- **Correção:** filtro ativo dos Baralhos ilegível no dark mode — o `dark:bg-input/30` da variante `outline` do shadcn vencia o `bg-foreground`; adicionados os equivalentes `dark:` (teste em `deck-filters.test.tsx`).
- **Página Baralhos (`/decks`)**: implementada a partir de `design/pages/04-decks` com dados **mock** — busca, filtros com contador, ordenação (`Select`), grade/lista (lista só no desktop), menu com editar (modal em modo edição) e excluir (confirmação + Desfazer), botão flutuante no mobile e estados vazios. Sem Importar e sem categoria. `DecksRepository` ganhou listar/editar/excluir/restaurar; modal refatorado (`DeckFormDialog`, `useDeckForm`); `useMediaQuery`; formatos movidos para `src/lib/format.ts`; shadcn `select`, `toggle-group`, `alert-dialog`.
- **Decisão:** o algoritmo de estudo será o **FSRS**; registradas a visão do produto e as diretrizes do método de estudo (seção 1).
- **Dashboard — Consistência:** a cor de cada dia passou a ser calculada a partir dos cards revisados (`getConsistencyLevel`), em vez de um nível independente no dado.
- **Dashboard — Consistência:** dica (`tooltip` do shadcn) em cada dia do mapa de calor com a data e os cards revisados ("Sáb, 17 de out. — 46 cards" / "— sem revisões"), como no protótipo; o mock passou a ter `cardsReviewed` por dia. `TooltipProvider` adicionado aos providers globais.
- **Modal "Criar novo baralho"**: botão "Novo baralho" do dashboard abre o modal do protótipo (sem categoria), com validação Zod, `DecksRepository` **mock**, aviso flutuante e evento `deck_created`. Botão "Importar" e rotas `/decks/new` e `/import` removidos. Nova feature `features/decks`; shadcn `dialog`; `sonner` + `AppToaster`.
- **Dashboard (`/dashboard`)**: implementado a partir de `design/pages/03-dashboard` com **dados mock** (`DashboardRepository` + `createMockDashboardRepository`), regras e formatos em funções puras e i18n completo. Novo **layout do app logado** (barra lateral, modo só ícones, cabeçalho e navegação inferior no mobile) com links para as rotas futuras. Placeholder anterior do dashboard (com "Sair") removido. shadcn: `chart`, `badge`, `progress`, `avatar`, `skeleton`, `table`.
- **Página Login (`/login`)**: implementada a partir de `design/pages/02-login` (sem "Lembrar de mim"), com ícones nos campos (`input-group` do shadcn), link para `/forgot-password`, alertas de erro e **reenvio do e-mail de confirmação** para contas não confirmadas. Schema de login sem regra de tamanho.
- **Sessão:** `SessionProvider`/`useSession`, `ProtectedRoute`, `useSignOut` e `AuthRepository` com `getCurrentUser`, `onAuthChange`, `signOut` e `resendConfirmation`. **`/dashboard` provisório e protegido**, com botão Sair.
- `PasswordInput` reescrito com `input-group` (ícone opcional); novo `IconInput`; chave `validation.required` removida.
- **Regra 8 — sem comentários no código:** removidos os comentários de `src/` e `vite.config.ts`; o teste `no-comments.test.ts` impede que voltem. As explicações relevantes já estavam neste documento.
- **Correção:** opções dos menus de idioma e tema sem cursor de mãozinha — regra global de cursor estendida aos itens de menu e movida para fora das camadas do Tailwind.
- **Correção:** botões sem cursor de mãozinha (criar conta, idioma, tema, olho da senha, checkbox) — o Tailwind v4 removeu o `cursor: pointer` padrão; restaurado globalmente em `src/index.css`.
- **Correção:** o ícone de mostrar/ocultar senha descia ao ser clicado — o efeito de clique do botão shadcn (`active:translate-y-px`) sobrescrevia a centralização por `translate`. Agora centraliza com `inset-y-0 my-auto` e sem efeito de clique (teste de regressão em `password-input.test.tsx`).
- **Página Criar conta (`/signup`)**: implementada a partir de `design/pages/01-criar-conta` — layout de auth com painel escuro, formulário com validação Zod, medidor de força da senha, mostrar/ocultar senha, aceite de termos, estado "Verifique seu e-mail" e eventos `sign_up_*`. `AuthRepository.signUp` + adapter Supabase (`full_name` em metadata, `emailRedirectTo` para `/welcome`) e novos erros mapeados.
- **Rotas:** React Router 7, `ROUTES` em `src/config/routes.ts`, páginas provisórias de boas-vindas e não encontrada; `/` redireciona para `/signup`; login movido para `/login`.
- **Tema:** paleta e fontes do design aplicadas aos tokens do shadcn, dark mode derivado e novos tokens (`success`, `strength-*`, `showcase-*`, `rating-*`...). Fonte Geist removida.
- **Supabase local:** confirmação de e-mail ligada, senha mínima 8 com letras e números, redirect para `/welcome`.
- **Design:** criada a pasta `design/` — `prototype/` (HTML geral) e `pages/<nn-pagina>/` (prints por página, desenvolvidas uma por vez) — com índice e a Regra 7 do `CLAUDE.md`.
- **Idioma padrão:** o app sempre abre em pt-BR; removida a detecção do idioma do navegador (só a escolha do usuário troca o idioma).
- **Documentação:** criado este `DOC.md` e a regra de mantê-lo atualizado a cada alteração.
- **Env:** `VITE_SUPABASE_URL` com caminho (ex.: `/rest/v1`) passa a ser rejeitada; barra final é removida.
- **PostHog:** contrato `Analytics`, adapter PostHog, no-op sem chave, `safeTrack`, eventos `sign_in_succeeded`/`sign_in_failed`.
- **Tela de configuração incompleta:** `bootstrap()` + `ConfigError` no lugar da página em branco quando o env é inválido.
- **Supabase:** cliente, contrato `AuthRepository` + adapter, `AppError` + mapeamento de erros, injeção de dependências (`Services`), Supabase CLI e scripts `db:*`. Feature `sign-in` renomeada para `auth`.
- **Prettier:** formatação com `prettier-plugin-tailwindcss`, scripts `format`/`format:check`, formatar ao salvar no VS Code.
- **Setup inicial:** Bun + Vite + React + TypeScript, Tailwind v4, shadcn/ui, dark mode, i18n (pt-BR/en-US), Zod + react-hook-form, Vitest + Testing Library e `CLAUDE.md` com as regras.
