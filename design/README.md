# Design — material de referência

Material visual usado para desenvolver as páginas. **Não é código do app**: nada aqui é importado pelo `src/`.

```
design/
├── prototype/                 # HTML geral (pasta completa: index.html, css, js, imagens...)
├── pages/
│   ├── 01-login/
│   │   ├── desktop.png        # print principal
│   │   ├── mobile.png         # (opcional)
│   │   ├── dark.png           # (opcional)
│   │   ├── modal-erro.png     # (opcional) estados / modais / variações
│   │   └── notes.md           # (opcional) comportamento, regras, dúvidas
│   ├── 02-dashboard/
│   └── ...
└── README.md                  # este índice
```

- Uma pasta por página: `<ordem>-<nome-da-pagina>` em kebab-case. A ordem é a sequência de desenvolvimento.
- Dentro dela, prints com nomes que digam o que mostram (`desktop.png`, `mobile.png`, `vazio.png`, `erro.png`...).
- `notes.md` é opcional: use para o que o print não mostra (o que cada botão faz, validações, dados reais, dúvidas).

## Índice de páginas

Atualize ao criar uma pasta de página ou ao implementá-la.

| #   | Página | Pasta | Feature / rota | Status |
| --- | ------ | ----- | -------------- | ------ |
| 01  | Criar conta | `01-criar-conta` | `features/auth` · `/signup` | ✅ implementada |
| 02  | Login | `02-login` | `features/auth` · `/login` | ✅ implementada |
| 03  | Dashboard | `03-dashboard` | `features/dashboard` · `/dashboard` | ✅ implementada (dados mock) |
| 04  | Baralhos | `04-decks` | `features/decks` · `/decks` | ✅ implementada (dados mock) |
| 05  | Editor do baralho (cards + importação) | `05-editor-baralho` | `features/decks` · `/decks/:id` | ✅ implementada (dados mock) |
| 06  | Estudo + sessão concluída | `06-estudo` | `features/study` · `/study/:id` | ✅ implementada (FSRS real, armazenamento mock) |
| 07  | Configurações | `07-configuracoes` | `features/settings` · `/settings` | ✅ implementada (preferências mock; sem protótipo mobile) |
| —   | Home (sem print) | — | `features/home` · `/` | ✅ implementada (criada sem design, na identidade do app) |

Status: ⬜ a fazer · 🟨 em andamento · ✅ implementada
