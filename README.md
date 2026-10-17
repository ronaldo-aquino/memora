<div align="center">

<img src="public/favicon.svg" alt="" width="72" height="72" />

# Memora

**Flashcards com repetição espaçada para lembrar de tudo o que você estuda.**

O Memora agenda cada revisão no momento certo, pouco antes de você esquecer, usando o algoritmo **FSRS**.

![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-backend-3FCF8E?logo=supabase&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-TDD-6E9F18?logo=vitest&logoColor=white)

<img src="docs/screenshots/home.png" alt="Home do Memora" width="100%" />

</div>

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Telas](#telas)
- [Stack](#stack)
- [Começando](#começando)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Arquitetura](#arquitetura)
- [Qualidade e testes](#qualidade-e-testes)
- [Convenções](#convenções)
- [Status do projeto](#status-do-projeto)
- [Documentação](#documentação)

---

## Sobre o projeto

Sem revisão, esquecemos boa parte do que aprendemos em poucos dias: é a **curva do esquecimento**. A repetição espaçada combate isso revisando cada informação em intervalos cada vez maiores, sempre perto do momento em que ela seria esquecida.

No Memora, o estudo funciona assim:

1. **Crie seus baralhos.** Escreva os cards ou cole uma lista inteira (texto, CSV ou planilha).
2. **Estude alguns minutos por dia.** Veja a frente, tente lembrar, vire o card e diga como foi: _de novo_, _difícil_, _bom_ ou _fácil_.
3. **Deixe o Memora agendar.** O **FSRS** (Free Spaced Repetition Scheduler, o mesmo algoritmo adotado pelo Anki) calcula o melhor dia para cada card voltar. O que você domina aparece menos; o que é difícil, mais.

Toda revisão fica registrada no histórico (nota, data, tempo de resposta e tipo), base para otimizar os parâmetros do FSRS para cada usuário no futuro.

## Funcionalidades

| Área                      | O que tem                                                                                                                                                      |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🏠 **Home**               | Apresentação do produto, como funciona, recursos, o método e chamada para criar conta                                                                          |
| 🔐 **Conta**              | Cadastro com confirmação de e-mail, login, sessão persistente e rotas protegidas (Supabase Auth)                                                               |
| 📊 **Dashboard**          | Revisões de hoje, meta diária, sequência de dias, atividade semanal, mapa de consistência, cards dominados e baralhos que precisam de atenção                  |
| 🗂️ **Baralhos**           | Busca, filtros, ordenação, visualização em grade ou lista (desktop), criar, editar, excluir com desfazer                                                       |
| ✏️ **Editor do baralho**  | Lista de cards, edição com salvamento automático, prévia ao vivo que vira, duplicar e excluir                                                                  |
| 📥 **Importação em lote** | Colar texto ou enviar arquivo, detecção de separador, mapeamento de colunas e prévia linha a linha                                                             |
| 🧠 **Estudo**             | FSRS real, intervalos nos botões de avaliação, "de novo" volta ao fim da fila, pausa, modo treino (não altera a agenda), atalhos de teclado e resumo da sessão |
| ⚙️ **Configurações**      | Nome do perfil, idioma, tema, novos cards por dia, meta diária, exibição de intervalos, animação do card e sair                                                |
| 🌐 **Idiomas**            | Português (padrão) e inglês, com troca instantânea                                                                                                             |
| 🌗 **Temas**              | Claro, escuro ou igual ao sistema                                                                                                                              |
| 📱 **Responsivo**         | Barra lateral no desktop, só ícones no tablet e navegação inferior no celular                                                                                  |
| 📈 **Analytics**          | Eventos de produto e error tracking com PostHog, sem dados pessoais                                                                                            |

### Atalhos do estudo

| Tecla                                               | Ação                            |
| --------------------------------------------------- | ------------------------------- |
| <kbd>Espaço</kbd> / <kbd>Enter</kbd>                | Mostrar a resposta              |
| <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> | De novo · Difícil · Bom · Fácil |
| <kbd>P</kbd>                                        | Pausar                          |
| <kbd>Esc</kbd>                                      | Sair da sessão                  |

## Telas

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/dashboard.png" alt="Dashboard" /><p align="center"><b>Dashboard</b></p></td>
    <td width="50%"><img src="docs/screenshots/decks.png" alt="Baralhos" /><p align="center"><b>Baralhos</b></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/editor.png" alt="Editor do baralho" /><p align="center"><b>Editor do baralho</b></p></td>
    <td><img src="docs/screenshots/study.png" alt="Sessão de estudo" /><p align="center"><b>Estudo com FSRS</b></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/study-dark.png" alt="Estudo no tema escuro" /><p align="center"><b>Tema escuro</b></p></td>
    <td><img src="docs/screenshots/settings-dark.png" alt="Configurações" /><p align="center"><b>Configurações</b></p></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-dashboard.png" alt="Dashboard no celular" width="30%" />
  &nbsp;
  <img src="docs/screenshots/mobile-decks.png" alt="Baralhos no celular" width="30%" />
  &nbsp;
  <img src="docs/screenshots/mobile-study.png" alt="Estudo no celular" width="30%" />
</p>

## Stack

| Camada            | Tecnologia                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| Runtime e pacotes | [Bun](https://bun.sh)                                                                          |
| Build             | [Vite](https://vite.dev)                                                                       |
| UI                | [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) (strict)          |
| Estilo            | [Tailwind CSS v4](https://tailwindcss.com) com tokens de tema em `src/index.css`               |
| Componentes       | [shadcn/ui](https://ui.shadcn.com) (Radix) + ícones [Lucide](https://lucide.dev)               |
| Gráficos          | [Recharts](https://recharts.org) via chart do shadcn                                           |
| Formulários       | [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev)                        |
| Rotas             | [React Router](https://reactrouter.com)                                                        |
| i18n              | [i18next](https://www.i18next.com) + react-i18next (chaves tipadas)                            |
| Agendamento       | [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)                                   |
| Backend           | [Supabase](https://supabase.com) (Auth, Postgres, RLS)                                         |
| Analytics         | [PostHog](https://posthog.com) (eventos e error tracking)                                      |
| Testes            | [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) (jsdom)          |
| Qualidade         | [oxlint](https://oxc.rs) + [Prettier](https://prettier.io) (com ordenação de classes Tailwind) |

## Começando

### Pré-requisitos

- [Bun](https://bun.sh) 1.4 ou superior
- Um projeto no [Supabase](https://supabase.com) **ou** o [Docker](https://www.docker.com) para rodar o Supabase localmente (a autenticação é sempre real)

### Instalação

```bash
git clone https://github.com/ronaldo-aquino/memora.git
cd memora
bun install
cp .env.example .env.local
```

### Configurando o Supabase

**Opção A: Supabase local (Docker)**

```bash
bun run db:start   # exibe a API URL e a Publishable key
```

Copie os valores exibidos para `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` no `.env.local`.

**Opção B: Supabase na nuvem**

No painel do projeto, clique em **Connect** (ou **Project Settings → Data API / API Keys**) e copie a URL e a Publishable key. Em **Authentication → URL Configuration**, cadastre a URL do app como _Site URL_ e `<url-do-app>/welcome` como _Redirect URL_ (destino do link de confirmação de e-mail).

### Rodando

```bash
bun dev
```

Abra http://localhost:5173. Para ver todas as telas preenchidas antes da integração com o banco, use `VITE_USE_MOCK_DATA=true` no `.env.local`.

## Variáveis de ambiente

Todas são validadas com Zod ao iniciar o app (`src/config/env.ts`). Com configuração inválida, o app mostra uma tela de erro explicando o que falta.

| Variável                        | Obrigatória | Descrição                                                             |
| ------------------------------- | :---------: | --------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             |     ✅      | URL da API do Supabase                                                |
| `VITE_SUPABASE_PUBLISHABLE_KEY` |     ✅      | Publishable key do Supabase (nunca use a secret key no frontend)      |
| `VITE_PUBLIC_POSTHOG_KEY`       |      —      | Chave do projeto no PostHog. Vazia desliga o analytics                |
| `VITE_PUBLIC_POSTHOG_HOST`      |      —      | `https://us.i.posthog.com` ou `https://eu.i.posthog.com`              |
| `VITE_USE_MOCK_DATA`            |      —      | `true` usa dados de demonstração; `false` (padrão) usa o backend real |

## Scripts

| Comando                                      | O que faz                                  |
| -------------------------------------------- | ------------------------------------------ |
| `bun dev`                                    | Servidor de desenvolvimento                |
| `bun run build`                              | Typecheck + build de produção              |
| `bun run preview`                            | Serve o build localmente                   |
| `bun run test`                               | Vitest em modo watch (ciclo TDD)           |
| `bun run test:run`                           | Roda a suíte uma vez                       |
| `bun run test:coverage`                      | Cobertura de testes                        |
| `bun run typecheck`                          | `tsc -b`                                   |
| `bun run lint`                               | oxlint                                     |
| `bun run format` / `format:check`            | Formata / verifica com Prettier            |
| `bun run db:start` / `db:stop` / `db:status` | Supabase local                             |
| `bun run db:migration <nome>`                | Cria uma migration                         |
| `bun run db:reset`                           | Recria o banco local com migrations e seed |
| `bun run db:types`                           | Gera os tipos TypeScript do banco          |

## Arquitetura

A lógica fica isolada dos componentes e o resto do app não sabe que o Supabase ou o PostHog existem: tudo passa por contratos injetados.

```mermaid
flowchart LR
  P[Página] --> H[Hook]
  H --> S["useServices()"]
  S --> R[Contrato do repositório]
  R --> M[Implementação mock]
  R --> SB[Adapter Supabase]
  SB --> DB[(Supabase)]
```

- **Composition root:** `src/app/bootstrap.ts` lê o ambiente e `createServices` escolhe, para cada repositório, a implementação mock ou real conforme `VITE_USE_MOCK_DATA`.
- **Erros:** falhas do backend viram `AppError`, cujo código é uma chave de tradução (`errors.*`), e mensagens do Zod também são chaves (`validation.*`). Assim os erros mudam de idioma junto com a interface.
- **FSRS:** encapsulado em `src/lib/scheduling/scheduler.ts`; componentes e hooks nunca chamam a biblioteca diretamente.
- **Analytics:** contrato `Analytics` com catálogo tipado de eventos; sem chave vira no-op.

```
src/
├── app/            # rotas, providers, bootstrap, layout logado e páginas de status
├── components/     # componentes compartilhados + ui/ (shadcn)
├── config/         # env validado com Zod e tabela de ROUTES
├── features/
│   ├── auth/       # cadastro, login, sessão, rotas protegidas
│   ├── home/       # página pública
│   ├── dashboard/  # métricas e gráficos
│   ├── decks/      # baralhos, cards, editor e importação
│   ├── study/      # sessão de estudo com FSRS
│   └── settings/   # perfil, aparência e preferências
├── i18n/           # configuração e traduções (pt-BR, en-US)
├── lib/            # analytics, erros, scheduling, supabase, formatos
├── providers/      # tema e barra do topo
├── services/       # injeção de dependências
└── test/           # setup, render com providers e serviços falsos
```

Cada feature segue a mesma estrutura: `schemas/` → `api/` → `hooks/` → `components/` → `pages/`, exposta por um `index.ts`.

## Qualidade e testes

- **TDD obrigatório:** todo comportamento nasce de um teste (Red → Green → Refactor).
- **Testes por camada:** funções puras e schemas sem React, adapters com client mockado, hooks com `renderHook` e componentes com Testing Library buscando por papel e texto, como o usuário vê.
- **Sem rede nos testes:** Supabase e PostHog são substituídos por serviços falsos.
- **Guardas automáticas:** testes que falham se as traduções divergirem entre idiomas ou se houver comentários no código.

```bash
bun run test:run && bun run typecheck && bun run lint && bun run format:check
```

## Convenções

- **Commits** no padrão [Conventional Commits](https://www.conventionalcommits.org): `feat(settings): add study preferences`.
- **Tudo traduzido:** nenhum texto visível escrito direto no código.
- **Componentes shadcn/ui** com suporte a tema claro e escuro, usando só tokens semânticos.
- **Sem comentários no código:** nomes claros, testes descritivos e decisões documentadas no `DOC.md`.
- **Banco versionado:** toda mudança de schema por migration, com RLS em todas as tabelas.

## Status do projeto

| Parte                                             | Status                                           |
| ------------------------------------------------- | ------------------------------------------------ |
| Interface de todas as telas                       | ✅ Pronta                                        |
| Autenticação (Supabase)                           | ✅ Integrada                                     |
| Agendamento FSRS                                  | ✅ Funcionando no app                            |
| Analytics e error tracking                        | ✅ Configurados                                  |
| Baralhos, cards, revisões e preferências no banco | 🚧 Em andamento (hoje com dados de demonstração) |
| Recuperar senha, Termos e Privacidade             | 📋 Planejado                                     |

## Documentação

- **[DOC.md](./DOC.md):** documentação completa do estado atual (funcionalidades, arquitetura, eventos, decisões técnicas e histórico).
- **[CLAUDE.md](./CLAUDE.md):** regras de desenvolvimento do projeto.
- **[design/](./design):** protótipo e prints usados como referência visual.
