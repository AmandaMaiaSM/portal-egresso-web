# Portal de Egressos — Web

Front-end do Portal de Egressos, construído com **React 19 + TypeScript + Vite**.
A aplicação reúne quatro áreas: portal público, área do aluno/egresso, área das empresas parceiras e painel administrativo.

## Tecnologias principais

- [Vite](https://vite.dev/) — bundler e servidor de desenvolvimento
- [React 19](https://react.dev/) + [React Router DOM 7](https://reactrouter.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [Axios](https://axios-http.com/) — comunicação com a API
- [Recharts](https://recharts.org/), [Swiper](https://swiperjs.com/), [Lucide](https://lucide.dev/) e [React Icons](https://react-icons.github.io/react-icons/) para UI

## Pré-requisitos

- **Node.js 20+** (recomendado 20 LTS ou superior)
- **npm** (acompanha o Node)
- Uma instância do **back-end do Portal de Egressos** em execução, pois o front consome a API definida em `VITE_API_URL`.

---

## Fluxo para iniciar o projeto (do zero)

Passos para quem acabou de clonar o repositório:

### 1. Entrar na pasta do projeto

```bash
cd portal-egresso-web
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar as variáveis de ambiente

Copie o arquivo de exemplo e ajuste os valores:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# Linux / macOS
cp .env.example .env
```

Edite o `.env` e aponte para o endereço da sua API:

```env
VITE_API_URL=http://localhost:3000/api
```

> ⚠️ O `.env` **não** é versionado. Sem a variável `VITE_API_URL`, o Axios (`src/services/api.ts`) fica sem `baseURL` e as requisições falham.

### 4. Rodar em modo de desenvolvimento

```bash
npm run dev
```

O Vite sobe o servidor local (por padrão em `http://localhost:5173`) com Hot Module Replacement (HMR). A URL exata aparece no terminal.

---

## Scripts disponíveis

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento com HMR |
| `npm run build` | Verifica os tipos (`tsc -b`) e gera o build de produção em `dist/` |
| `npm run preview` | Sobe um servidor local para visualizar o build de produção |
| `npm run lint` | Roda o ESLint em todo o projeto |

---

## Fluxo para gerar o build de produção

```bash
npm run build      # gera a pasta dist/
npm run preview    # (opcional) testa o build localmente
```

O conteúdo da pasta `dist/` é o que deve ser publicado em qualquer hospedagem de arquivos estáticos.

---

## Variáveis de ambiente

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `VITE_API_URL` | URL base da API do back-end (usada pelo Axios) | `http://localhost:3000/api` |

Toda variável exposta ao front deve começar com o prefixo `VITE_` (exigência do Vite).

---

## Estrutura resumida

```text
src/
├── components/   # Componentes reutilizáveis
├── contexts/     # Contextos globais (ex.: AuthContext)
├── hooks/        # Hooks customizados
├── layout/       # Layouts das áreas (Público, Aluno, Empresa, Admin)
├── pages/        # Páginas por área (Portal, Alunos, Parceiras, Admin)
├── routes/       # Definição das rotas
├── services/     # Cliente HTTP central (api.ts)
├── types/        # Tipagens compartilhadas
└── utils/        # Funções utilitárias
```

## Autenticação

O login guarda o `token` no `localStorage`. Esse token é anexado automaticamente
a cada requisição pelo interceptor do Axios em `src/services/api.ts`. Se a API
responder `401`, a sessão é limpa e o usuário é redirecionado para `/login`.
