# Fatec Conecta

Projeto desenvolvido durante o PI do curso de Desenvolvimento de Software Multiplataforma da Fatec Votorantim.

O Fatec Conecta liga demandas da comunidade a projetos desenvolvidos por alunos: a comunidade envia propostas, mediadores analisam e aprovam, alunos desenvolvem os projetos e os resultados concluídos são publicados na vitrine.

Este repositório contém o front-end. A API fica em [conecta-fatec-api](https://github.com/LuckyLabs-Fatec/conecta-fatec-api).

## Tecnologias Utilizadas
- Next.js 16 (App Router) e React 19
- TypeScript
- Tailwind CSS v4
- TanStack Query e Axios
- React Hook Form e Zod
- Base UI e lucide-react
- Vitest, Testing Library e Storybook

## Funcionalidades
- **Envio de propostas** (`/submeter-proposta`): formulário com anexos para a comunidade.
- **Minhas propostas** (`/minhas-propostas`): acompanhamento das propostas enviadas e do parecer do mediador.
- **Acompanhar projetos** (`/acompanhar-projetos`): painel com abas de propostas e projetos, busca, filtros por status e visão adaptada a cada perfil.
  - Mediadores analisam propostas (aprovar, pré-aprovar, pedir informações, rejeitar ou reabrir) sempre com um parecer.
  - Propostas aprovadas viram projetos com curso sugerido pela IA e prazo opcional.
  - Projetos mostram andamento, equipe por grupo, aviso de atraso e são concluídos com relatório final.
- **Atribuições** (`/mediador/atribuicoes` e `/estudante/atribuicoes`): alunos e grupos vinculados a projetos.
- **Vitrine** (`/vitrine`): página pública com os projetos concluídos e autorizados para publicação.
- **Administração** (`/admin/usuarios` e `/admin/cursos`): gestão de usuários e cursos.
- Notificações do ciclo de vida das propostas e menu de acessibilidade (fonte grande, alto contraste e modo de daltonismo).

### Fluxo de propostas e projetos

```text
Enviada ─► Em análise ─► Pré-aprovada ─► Aprovada ─► Projeto (Pendente ► Em desenvolvimento ► Concluído) ─► Vitrine
                  └───────────────┴────────────┴──► Rejeitada ─► (reaberta) Em análise
```

As transições permitidas ficam em `src/domain/proposals/workflow.ts` e espelham as regras validadas pela API. Ao alterar o fluxo, atualize os dois projetos.

## Como Rodar o Projeto
1. Clone o repositório:
   ```bash
   git clone https://github.com/LuckyLabs-Fatec/conecta-fatec.git
   ```
2. Navegue até o diretório do projeto:
    ```bash
    cd conecta-fatec
    ```
3. Crie um arquivo `.env.local` apontando para a API:
    ```env
    NEXT_PUBLIC_CONECTA_FATEC_URL=http://localhost:8080
    CONECTA_FATEC_URL=http://localhost:8080
    ```
4. Instale as dependências:
    ```bash
    npm install
    ```
5. Inicie o servidor de desenvolvimento:
    ```bash
    npm run dev
    ```
6. Abra [http://localhost:3000](http://localhost:3000) no seu navegador para ver o projeto em ação.

Para ter dados de exemplo (incluindo projetos na vitrine), rode `pnpm prisma db seed` na API. Os usuários de teste de cada perfil estão listados no README da API.

## Testes e Qualidade

```bash
npm run test       # testes unitários e de componentes (Vitest)
npm run lint       # ESLint
npm run build      # build de produção
```

## Como Rodar o Storybook

1. Certifique-se de que todas as dependências estão instaladas (veja o passo 4 acima).
2. Inicie o Storybook:
    ```bash
    npm run storybook
    ```
3. Abra [http://localhost:6006](http://localhost:6006) no seu navegador para ver o Storybook.

## Estrutura do Projeto
[Atomic Design](https://medium.com/design-bootcamp/atomic-design-building-better-digital-products-piece-by-piece-8cd9eee04f44)
- `src/app`: páginas da aplicação (App Router) e rotas de API do Next (`src/app/api`).
- `src/domain`: tipos, regras de negócio e mappers da API (propostas, projetos, autenticação, notificações).
- `src/presentation/components`: componentes reutilizáveis organizados em `atoms`, `molecules` e `organisms`.
- `src/presentation/hooks`: hooks de dados com TanStack Query.
- `src/presentation/lib`: cliente HTTP e utilitários.
- `src/middleware.ts`: proteção das rotas autenticadas.
- `src/stories`: arquivos de Storybook para os componentes.
- `public`: arquivos estáticos, como imagens e fontes.
