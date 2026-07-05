# Documentação Técnica — Portal Egresso IEMA

> **Audiência:** Equipe técnica responsável pela integração entre frontend (React) e backend
> **Status do projeto:** Frontend estruturado com dados mockados, sem integração real com API
> **Data:** Junho de 2026

---

## Sumário

1. [Descrição do Projeto](#1-descrição-do-projeto)
2. [Tipos de Usuários](#2-tipos-de-usuários)
3. [Páginas e Rotas](#3-páginas-e-rotas)
4. [Tecnologias Utilizadas](#4-tecnologias-utilizadas)
5. [Estrutura e Arquitetura](#5-estrutura-e-arquitetura)
6. [Pontos Positivos e Negativos](#6-pontos-positivos-e-negativos)
7. [TODO — O que precisa ser feito](#7-todo--o-que-precisa-ser-feito)

---

## 1. Descrição do Projeto

O **Portal Egresso IEMA** é uma plataforma web voltada à gestão e acompanhamento de egressos (ex-alunos) do IEMA (Instituto Estadual de Educação, Ciência e Tecnologia do Maranhão). O objetivo central é conectar alunos formados com empresas parceiras, facilitando a inserção profissional e o monitoramento de indicadores educacionais e de empregabilidade.

A plataforma atua em três frentes simultâneas:

- **Para o aluno egresso:** permite criar e gerenciar seu perfil, candidatar-se a vagas compatíveis com sua formação, acompanhar candidaturas e acessar trilhas de cursos de capacitação.
- **Para empresas parceiras:** permite publicar vagas, gerenciar candidatos, acompanhar métricas de contratação e acessar relatórios.
- **Para administradores IEMA:** oferece controle total sobre conteúdo público (notícias, depoimentos, carrossel), gestão de usuários (alunos e empresas), criação de trilhas de cursos, gestão de unidades e diretores, e acesso a indicadores gerais do portal.

A plataforma também possui uma **vitrine pública**, acessível sem login, que exibe notícias, empresas parceiras e depoimentos de alunos.

---

## 2. Tipos de Usuários

O sistema possui **4 perfis de usuário**, cada um com acesso e permissões distintas.

### 2.1 Visitante (Público)

- Não precisa de cadastro ou login.
- Acessa apenas a área pública do portal.
- Pode visualizar notícias, empresas parceiras e depoimentos de alunos.
- Ponto de entrada para captação de novos alunos e empresas.

### 2.2 Aluno Egresso (Aluno)

- Cadastrado pela própria plataforma ou pelo administrador.
- Realiza login pelo fluxo `/loginAlunoIEMA`.
- Tem acesso ao painel pessoal com sidebar de navegação.
- Perfil focado em: oportunidades de emprego, candidaturas e capacitação profissional.

### 2.3 Empresa Parceira (Empresa)

- Cadastrada pelo administrador IEMA (não há auto-cadastro de empresas).
- Recebe credenciais de primeiro acesso geradas pelo admin.
- Tem acesso ao painel empresarial com gestão de vagas e candidatos.
- Perfil focado em: publicação de vagas, análise de candidatos e relatórios.

### 2.4 Administrador IEMA (Admin)

- Usuário interno da instituição.
- Acesso ao painel administrativo completo.
- Controla todo o conteúdo do portal, usuários, unidades, cursos e configurações.
- Perfil com maior nível de permissão no sistema.

---

## 3. Páginas e Rotas

O roteamento utiliza **React Router v7** com layouts aninhados (`Outlet`). As rotas são declaradas em `/src/routes/Index.tsx`.

---

### 3.1 Área Pública — `/painel-publico`

**Layout:** `LayoutPortalBublico` (cabeçalho + carrossel + seções + rodapé)
**Usuários:** Visitantes (sem login)

| Rota                                  | Componente       | Descrição                                                                                      |
| ------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------ |
| `/`                                 | Redirect         | Redireciona automaticamente para `/painel-publico`                                             |
| `/painel-publico`                   | Home pública    | Página inicial com carrossel de banners, seção de notícias, empresas parceiras e depoimentos |
| `/painel-publico/noticias`          | TodasNoticias    | Listagem completa de notícias                                                                   |
| `/painel-publico/noticia/:id`       | DetalheNoticia   | Detalhe de uma notícia específica (parâmetro `:id` na URL)                                  |
| `/painel-publico/parceiras`         | TodasParceiras   | Listagem de todas as empresas parceiras                                                          |
| `/painel-publico/depoimentosAlunos` | TodosDepoimentos | Listagem de todos os depoimentos de egressos                                                     |
| `*`                                 | 404              | Página de erro para rotas não encontradas                                                      |

**Funcionalidades disponíveis:**

- Visualizar carrossel de banners dinâmicos
- Ler notícias (listagem e detalhe)
- Ver lista de empresas parceiras
- Ler depoimentos de alunos egressos
- Navegar para login via botão no cabeçalho

**API necessária (por página):**

- Home: `GET /api/slides`, `GET /api/noticias`, `GET /api/empresas`, `GET /api/depoimentos`
- Noticias: `GET /api/noticias`
- Detalhe Notícia: `GET /api/noticias/:id`
- Parceiras: `GET /api/empresas`
- Depoimentos: `GET /api/depoimentos`

---

### 3.2 Autenticação de Alunos

**Usuários:** Alunos egressos

| Rota                           | Componente    | Descrição                            |
| ------------------------------ | ------------- | -------------------------------------- |
| `/loginAlunoIEMA`            | Login         | Formulário de login com email e senha |
| `/cadastroAlunoIEMA`         | CadastroAluno | Formulário de cadastro de novo aluno  |
| `/esqueci-minha-senha-aluno` | EsqueciSenha  | Fluxo de recuperação de senha        |

**Funcionalidades disponíveis:**

- Fazer login com email e senha
- Criar conta (nome, email, telefone, senha, curso, cidade, biografia)
- Recuperar senha por email

**API necessária:**

- `POST /api/auth/login` — autenticação de aluno
- `POST /api/alunos` — cadastro de novo aluno
- `POST /api/auth/esqueci-senha` — solicitar recuperação de senha
- `POST /api/auth/redefinir-senha` — redefinir senha com token

---

### 3.3 Painel do Aluno — `/painelAlunoIEMA`

**Layout:** `LayoutPortalAluno` (sidebar + área de conteúdo)
**Usuários:** Alunos egressos autenticados

| Rota                                         | Componente         | Descrição                                                    |
| -------------------------------------------- | ------------------ | -------------------------------------------------------------- |
| `/painelAlunoIEMA` (index)                 | PerfilAluno        | Página inicial do painel — perfil e resumo                   |
| `/painelAlunoIEMA/perfil`                  | PerfilAluno        | Perfil do aluno com vagas recomendadas e candidaturas recentes |
| `/painelAlunoIEMA/VagasCompativeis`        | VagasCompativeis   | Listagem de vagas compatíveis com o perfil do aluno           |
| `/painelAlunoIEMA/MinhasCandidaturas`      | MinhasCandidaturas | Histórico e status de candidaturas do aluno                   |
| `/painelAlunoIEMA/Curriculo`               | Curriculo          | Página de gestão do currículo                               |
| `/painelAlunoIEMA/ConfiguracaoAluno`       | ConfiguracaoAluno  | Configurações da conta do aluno                              |
| `/painelAlunoIEMA/Trilhasdecursos`         | Trilhasdecursos    | Visão geral de trilhas disponíveis e realizadas              |
| `/painelAlunoIEMA/Trilhasnovas`            | ListaTrilhas       | Listagem completa de trilhas disponíveis                      |
| `/painelAlunoIEMA/Minhastrilhas`           | ListaTrilhas       | Listagem de trilhas já realizadas (com progresso)             |
| `/painelAlunoIEMA/DetalhesCursoTrilha/:id` | DetalhesCurso      | Detalhes de um curso/trilha específico                        |

**Funcionalidades por página:**

**PerfilAluno** — Perfil e Dashboard

- Visualizar e editar foto de perfil
- Editar biografia
- Ver vagas recomendadas com base no perfil
- Ver resumo das candidaturas recentes (com status: em análise, aprovado, rejeitado)
- API: `GET /api/alunos/me`, `PUT /api/alunos/me`, `GET /api/vagas/recomendadas`, `GET /api/candidaturas/recentes`

**VagasCompativeis** — Vagas

- Buscar e filtrar vagas por texto
- Ver detalhes: título, empresa, local, habilidades exigidas, salário
- Candidatar-se a uma vaga
- API: `GET /api/vagas?perfil=:alunoId`, `POST /api/candidaturas`

**MinhasCandidaturas** — Candidaturas

- Listar todas as candidaturas com status (candidato, selecionado, contratado, recusado)
- Filtrar por empresa, cargo, status ou data
- API: `GET /api/candidaturas?aluno=:alunoId`

**Curriculo** — CV

- Gerenciar informações do currículo (página em estruturação)
- API: `GET /api/alunos/me/curriculo`, `PUT /api/alunos/me/curriculo`

**Trilhasdecursos** — Trilhas (visão geral)

- Ver trilhas disponíveis e trilhas já concluídas
- API: `GET /api/trilhas`, `GET /api/trilhas?status=realizada&aluno=:id`

**ListaTrilhas** — Listagem de trilhas

- Listar trilhas com busca
- Ver progresso em trilhas realizadas (barra de progresso)
- API: `GET /api/trilhas?tipo=nova` ou `GET /api/trilhas?tipo=realizada&aluno=:id`

**DetalhesCursoTrilha/:id** — Detalhes do curso

- Ver título, tema, nível, descrição, carga horária, módulos e instrutores
- Iniciar ou continuar trilha
- API: `GET /api/trilhas/:id`, `POST /api/matriculas`

---

### 3.4 Painel da Empresa — `/painel-empresa`

**Layout:** `LayoutPortalEmpresa` (sidebar + área de conteúdo)**Usuários:** Representantes de empresas parceiras autenticados

> **Nota:** Não existe rota de login própria para empresas definida no frontend. A empresa acessa o sistema com credenciais geradas pelo admin. O fluxo de login precisa ser definido.

| Rota                                     | Componente          | Descrição                           |
| ---------------------------------------- | ------------------- | ------------------------------------- |
| `/painel-empresa` (index)              | DashboardEmpresa    | Dashboard com KPIs da empresa         |
| `/painel-empresa/dashboard`            | DashboardEmpresa    | Mesmo que o index                     |
| `/painel-empresa/gestao-vagas`         | GestaodeVagas       | Gerenciamento e publicação de vagas |
| `/painel-empresa/Candidatostalentos`   | TalentosCandidatos  | Visualização de candidatos          |
| `/painel-empresa/historico-relatorios` | HistoricoRelatorios | Relatórios e histórico              |
| `/painel-empresa/configuracao-empresa` | ConfiguracaoEmpresa | Configurações do perfil da empresa  |

**Funcionalidades por página:**

**DashboardEmpresa** — Dashboard

- Ver KPIs: vagas ativas, novas candidaturas, total de contratados, vagas em alerta (prazo próximo)
- Ver lista de inscrições recentes
- Ver vagas próximas do vencimento
- API: `GET /api/empresas/me/dashboard`

**GestaodeVagas** — Vagas

- Listar vagas publicadas (com status, número de candidatos, progresso)
- Criar nova vaga (título, cursos-alvo, limite de candidatos, setor, datas, descrição)
- Vincular trilhas de capacitação a vagas
- API: `GET /api/vagas?empresa=:id`, `POST /api/vagas`, `PUT /api/vagas/:id`, `DELETE /api/vagas/:id`

**TalentosCandidatos** — Candidatos

- Visualizar candidatos por vaga
- API: `GET /api/vagas/:id/candidatos`

**HistoricoRelatorios** — Relatórios

- Acessar histórico de contratações e relatórios
- API: `GET /api/empresas/me/relatorios`

---

### 3.5 Painel Administrativo — `/painel-admin`

**Layout:** `LayoutAdmin` (sidebar expandível com seções + área de conteúdo)
**Usuários:** Administradores IEMA

| Rota                                       | Componente              | Descrição                                        |
| ------------------------------------------ | ----------------------- | -------------------------------------------------- |
| `/painel-admin` (index)                  | DashboardAdmin          | Dashboard administrativo geral                     |
| `/painel-admin/dashboard`                | DashboardAdmin          | Mesmo que o index                                  |
| `/painel-admin/central-noticias`         | CentralNoticias         | CRUD completo de notícias                         |
| `/painel-admin/gestao-depoimentos`       | GestaodeDepoimentos     | Moderação de depoimentos                         |
| `/painel-admin/gestao-alunos`            | GestaodeAlunos          | Gestão de alunos e indicadores de empregabilidade |
| `/painel-admin/insercao-empresas`        | InsercaoDeEmpresas      | Cadastro de empresas parceiras                     |
| `/painel-admin/painel-conexoes`          | PainelDeConexoes        | Gestão de conexões aluno-empresa                 |
| `/painel-admin/deletar-conexoes`         | DeletarConexoes         | Remoção de conexões                             |
| `/painel-admin/painel-slides`            | SlidesAdmin             | Gerenciamento de banners do carrossel              |
| `/painel-admin/cadastrar-unidades`       | CadastrarUnidade        | Cadastro de novas unidades/campi                   |
| `/painel-admin/diretores-unidades`       | DiretoresUnidades       | Gestão de diretores e unidades                    |
| `/painel-admin/cadastrar-trilhas`        | CadastrarTrilhasCursos  | Criação de trilhas de cursos                     |
| `/painel-admin/trilhasAdmin-cadastradas` | TrilhasCadastradasAdmin | Listagem de trilhas cadastradas                    |
| `/painel-admin/configuracoes-portal`     | ConfiguracaoPortal      | Configurações gerais do portal                   |

**Funcionalidades por página:**

**DashboardAdmin** — Dashboard

- Ver estatísticas: total de usuários, acessos hoje, notícias publicadas, empresas cadastradas
- Ver gráfico de barras de acessos por mês (Recharts)
- Ver feed de atualizações recentes
- Atalhos para criar notícia e gerar relatório
- API: `GET /api/admin/dashboard`

**CentralNoticias** — Notícias

- Criar notícia (tag, título, data, link externo, imagem com preview base64, resumo)
- Listar notícias com preview de imagem, tag, data e resumo
- Alterar status: rascunho → publicado → arquivado
- Excluir notícia
- API: `GET /api/noticias`, `POST /api/noticias`, `PUT /api/noticias/:id`, `DELETE /api/noticias/:id`

**GestaodeDepoimentos** — Depoimentos

- Aprovar, editar ou excluir depoimentos de alunos
- API: `GET /api/depoimentos`, `PUT /api/depoimentos/:id`, `DELETE /api/depoimentos/:id`

**GestaodeAlunos** — Alunos

- Cadastrar aluno (nome, curso, instituição, ano de formatura, situação de emprego)
- Listar todos os alunos cadastrados
- Visualizar segmentação: empregados vs desempregados
- API: `GET /api/alunos`, `POST /api/alunos`, `PUT /api/alunos/:id`

**InsercaoDeEmpresas** — Empresas

- Cadastrar empresa (nome, CNPJ com validação de 14 dígitos, setor, cidade, email, status)
- Geração automática de credenciais de primeiro acesso (email como usuário, senha randômica de 8 chars)
- Listar empresas cadastradas
- API: `GET /api/empresas`, `POST /api/empresas`, `PUT /api/empresas/:id`

**PainelDeConexoes / DeletarConexoes** — Conexões

- Gerenciar conexões entre alunos e empresas
- API: `GET /api/conexoes`, `DELETE /api/conexoes/:id`

**SlidesAdmin** — Carrossel

- Criar, editar e reordenar banners do carrossel da home pública
- API: `GET /api/slides`, `POST /api/slides`, `PUT /api/slides/:id`, `DELETE /api/slides/:id`

**CadastrarUnidade / DiretoresUnidades** — Unidades

- Cadastrar novas unidades/campi do IEMA
- Gerenciar diretores por unidade
- API: `GET /api/unidades`, `POST /api/unidades`, `GET /api/diretores`, `POST /api/diretores`

**CadastrarTrilhasCursos / TrilhasCadastradasAdmin** — Trilhas

- Criar trilha de curso com módulos e upload de arquivos
- Vincular trilha a uma unidade e curso
- Listar trilhas já cadastradas
- API: `GET /api/trilhas`, `POST /api/trilhas`, `PUT /api/trilhas/:id`, `DELETE /api/trilhas/:id`

**ConfiguracaoPortal** — Configurações

- Configurações gerais do portal (a definir)
- API: `GET /api/configuracoes`, `PUT /api/configuracoes`

---

## 4. Tecnologias Utilizadas

### Core

| Tecnologia       | Versão | Finalidade                 |
| ---------------- | ------- | -------------------------- |
| React            | 19.2.0  | Biblioteca principal de UI |
| TypeScript       | 5.9.3   | Tipagem estática          |
| React Router DOM | 7.13.0  | Roteamento client-side     |
| Vite             | 7.3.1   | Build tool e dev server    |

### UI e Componentes

| Tecnologia        | Versão | Finalidade                        |
| ----------------- | ------- | --------------------------------- |
| Swiper            | 12.1.2  | Carrossel/slider da home pública |
| Recharts          | 3.8.0   | Gráficos nos dashboards          |
| Lucide React      | 0.577.0 | Ícones principais                |
| React Icons       | 5.5.0   | Biblioteca adicional de ícones   |
| @fontsource/inter | 5.2.8   | Fonte tipográfica                |

### Desenvolvimento

| Tecnologia        | Versão | Finalidade             |
| ----------------- | ------- | ---------------------- |
| ESLint            | 9.39.1  | Linting de código     |
| TypeScript ESLint | 8.48.0  | Regras de lint para TS |

### Estilização

- CSS puro com variáveis customizadas (`var(--cor-destaque)`)
- Cada componente/página tem seu próprio arquivo `Styles.css`
- Sem framework CSS (sem Tailwind, Bootstrap, etc.)
- Layout com Flexbox e Grid

---

## 5. Estrutura e Arquitetura

### 5.1 Organização de Diretórios

```
src/
├── App.tsx                     — Componente raiz (monta router + BotaoTopo)
├── main.tsx                    — Ponto de entrada (ReactDOM.render)
├── routes/
│   └── Index.tsx               — TODAS as rotas definidas aqui (React Router v7)
├── layout/
│   ├── LayoutPortalBublico/    — Layout da área pública
│   ├── LayoutPortalAluno/      — Layout do painel do aluno (sidebar + outlet)
│   ├── LayoutPortalEmpresa/    — Layout do painel da empresa (sidebar + outlet)
│   └── LayoutAdmin/            — Layout do painel admin (sidebar + outlet)
├── pages/
│   ├── Portal/                 — Páginas públicas (sem login)
│   ├── Alunos/                 — Páginas do painel do aluno
│   ├── Parceiras/              — Páginas do painel da empresa
│   └── Admin/                  — Páginas do painel admin
├── components/                 — Componentes reutilizáveis entre páginas
├── bancoFicticio/
│   └── cursosData.ts           — Dados mockados de cursos/trilhas
├── assets/                     — Imagens, logos e ícones estáticos
├── imagensdeTeste/             — Imagens de exemplo para desenvolvimento
└── styles/
    └── global.css              — Estilos globais
```

### 5.2 Padrão de Roteamento

O projeto usa **layouts aninhados** com `<Outlet />` do React Router v7. Cada área do sistema (pública, aluno, empresa, admin) tem um layout próprio que é renderizado como wrapper, e as páginas internas são inseridas no `<Outlet />`.

```
BrowserRouter
└── Routes
    ├── / → redirect para /painel-publico
    ├── /painel-publico → LayoutPortalBublico
    │   ├── (index) → Home
    │   ├── noticias → TodasNoticias
    │   └── ...
    ├── /painelAlunoIEMA → LayoutPortalAluno
    │   ├── (index) → PerfilAluno
    │   └── ...
    ├── /painel-empresa → LayoutPortalEmpresa
    │   └── ...
    └── /painel-admin → LayoutAdmin
        └── ...
```

### 5.3 Gerenciamento de Estado

**Abordagem atual:** `useState` local em cada componente

- Nenhum estado global implementado (sem Context API, Redux, Zustand, etc.)
- Dados mockados hardcoded dentro dos próprios componentes ou em `bancoFicticio/cursosData.ts`
- Sem persistência de dados (sem localStorage, sem cookies, sem API)
- Formulários controlados com `useState` por campo

**O que precisará ser implementado:** Context API ou biblioteca de estado global para armazenar dados do usuário autenticado, token JWT e permissões.

### 5.4 Autenticação (Situação Atual)

**Não há autenticação implementada.** O que existe:

- Formulário de login com campos visuais (sem validação real)
- Redirect hardcoded para `/painelAlunoIEMA` após submit
- Sem token JWT, sem session, sem cookie
- Sem route guards (qualquer pessoa acessa qualquer rota digitando a URL)
- Comentário no código: _"vamos construir a Lógica de autenticação aqui"_

### 5.5 Camada de API

**Não existe camada de API.** O que foi identificado:

- Comentários em código mostrando como seriam as chamadas (`fetch('/api/noticias')`)
- Dados de exemplo em arrays hardcoded dentro dos componentes
- Objeto `CURSOS_DATA` em `bancoFicticio/cursosData.ts` com tipagem TypeScript completa
- Referências a tabelas de banco: `TB01` (unidades), `TB05` (empresas), `TB12CANDIDATURA` (candidaturas)

---

## 6. Pontos Positivos e Negativos

### Pontos Positivos

- **Separação clara por perfil:** A estrutura de pastas e rotas separa bem as áreas de cada tipo de usuário, facilitando a manutenção.
- **Layouts reutilizáveis:** Os 4 layouts com `<Outlet />` eliminam duplicação de código de estrutura (sidebar, cabeçalho, etc.).
- **Componentes reutilizáveis:** `CardCurso`, `BuscadePesquisa`, `PublicarTrilhas` e sidebars estão componentizados e prontos para receber dados reais.
- **TypeScript com tipagem:** O arquivo `cursosData.ts` tem interfaces TypeScript completas. Toda a base de código usa TS, o que facilita a integração com o backend.
- **Comentários de integração:** Existem comentários no código indicando onde e como fazer as chamadas de API, o que mostra intenção de integração pensada.
- **Recharts instalado e configurado:** O gráfico do admin já está renderizando com dados mock — só precisa receber dados reais.
- **Swiper funcionando:** O carrossel já está operacional.

### Pontos Negativos

- **Sem autenticação nem guards de rota:** Qualquer usuário pode acessar `/painel-admin` digitando a URL. Isto é um bloqueador para produção.
- **Dados completamente mockados e espalhados:** Dados hardcoded dentro de componentes dificultam a integração. Precisam ser centralizados em serviços.
- **Sem cliente de API centralizado:** Sem axios configurado, sem fetch wrapper, sem tratamento de erros de rede.
- **Sem estados de loading e erro:** As páginas não têm feedback visual para carregamento ou falha de requisição.
- **Inconsistência de nomenclatura nas rotas:** Mistura de padrões (`painelAlunoIEMA`, `painel-empresa`, `painel-admin`). Algumas rotas usam camelCase, outras kebab-case, outras PascalCase.
- **Rota de login da empresa não existe:** A sidebar da empresa aponta para `/login-empresa`, mas essa rota não foi criada no router.
- **Sem validação de formulários:** Nenhum formulário usa biblioteca de validação (Zod, Yup, React Hook Form). Apenas `required` do HTML.
- **Sem gerenciamento de estado global:** Quando a autenticação for implementada, será necessário refatorar toda a passagem de dados do usuário logado.
- **Nome do componente com typo:** `SediBarAdmin` (deveria ser `SideBarAdmin`) e `LayoutPortalBublico` (deveria ser `LayoutPortalPublico`).

### Sugestões de Melhoria

**Padronização de rotas:**

```
Atual (inconsistente):           Sugerido (kebab-case uniforme):
/painelAlunoIEMA               → /painel-aluno
/painelAlunoIEMA/VagasCompativeis → /painel-aluno/vagas
/painelAlunoIEMA/MinhasCandidaturas → /painel-aluno/candidaturas
/painelAlunoIEMA/Trilhasdecursos → /painel-aluno/trilhas
/painel-empresa/Candidatostalentos → /painel-empresa/candidatos
/loginAlunoIEMA                → /login
/cadastroAlunoIEMA             → /cadastro
```

**Criar rota e página de login unificada** que detecta o tipo de usuário pelo backend, em vez de ter logins separados por perfil.

**Extrair mock data** para um arquivo de serviço/api centralizado, facilitando a substituição por chamadas reais:

```
src/
└── services/
    ├── api.ts          — cliente axios configurado
    ├── authService.ts  — login, logout, refresh token
    ├── noticiasService.ts
    ├── vagasService.ts
    └── trilhasService.ts
```

**Implementar Context de autenticação** antes da integração com API:

```
src/
└── contexts/
    └── AuthContext.tsx  — usuário logado, token, papel (role)
```

---

## 7. TODO — O que precisa ser feito

Lista ordenada por prioridade para viabilizar a integração com o backend.

### Prioridade Alta (bloqueadores para produção)

- [ ] **Implementar autenticação real** — Login com JWT, armazenar token em `httpOnly cookie` ou `localStorage`, criar `AuthContext` global
- [ ] **Implementar route guards** — Redirecionar para login se não autenticado; redirecionar se o usuário não tem permissão para aquela área (ex: aluno tentando acessar `/painel-admin`)
- [ ] **Criar camada de serviços de API** — Configurar axios com `baseURL`, interceptors para token e tratamento de erros HTTP (401, 403, 500)
- [ ] **Criar rota de login para empresas** — A sidebar aponta para `/login-empresa` que não existe
- [ ] **Substituir todos os dados mockados por chamadas reais de API** — Priorizar: noticias, vagas, alunos, trilhas
- [ ] **Adicionar estados de loading e erro** — Todos os fetches precisam de feedback visual (spinner, skeleton, mensagem de erro)

### Prioridade Média (experiência do usuário)

- [ ] **Validação de formulários** — Implementar React Hook Form + Zod nos formulários de: login, cadastro aluno, cadastro vaga, cadastro empresa, cadastro notícia
- [ ] **Página de login para empresa** — Criar fluxo de primeiro acesso com troca de senha obrigatória
- [ ] **Fluxo de recuperação de senha** — A página `/esqueci-minha-senha-aluno` existe mas não está conectada a nenhuma lógica
- [ ] **Upload de imagens real** — O upload de foto de perfil e imagens de notícias usa `FileReader` para preview, mas não envia para servidor
- [ ] **Paginação nas listagens** — Noticias, vagas, alunos e depoimentos não têm paginação
- [ ] **Candidatura a vagas** — O botão "Candidatar-se" existe mas não faz nada

### Prioridade Normal (funcionalidades incompletas)

- [ ] **Página Currículo** — Estrutura existe mas sem implementação
- [ ] **Página Configuração do Aluno** — Estrutura existe mas sem implementação
- [ ] **Página Talentos e Candidatos** (empresa) — Sem implementação
- [ ] **Página Histórico e Relatórios** (empresa) — Sem implementação
- [ ] **Página Configuração da Empresa** — Sem implementação
- [ ] **Página Painel de Conexões** (admin) — Sem implementação completa
- [ ] **Página Configurações do Portal** (admin) — Sem implementação
- [ ] **Página Gestão de Depoimentos** (admin) — Estrutura existe, implementação incompleta
- [ ] **Sistema de notificações** — Nenhuma notificação in-app implementada (ex: vaga nova, candidatura atualizada)

### Melhorias Técnicas

- [ ] **Padronizar nomenclatura de rotas** — Adotar kebab-case em todas as rotas (ver sugestões na seção 6)
- [ ] **Corrigir typos em nomes de componentes** — `SediBarAdmin` → `SideBarAdmin`, `LayoutPortalBublico` → `LayoutPortalPublico`
- [ ] **Configurar variáveis de ambiente** — Criar `.env` com `VITE_API_URL` para apontar para o backend
- [ ] **Implementar gerenciamento de estado global** — Context API ou Zustand para dados do usuário autenticado
- [ ] **Adicionar interceptor de expiração de token** — Logout automático quando o token JWT expirar
- [ ] **Implementar refresh token** — Para evitar que o usuário seja deslogado com frequência
- [ ] **Testes** — Nenhum teste foi encontrado no projeto (unitários ou E2E)
- [ ] **Acessibilidade (a11y)** — Verificar uso de `aria-label`, contraste de cores e navegação por teclado

---

*Documentação gerada com base na análise completa do código-fonte do frontend em Junho de 2026.*
