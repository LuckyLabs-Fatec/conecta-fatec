# Proposal and Project Status Enums

## Objective

Use separate status enums and filters for proposals and projects in the project tracking dashboard. Proposals represent review decisions. Projects represent approved work that can be assigned to a student group and tracked through delivery.

## Domain Rules

Proposal statuses:

- `pre_aprovado`
- `aprovado`
- `rejeitado`
- `em_analise`

Project statuses:

- `em_desenvolvimento`
- `pendente`
- `concluido`

A proposal is never assigned directly. An approved proposal may originate a project. Group assignment belongs exclusively to the project.

## Front-End Design

Replace the broad status unions with domain-specific enums. Keep labels and visual metadata near their respective domains so cards, modals, and filters consume the same source of truth.

The `Acompanhar Projetos` page renders status options according to the selected tab:

- The proposals tab displays only proposal statuses.
- The projects tab displays only project statuses.
- Switching tabs resets the current filter and pagination.

Remove proposal assignment actions and the `atribuida` proposal state. Keep group assignment in the project flow. Update API normalization to translate legacy values while the database migration is deployed, but expose only the new status sets in the interface.

## Compatibility Mapping

Proposal values:

- `SUBMITTED`, `PENDING`, `pendente`, and `aguardando_info` become `em_analise`.
- `IN_REVIEW`, `ANALYSIS`, `UNDER_REVIEW`, and `em_analise` become `em_analise`.
- `PRE_APPROVED` and `pre_aprovado` become `pre_aprovado`.
- `APPROVED`, `aprovada`, and `aprovado` become `aprovado`.
- `REJECTED`, `rejeitada`, and `rejeitado` become `rejeitado`.
- `ASSIGNED` and `atribuida` become `aprovado`, because assignment is no longer a proposal state.

Project values:

- `ACTIVE`, `IN_DEVELOPMENT`, and `em_desenvolvimento` become `em_desenvolvimento`.
- `COMPLETED`, `CLOSED`, `concluido`, and `closed` become `concluido`.
- All other legacy project values become `pendente`.

## Testing

Update schema tests to assert the two distinct filter option lists. Add focused tests for normalization where practical. Run the front-end test suite and lint after the refactor.

## Scope

This change does not add the API operation or interface action that converts an approved proposal into a project. It removes the incorrect proposal assignment flow and preserves project assignment behavior.
