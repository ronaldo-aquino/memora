# CLAUDE.md

Guia para o Claude (e para devs) neste repositório. **As regras abaixo são obrigatórias.**

A documentação do estado atual do projeto (o que existe e como funciona) fica em [DOC.md](./DOC.md) — leia antes de começar uma tarefa.

## Stack

- **Runtime / package manager:** Bun (`bun install`, `bun add`, `bunx`). Não use npm/yarn/pnpm.
- **Build:** Vite · **Linguagem:** TypeScript (strict) · **UI:** React 19
- **Estilo:** Tailwind CSS v4 (sem `tailwind.config`, tokens em `src/index.css`)
- **Componentes:** shadcn/ui (preset `radix-nova`, ícones `lucide-react`)
- **Formulários:** react-hook-form + Zod (`@hookform/resolvers/zod`)
- **i18n:** i18next + react-i18next (pt-BR padrão; idioma escolhido salvo em `localStorage`)
- **Backend:** Supabase (`@supabase/supabase-js` + Supabase CLI para ambiente local, migrations e tipos)
- **Analytics:** PostHog (`posthog-js`)
- **Rotas:** React Router 7 (`createBrowserRouter`; tabela em `src/app/router.tsx`)
- **Dados do servidor / cache:** TanStack Query (`@tanstack/react-query`)
- **Testes:** Vitest + Testing Library (jsdom)
- **Qualidade:** oxlint (lint) + Prettier com `prettier-plugin-tailwindcss` (formatação)

## Comandos

```bash
bun dev                 # dev server
bun run test            # Vitest em watch — use durante o ciclo TDD
bun run test:run        # roda a suíte uma vez
bun run test:coverage   # cobertura
bun run typecheck       # tsc -b
bun run lint            # oxlint
bun run format          # Prettier: formata todo o projeto
bun run format:check    # Prettier: só verifica
bun run build

# Supabase (local precisa do Docker rodando)
bun run db:start        # sobe o Supabase local (exibe API URL e chaves)
bun run db:stop
bun run db:status
bun run db:migration <nome>   # cria supabase/migrations/<timestamp>_<nome>.sql
bun run db:reset        # recria o banco aplicando migrations + seed
bun run db:types        # gera src/lib/supabase/database.types.ts
```

Setup: `cp .env.example .env.local` e preencha `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`.

Antes de considerar uma tarefa concluída:

1. `bun run test:run`, `bun run typecheck`, `bun run lint` e `bun run format:check` precisam passar.
2. O `DOC.md` precisa estar atualizado com a alteração (Regra 6).

## Regra 1 — TDD é obrigatório

Todo código novo ou alterado segue **Red → Green → Refactor**:

1. **Red:** escreva primeiro o teste que descreve o comportamento e veja-o falhar.
2. **Green:** escreva o mínimo de código para o teste passar.
3. **Refactor:** melhore o código com a suíte verde.

- Nenhuma lógica, hook, schema ou componente entra sem teste.
- Correção de bug começa com um teste que reproduz o bug.
- Testes ficam ao lado do arquivo testado: `foo.ts` → `foo.test.ts`, `bar.tsx` → `bar.test.tsx`.
- Teste comportamento, não implementação: em componentes, busque por role/label/texto (`getByRole`, `getByLabelText`), nunca por classes CSS.
- Para componentes use `renderWithProviders` de `@/test/render` (já inclui services, i18n, tema e `userEvent`).
- Para hooks use `renderHook(..., { wrapper: createWrapper(services) })`.
- **Testes nunca acessam o Supabase, o PostHog nem a rede.** Use `createFakeServices()` (`src/test/fake-services.ts`) e controle as respostas com `mockResolvedValue` / `mockRejectedValue`. Adapters Supabase são testados com um client mockado.
- `vi`, `describe`, `it`, `expect` são globais. O setup (`src/test/setup.ts`) limpa o `localStorage` e define o idioma como `pt-BR` antes de cada teste.

## Regra 2 — Tudo é multi-idioma

**Nenhum texto visível ao usuário pode ser escrito direto no código.** Isso inclui labels, botões, placeholders, `aria-label`, `title`, `alt`, mensagens de erro, toasts e mensagens de validação.

- Idiomas suportados: **`pt-BR` (padrão)** e **`en-US`**. Lista em `src/i18n/config.ts`.
- **O idioma padrão é português (pt-BR).** O app sempre abre em pt-BR; o idioma do navegador **não** é detectado. Só a escolha explícita do usuário no seletor (salva em `localStorage`) troca o idioma. Não reative a detecção por `navigator`.
- O pt-BR é o idioma de referência: textos novos são escritos primeiro em pt-BR, as chaves são tipadas a partir dele e ele é o `fallbackLng`.
- Traduções em `src/i18n/locales/<idioma>/common.json`.
- Ao adicionar uma chave, adicione-a em **todos** os idiomas no mesmo commit. O teste `src/i18n/locales.test.ts` falha se as chaves divergirem ou se houver tradução vazia.
- Em componentes use `const { t } = useTranslation()`. As chaves são tipadas a partir do `pt-BR` (`src/i18n/i18next.d.ts`) — chave inexistente é erro de TypeScript.
- **Contagens que podem ser zero** precisam da variante `_zero` além de `_one`/`_other` (em pt-BR o 0 cai no singular: "0 card").
- Organize as chaves por domínio/feature (`signIn.title`, `theme.dark`, `validation.email`).
- Para trocar/ler idioma use o hook `useLanguage()` (`src/i18n/use-language.ts`).
- Para adicionar um idioma novo: incluir em `SUPPORTED_LANGUAGES`, criar a pasta em `locales/` e registrar em `src/i18n/resources.ts`.

### Validação (Zod) + i18n

- Schemas Zod **não** contêm texto: a mensagem de erro é a **chave** de tradução (`'validation.email'`).
- Erros vindos do backend também são chaves (`errors.*`), via `AppError` (ver Regra 4).
- O componente traduz com `useTranslateError()` (`src/i18n/use-translate-error.ts`), passando parâmetros de interpolação quando houver (`{ min: PASSWORD_MIN_LENGTH }`). Mensagens que não são chaves nunca aparecem para o usuário — viram `errors.unexpected`.
- Assim o schema continua puro/testável e os erros mudam de idioma junto com a UI.

## Regra 3 — Componentes shadcn/ui com dark mode

- Toda UI é construída com componentes do **shadcn/ui**. Antes de criar um componente visual, verifique se existe no shadcn e adicione com:
  ```bash
  bunx --bun shadcn@latest add <componente>
  bun run format   # o shadcn gera arquivos fora do padrão do projeto
  ```
- Não crie botões, inputs, cards, dialogs etc. do zero e não instale outra biblioteca de componentes.
- Arquivos em `src/components/ui/` são gerados pelo shadcn: evite editá-los; prefira compor/estender em outro componente.
- **Todo componente deve funcionar em light e dark mode.** Use apenas os tokens semânticos do tema (`bg-background`, `text-foreground`, `text-muted-foreground`, `bg-card`, `border`, `bg-primary`, `text-destructive`...). Nunca use cores fixas como `bg-white`, `text-black`, `bg-gray-100` ou hex.
- Se precisar de uma cor nova, crie a variável em `:root` **e** em `.dark` no `src/index.css`.
- Ao sobrescrever as cores de um componente shadcn (`bg-*`, `border-*`, `hover:*`), sobrescreva também as classes `dark:` que a variante já tem (ex.: o `outline` usa `dark:bg-input/30`) — senão o dark mode mantém a cor original. Confira toda tela nos dois temas.
- **Modais:** `Dialog` do shadcn com `showCloseButton={false}` e um botão de fechar próprio com `aria-label` traduzido (o padrão do shadcn tem o texto "Close" fixo em inglês). No mobile o modal vira folha inferior (veja `create-deck-dialog.tsx`).
- **Dicas ao passar o mouse:** `Tooltip` do shadcn (o `TooltipProvider` já está nos providers), com texto traduzido — não use o atributo `title`.
- **Avisos flutuantes:** `toast` do `sonner` (o `AppToaster` já está nos providers), sempre com texto traduzido.
- Botões e itens de menu/opções (`role` `menuitem*`/`option`) já recebem `cursor: pointer` por uma regra global em `src/index.css` — não adicione `cursor-pointer` componente a componente. Elementos clicáveis que não são `button` devem usar `role="button"` (ou ser um `<Link>`).
- O tema (`light` | `dark` | `system`) é controlado por `ThemeProvider` / `useTheme()` em `src/providers/theme`. A classe `.dark` é aplicada no `<html>`.
- A paleta do design já está nos tokens (`primary`, `success`, `destructive-soft`, `strength-*`, `showcase-*`, `rating-*`...) — veja o DOC.md (seção Tema) antes de criar um token novo. Fontes: `font-sans`, `font-heading`, `font-serif`.

## Método de estudo — FSRS

- O agendamento das revisões usa **FSRS** (decisão de produto). Não implemente SM-2, Leitner ou regras próprias de intervalo.
- Toda revisão deve ser registrada no histórico (card, nota, data/hora, tempo de resposta e tipo: revisão, aprendizado ou treino). Treino livre não altera a agenda.
- O FSRS fica em `src/lib/scheduling/scheduler.ts` (`createNewSchedule`, `previewRatings`, `applyRating`, `isDue`) — nunca chame o `ts-fsrs` direto de componentes ou hooks. Card novo nasce com `createNewSchedule`; avaliar = `applyRating` + `cards.saveReview`.
- Visão do produto e diretrizes do método: `DOC.md`, seção 1.

## Regra 4 — Backend é Supabase, sempre atrás de uma camada de dados

O Supabase é o backend (auth, banco Postgres, storage, edge functions). O resto do app **não sabe** que ele existe.

Fluxo obrigatório:

```
componente → hook → useServices() → Repository (contrato) → adapter Supabase → supabase-js
```

- **Proibido** importar `@supabase/supabase-js` ou `@/lib/supabase/client` em componentes, hooks ou schemas. O client só é usado em adapters (`features/<feature>/api/supabase-*.ts`) e no composition root (`src/app/bootstrap.ts` → `src/services/create-services.ts`).
- Cada feature define um **contrato** em `api/<nome>-repository.ts` (tipo TypeScript com os métodos, tipos de domínio próprios — não exponha tipos do Supabase/`Database`).
- A implementação fica em `api/supabase-<nome>-repository.ts`, recebe o client por parâmetro (`createSupabaseXxxRepository(client)`) e converte as linhas do banco para os tipos de domínio.
- Todo erro do Supabase é convertido com `mapSupabaseError()` (`src/lib/supabase/map-supabase-error.ts`) para `AppError` (`src/lib/errors/app-error.ts`), cujo `code` é uma chave i18n `errors.*`. Código novo de erro → adicionar no mapa **e** nas traduções.
- Hooks pegam os repositórios via `useServices()` e capturam falhas com `toAppError(error).code`.
- Novo repositório: (1) contrato + teste do adapter, (2) registrar em `Services` (`src/services/services.ts`), (3) ligar em `createServices`, (4) adicionar o fake em `createFakeServices`.
- **Banco:** toda mudança de schema é feita por migration (`bun run db:migration <nome>`), versionada em `supabase/migrations/`. Nunca altere o banco pelo dashboard sem migration.
- **RLS ligado em todas as tabelas**, com policies na mesma migration que cria a tabela. O frontend usa apenas a publishable key; a `service_role`/secret key nunca vai para o frontend nem para variáveis `VITE_*`.
- Depois de qualquer migration rode `bun run db:types` e use `Database` (`@/lib/supabase/database.types`) nos adapters. Não edite esse arquivo à mão.
- Sem Docker (Supabase local indisponível), aplique a migration com `bunx supabase db push --db-url <url>` e gere os tipos com `bunx supabase gen types typescript --db-url <url> --schema public` (comandos completos no `DOC.md`, seção Backend). Rode antes com `--dry-run`. Nunca imprima a senha do banco.
- Toda tabela nova tem `user_id uuid not null default auth.uid()` e policies `(select auth.uid()) = user_id` para select/insert/update/delete; o app nunca envia `user_id`. Depois de aplicar, verifique o RLS no banco real.
- Variáveis de ambiente são validadas com Zod em `src/config/env.ts`; variável nova entra no schema, em `src/vite-env.d.ts` e no `.env.example`. `.env.local` nunca é commitado.

## Regra 5 — Analytics com PostHog, sempre atrás do contrato `Analytics`

- **Proibido** importar `posthog-js` fora de `src/lib/analytics/posthog-analytics.ts`. Hooks usam `const { analytics } = useServices()`.
- Todo evento é declarado no catálogo `AnalyticsEvents` (`src/lib/analytics/analytics.ts`) com o tipo das propriedades. Evento fora do catálogo é erro de TypeScript.
- Nome de evento em `snake_case`, no formato `<objeto>_<verbo no passado>` (`sign_in_succeeded`, `memory_created`).
- **Nunca envie PII** (e-mail, nome, telefone, senha, conteúdo digitado) em propriedades. Identifique o usuário só pelo id (`analytics.identify(user.id)`); em erros envie o código (`errors.*`), nunca a mensagem.
- No logout chame `analytics.reset()`.
- Tracking fica nos **hooks**, nunca em componentes, e sempre dentro de `safeTrack()`: analytics nunca pode quebrar um fluxo do usuário.
- Todo evento novo tem teste no hook verificando `analytics.capture` (o fake de `createFakeServices` já é um `vi.fn()`).
- Sem `VITE_PUBLIC_POSTHOG_KEY` o analytics vira no-op (dev/test não enviam eventos). Não use o wizard do PostHog: ele edita `main.tsx` fora desta arquitetura.

## Regra 6 — Documentação sempre atualizada no `DOC.md`

O [DOC.md](./DOC.md) documenta **todo o projeto** e deve refletir sempre o estado atual do código.

- **Toda alteração** (feature, correção, refactor, dependência, variável de ambiente, script, migration, evento de analytics, chave de erro, decisão técnica) atualiza o `DOC.md` **na mesma tarefa**. Tarefa sem `DOC.md` atualizado não está concluída.
- Atualize as seções afetadas (funcionalidades, variáveis, scripts, arquitetura, tabelas do banco, catálogo de eventos, erros mapeados, pendências...) e a data de "Última atualização".
- Adicione uma entrada no **Histórico de alterações** (seção 16), agrupada pela data (`### AAAA-MM-DD`), mais recente primeiro, descrevendo o que mudou e por quê.
- Novas decisões de arquitetura ou de ferramenta entram na tabela de **Decisões técnicas** com o motivo.
- Escrito em **português (pt-BR)**. Descreva o que existe — não copie as regras deste `CLAUDE.md`.
- Mudou uma regra? Atualize o `CLAUDE.md` também.

## Regra 7 — Páginas a partir do design (`design/`)

O protótipo (`design/prototype/`) e os prints (`design/pages/<nn-pagina>/`) são **referência**, nunca código a copiar.

- Nada em `design/` é importado pelo `src/`. Não copie HTML, CSS, classes ou cores do protótipo.
- Desenvolva **uma página por vez**, na ordem das pastas em `design/pages/`. Não comece a próxima antes de a atual estar concluída (testes, checks e docs).
- Antes de implementar, leia **todos** os prints e o `notes.md` da pasta da página, o trecho correspondente em `design/prototype/` e o índice em `design/README.md`.
- Ao traduzir o design:
  - textos → chaves i18n em pt-BR **e** en-US (Regra 2);
  - elementos → componentes shadcn/ui (Regra 3);
  - cores → tokens semânticos; cor sem token equivalente → nova variável em `:root` e `.dark`;
  - comportamento → schema/hook/componente com testes (Regras 1 e 4).
- Os prints mostram algumas variações; a página também precisa funcionar em dark mode e no mobile, mesmo sem print disso.
- Ordem por página: (1) listar componentes, textos, dados e dúvidas; (2) testes; (3) implementação; (4) conferir com os prints; (5) atualizar o status no `design/README.md` e o `DOC.md`.

## Regra 8 — Sem comentários no código

**Não deixe comentários no código-fonte** — nem `//`, nem `/* */`, nem JSDoc (`/** */`), nem `{/* */}` em JSX, nem no CSS.

- O código deve se explicar por nomes claros (variáveis, funções, tipos, testes). Se precisa de comentário para ser entendido, renomeie ou extraia uma função.
- O "porquê" de uma decisão (workaround, regra de negócio, limitação de biblioteca) vai para o `DOC.md` (seção da funcionalidade ou **Decisões técnicas**), e o comportamento fica garantido por um teste com nome descritivo.
- Não deixe código comentado nem `TODO`/`FIXME`: pendências vão para a seção **Pendências** do `DOC.md`.
- Exceções: diretivas que o compilador lê (`/// <reference types="..." />`), arquivos gerados (`src/components/ui/`, `database.types.ts`, `supabase/config.toml`) e arquivos de configuração que não são código (`.env.example`).
- O teste `src/test/no-comments.test.ts` varre `src/` e falha se encontrar comentário.

## Regra 9 — Dados do servidor com TanStack Query (cache) e skeleton

Toda leitura de dados passa pelo cache do **TanStack Query**. O app não refaz requisições à toa nem mostra "carregando" para o que já foi carregado.

- **Leituras:** hooks leem repositórios com `useQuery({ queryKey, queryFn: () => repositorio.metodo() })`. **Proibido** buscar dados com `useEffect` + `useState`.
- **Chaves:** sempre de `queryKeys` (`src/lib/query/query-keys.ts`), nunca escritas à mão. Dado novo → nova chave lá.
- **Alterações:** depois de criar, editar ou excluir, invalide o que mudou no **próprio ponto da alteração** (hook do formulário/mutação), não na página que exibe: `invalidateLearningData(queryClient)` para baralhos, cards e dashboard (`{ refetchActive: false }` só marca como desatualizado, sem buscar agora). Para atualizar um único valor já devolvido pelo servidor, use `queryClient.setQueryData`.
- **Sem cache = skeleton:** enquanto não há dado em cache (`isPending`), mostre um **skeleton com o formato da tela** (`Skeleton` do shadcn), com `aria-busy="true"` e `aria-label` traduzido. Nada de spinner para dados de página (o `PageLoader` fica só para a checagem da sessão).
- **Com cache:** mostre os dados na hora e deixe o React Query atualizar em segundo plano — sem skeleton nem spinner.
- **Dados que precisam estar frescos** (início da sessão de estudo, após uma alteração no editor): `queryClient.fetchQuery({ queryKey, queryFn, staleTime: 0 })`, que busca no servidor e atualiza o cache para as outras telas.
- **Configuração** (`src/lib/query/query-client.ts`): `staleTime` 5 min, `gcTime` 30 min, 1 nova tentativa. O cache é apagado quando o usuário sai ou troca de conta (`QueryCacheReset`).
- **Testes:** `renderWithProviders`/`createWrapper` já criam um `QueryClient` novo por teste, sem novas tentativas; passe `queryClient` para testar o cache entre renderizações. Atualizações do cache chegam de forma assíncrona: use `findBy*`/`waitFor`.

## Arquitetura — lógica isolada dos componentes

```
src/
├── app/                    # shell da aplicação
│   ├── app.tsx             # RouterProvider
│   ├── router.tsx          # tabela de rotas (appRoutes)
│   ├── pages/              # páginas do app (welcome, not-found)
│   ├── bootstrap.ts        # composition root: env → Supabase/PostHog → services
│   ├── config-error.tsx    # tela exibida quando o env é inválido
│   └── providers.tsx       # BaseProviders (i18n, tema) e AppProviders (+ services)
├── components/
│   ├── ui/                 # shadcn/ui (gerado — não editar)
│   └── *.tsx               # componentes compartilhados (ThemeToggle, LanguageSwitcher)
├── features/
│   └── <feature>/
│       ├── pages/          # páginas (rotas): chamam o hook e distribuem props
│       ├── components/     # apresentação: só renderizam, sem regra de negócio
│       ├── lib/            # funções puras da feature
│       ├── hooks/          # estado e orquestração (use-*.ts)
│       ├── schemas/        # schemas Zod + tipos inferidos
│       ├── api/            # contrato do repositório + adapter Supabase
│       └── index.ts        # API pública da feature
├── i18n/                   # config, recursos, locales e hooks de idioma
├── config/                 # env validado com Zod + ROUTES
├── lib/
│   ├── analytics/          # contrato Analytics, adapter PostHog, safeTrack
│   ├── errors/             # AppError (códigos = chaves i18n)
│   ├── query/              # QueryClient, queryKeys e invalidação do cache
│   ├── supabase/           # client, tipos gerados, mapSupabaseError
│   └── utils.ts            # cn()
├── providers/              # providers globais (theme/)
├── services/               # injeção de dependência: Services, useServices, createServices
└── test/                   # setup, render com providers, createFakeServices
supabase/                   # config.toml, migrations/, seed.sql (Supabase CLI)
design/                     # protótipo HTML + prints das telas (só referência)
```

Camadas, da mais pura para a mais visual — cada uma testada de forma isolada:

| Camada                     | O que contém                                       | Como testar                         |
| -------------------------- | -------------------------------------------------- | ----------------------------------- |
| `schemas/`, funções puras  | regras de negócio, validação, transformação        | teste unitário simples, sem React   |
| `api/` (adapters Supabase) | acesso a dados + mapeamento de erros               | teste unitário com client mockado   |
| `hooks/`                   | estado, react-hook-form, chamadas aos repositórios | `renderHook` + `createFakeServices` |
| `components/`              | JSX + chamadas ao hook                             | `renderWithProviders` + `userEvent` |

Regras:

- Componente **não** contém regra de negócio nem validação: consome um hook (`useXxx`) e renderiza.
- Lógica pura (sem React) vai em funções exportadas fora de hooks/componentes para ser testada sem renderizar nada (ex.: `src/providers/theme/theme.ts`, `src/i18n/config.ts`).
- Uma feature só importa outra pelo `index.ts` dela, nunca por caminhos internos.
- **Rotas:** toda URL vem de `ROUTES` (`src/config/routes.ts`) — nunca escreva caminhos à mão. Página nova → rota em `src/app/router.tsx` + teste em `src/app/app.test.tsx`. Navegação com `<Link>`/`useNavigate` do `react-router`.
- **Barra do topo no mobile:** páginas que precisam de título próprio, voltar ou ação usam `usePageHeader` (`src/providers/page-header`), com o objeto memoizado (`useMemo`).
- **Rotas protegidas:** toda página que exige login fica dentro do `<ProtectedRoute />` no `src/app/router.tsx` (com teste de acesso sem sessão em `app.test.tsx`). Quem está logado vem de `useSession()`; nunca consulte o Supabase direto para isso. Logout sempre por `useSignOut()`.
- **Mock × real (`VITE_USE_MOCK_DATA`):** todo repositório de dados tem uma implementação `mock-*` e uma real (Supabase); `createServices` escolhe pela variável. Nunca use números falsos dentro de componentes. Enquanto a real não existir, use `createUnavailableRepository()`. A autenticação é sempre real. Toda integração nova precisa funcionar nos dois modos e ter teste nos dois.
- Uma **página** chama o hook da feature e passa o estado como props para componentes de apresentação (ex.: `sign-up-page.tsx` → `SignUpForm` / `CheckEmail`).
- Use o alias `@/` para imports entre pastas (`@/components/ui/button`); imports relativos apenas dentro da mesma feature.
- Exemplo de referência completo: `src/features/auth/` (schema → repositório/adapter Supabase → hook → componente, com testes em cada camada).

## Formatação

- Todo código é formatado com **Prettier** (config em `.prettierrc.json`): aspas simples, sem ponto e vírgula, vírgula final, `printWidth` 120.
- Não formate à mão nem discuta estilo: rode `bun run format` depois de editar arquivos.
- **Classes do Tailwind sempre literais** no código (`min-[1100px]:flex`), nunca montadas com template string ou concatenação (`` `${bp}:flex` ``): o Tailwind só gera as classes que encontra escritas por extenso. Para variar, escolha entre classes completas (`cond ? 'a' : 'b'`) ou use um mapa de classes.
- Classes do Tailwind são ordenadas automaticamente pelo `prettier-plugin-tailwindcss` (inclusive dentro de `cn()` e `cva()`).
- No VS Code, formatar ao salvar já está ativo (`.vscode/settings.json`); instale as extensões recomendadas.

## Convenções

- Arquivos e pastas em `kebab-case`; componentes exportados em `PascalCase`; hooks começam com `use`.
- Prefira named exports (`export function Foo`).
- `localStorage` usa chaves com prefixo `memora:` (`memora:theme`, `memora:language`).

## Commits

- Git com branch principal `main`. Mensagens no padrão **Conventional Commits**: `<tipo>(<escopo opcional>): <descrição>` em inglês, no imperativo e em minúsculas (`feat(settings): add study preferences`).
- Tipos: `feat`, `fix`, `refactor`, `test`, `docs`, `style`, `chore`, `build`, `ci`, `perf`.
- Um commit por mudança lógica, com os checks passando. Nunca commite `.env.local` nem chaves.
