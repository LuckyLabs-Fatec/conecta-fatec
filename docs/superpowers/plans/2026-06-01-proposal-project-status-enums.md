# Proposal and Project Status Enums Front-End Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expose separate proposal and project status enums, render tab-specific filters, and remove proposal assignment from the front end.

**Architecture:** Keep each domain status list in its own type module, use those lists to validate dashboard filters and render UI options, and centralize legacy API normalization in exported mapper helpers. Proposal review ends at approval or rejection; existing group assignment remains a project responsibility.

**Tech Stack:** TypeScript, React, Next.js, React Hook Form, Zod, Vitest

---

### Task 1: Define Narrow Front-End Status Enums and Filter Lists

**Files:**
- Modify: `src/domain/projects/types.ts`
- Modify: `src/domain/proposals/types.ts`
- Modify: `src/domain/projects/schemas/filters.schema.ts`
- Test: `src/domain/projects/schemas/projects.schemas.test.ts`

- [ ] **Step 1: Write failing status list tests**

Replace the broad filter assertion with:

```ts
it("exports separate proposal and project statuses", () => {
  expect(projectStatusEnum).toEqual([
    "em_desenvolvimento",
    "pendente",
    "concluido",
  ]);
  expect(proposalStatusEnum).toEqual([
    "pre_aprovado",
    "aprovado",
    "rejeitado",
    "em_analise",
  ]);
});
```

Add parse assertions for one proposal status and one project status.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `pnpm vitest run src/domain/projects/schemas/projects.schemas.test.ts`

Expected: FAIL because separate enum lists are not exported.

- [ ] **Step 3: Narrow domain types and schema values**

Use:

```ts
export const PROJECT_STATUSES = [
  "em_desenvolvimento",
  "pendente",
  "concluido",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
```

and:

```ts
export const PROPOSAL_STATUSES = [
  "pre_aprovado",
  "aprovado",
  "rejeitado",
  "em_analise",
] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];
```

In `filters.schema.ts`, export `projectStatusEnum`, `proposalStatusEnum`, and a combined dashboard list:

```ts
export const projectStatusEnum = PROJECT_STATUSES;
export const proposalStatusEnum = PROPOSAL_STATUSES;
export const dashboardStatusEnum = [...projectStatusEnum, ...proposalStatusEnum] as const;
```

Use `dashboardStatusEnum` in `projectsFiltersSchema`.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `pnpm vitest run src/domain/projects/schemas/projects.schemas.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/projects/types.ts src/domain/proposals/types.ts src/domain/projects/schemas/filters.schema.ts src/domain/projects/schemas/projects.schemas.test.ts
git commit -m "feat: separate proposal and project status enums"
```

### Task 2: Normalize API Statuses to the New Enums

**Files:**
- Create: `src/domain/projects/status.ts`
- Create: `src/domain/proposals/status.ts`
- Create: `src/domain/projects/status.test.ts`
- Create: `src/domain/proposals/status.test.ts`
- Modify: `src/presentation/hooks/useProjectsDashboard.ts`
- Modify: `src/presentation/hooks/useMyProposals.ts`

- [ ] **Step 1: Write failing normalization tests**

Create focused tests:

```ts
expect(normalizeProjectStatus("ACTIVE")).toBe("em_desenvolvimento");
expect(normalizeProjectStatus("COMPLETED")).toBe("concluido");
expect(normalizeProjectStatus("unexpected")).toBe("pendente");

expect(normalizeProposalStatus("PRE_APPROVED")).toBe("pre_aprovado");
expect(normalizeProposalStatus("APPROVED")).toBe("aprovado");
expect(normalizeProposalStatus("ASSIGNED")).toBe("aprovado");
expect(normalizeProposalStatus("SUBMITTED")).toBe("em_analise");
```

- [ ] **Step 2: Run normalization tests and verify RED**

Run: `pnpm vitest run src/domain/projects/status.test.ts src/domain/proposals/status.test.ts`

Expected: FAIL because the modules do not exist.

- [ ] **Step 3: Extract canonical normalizers**

Create `src/domain/projects/status.ts`:

```ts
import { ProjectStatus } from "./types";

export const normalizeProjectStatus = (status: string): ProjectStatus => {
  switch (status.trim().toUpperCase()) {
    case "ACTIVE":
    case "IN_DEVELOPMENT":
    case "EM_DESENVOLVIMENTO":
      return "em_desenvolvimento";
    case "COMPLETED":
    case "CLOSED":
    case "CONCLUIDO":
      return "concluido";
    default:
      return "pendente";
  }
};
```

Create `src/domain/proposals/status.ts` with equivalent mapping:

```ts
import { ProposalStatus } from "./types";

export const normalizeProposalStatus = (status: string): ProposalStatus => {
  switch (status.trim().toUpperCase()) {
    case "PRE_APPROVED":
    case "PRE_APROVADO":
      return "pre_aprovado";
    case "APPROVED":
    case "APROVADA":
    case "APROVADO":
    case "ASSIGNED":
    case "ATRIBUIDA":
      return "aprovado";
    case "REJECTED":
    case "REJEITADA":
    case "REJEITADO":
      return "rejeitado";
    default:
      return "em_analise";
  }
};
```

Import these helpers from both hooks and remove duplicate local normalizers.

- [ ] **Step 4: Run normalization tests and verify GREEN**

Run: `pnpm vitest run src/domain/projects/status.test.ts src/domain/proposals/status.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/projects/status.ts src/domain/proposals/status.ts src/domain/projects/status.test.ts src/domain/proposals/status.test.ts src/presentation/hooks/useProjectsDashboard.ts src/presentation/hooks/useMyProposals.ts
git commit -m "refactor: centralize status normalization"
```

### Task 3: Render Tab-Specific Dashboard Filters and Narrow Project UI

**Files:**
- Modify: `src/app/acompanhar-projetos/page.tsx`
- Modify: `src/presentation/components/molecules/ProjectCard.tsx`
- Modify: `src/presentation/components/organisms/ProjectModal.tsx`

- [ ] **Step 1: Replace project UI configurations**

Keep only:

```ts
const projectStatusConfig: Record<ProjectStatus, { label: string; color: string }> = {
  em_desenvolvimento: { label: "Em Desenvolvimento", color: "bg-[var(--cps-silver-base)] text-[var(--cps-blue-base)]" },
  pendente: { label: "Pendente", color: "bg-[var(--cps-gray-hover)] text-[var(--cps-blue-base)]" },
  concluido: { label: "Concluído", color: "bg-[var(--cps-feedback-done-light)] text-[var(--cps-feedback-done)]" },
};
```

Use the existing CSS classes for those three statuses.
In `ProjectModal`, allow the coordinator assignment section for `project.status === "pendente"` instead of the removed `"aprovado"` state. Group assignment continues to target projects only.

- [ ] **Step 2: Render filter options according to the selected tab**

In `src/app/acompanhar-projetos/page.tsx`, define label maps for both enums and select the active map:

```ts
const activeStatusConfig = visibleActiveTab === "projects"
  ? projectStatusConfig
  : proposalStatusConfig;
```

Render `Object.entries(activeStatusConfig)` in the status `<select>`. Keep the existing tab-change reset:

```ts
onTabChange={(tab) => { setActiveTab(tab); setPage(1); form.reset(); }}
```

- [ ] **Step 3: Run type checking through the production build**

Run: `pnpm run build`

Expected: FAIL until remaining proposal status consumers are updated in Task 4. Confirm no errors remain in project card, project modal, or dashboard filter rendering.

- [ ] **Step 4: Commit**

```bash
git add src/app/acompanhar-projetos/page.tsx src/presentation/components/molecules/ProjectCard.tsx src/presentation/components/organisms/ProjectModal.tsx
git commit -m "feat: show tab-specific dashboard filters"
```

### Task 4: Remove Proposal Assignment and Update Proposal UI

**Files:**
- Modify: `src/app/acompanhar-projetos/page.tsx`
- Modify: `src/presentation/hooks/useProjectsDashboard.ts`
- Modify: `src/presentation/components/molecules/ProposalCard.tsx`
- Modify: `src/presentation/components/organisms/ProposalModal.tsx`
- Modify: `src/presentation/components/molecules/ProposalFilters.tsx`
- Modify: `src/app/minhas-propostas/page.tsx`
- Modify: `src/presentation/components/organisms/MyProposalsContainer.tsx`
- Modify: `src/app/mediador/analise/[id]/page.tsx`
- Modify: `src/app/api/ideias-simples/[id]/review/route.ts`
- Modify: `src/lib/mock/db.ts`
- Modify: `src/lib/mock/db.test.ts`

- [ ] **Step 1: Replace proposal configurations with the four canonical statuses**

Use:

```ts
const proposalStatusConfig: Record<ProposalStatus, { label: string; color: string }> = {
  pre_aprovado: { label: "Pré-aprovado", color: "bg-[var(--cps-feedback-progress-light)] text-[var(--cps-feedback-progress)]" },
  aprovado: { label: "Aprovado", color: "bg-[var(--cps-feedback-done-light)] text-[var(--cps-feedback-done)]" },
  rejeitado: { label: "Rejeitado", color: "bg-[var(--cps-feedback-cancelled-light)] text-[var(--cps-feedback-cancelled)]" },
  em_analise: { label: "Em Análise", color: "bg-[var(--cps-silver-base)] text-[var(--cps-blue-base)]" },
};
```

Preserve the closest existing CSS classes.

- [ ] **Step 2: Remove direct proposal assignment**

Delete `assignProposalMutation` and `assignProposal` from `useProjectsDashboard`. Remove `handleAssign`, the `assignProposal` destructuring, and `onAssign` usage from `src/app/acompanhar-projetos/page.tsx`. Remove assignment state, assignment form, and the "Atribuir à Turma" action from `ProposalModal`.

The proposal review handler sends:

```ts
if (action === "approve") onUpdateStatus("aprovado", values.message);
if (action === "reject") onUpdateStatus("rejeitado", values.message);
```

- [ ] **Step 3: Align remaining front-end proposal consumers**

In `ProposalFilters`, render the four canonical options. In `minhas-propostas`, count `aprovado` and `rejeitado`. Update the corresponding `MyProposalsContainer` prop keys.

For the local mediator review route, map:

```ts
const newStatus = action === "approve"
  ? "aprovado"
  : action === "reject"
    ? "rejeitado"
    : "em_analise";
```

Update mock proposal fixtures and their tests to use only the four canonical proposal statuses.

- [ ] **Step 4: Run front-end tests**

Run: `pnpm test`

Expected: PASS.

- [ ] **Step 5: Run lint and production build**

Run: `pnpm run lint && pnpm run build`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/app/acompanhar-projetos/page.tsx src/presentation/hooks/useProjectsDashboard.ts src/presentation/components/molecules/ProposalCard.tsx src/presentation/components/organisms/ProposalModal.tsx src/presentation/components/molecules/ProposalFilters.tsx src/app/minhas-propostas/page.tsx src/presentation/components/organisms/MyProposalsContainer.tsx src/app/mediador/analise/'[id]'/page.tsx src/app/api/ideias-simples/'[id]'/review/route.ts src/lib/mock/db.ts src/lib/mock/db.test.ts
git commit -m "feat: remove proposal assignment status"
```

### Task 5: Final Front-End Verification

**Files:**
- Verify only

- [ ] **Step 1: Search for removed status names**

Run:

```bash
rg -n "atribuida|aguardando_info|aprovada|rejeitada|testando|suspenso|aguardando_revisao" src
```

Expected: no matches except explicit legacy compatibility cases in `src/domain/proposals/status.ts`.

- [ ] **Step 2: Run complete verification**

Run:

```bash
pnpm test
pnpm run lint
pnpm run build
```

Expected: all commands PASS.
