import { z } from 'zod';
import { PROJECT_STATUSES } from '../types';
import { PROPOSAL_STATUSES } from '../../proposals/types';

export const projectStatusEnum = PROJECT_STATUSES;
export const proposalStatusEnum = PROPOSAL_STATUSES;
export const dashboardStatusEnum = [...projectStatusEnum, ...proposalStatusEnum] as const;

const SelectWithEmpty = <T extends readonly [string, ...string[]]>(values: T) =>
  z.union([z.literal(''), z.enum(values)]);

export const projectsFiltersSchema = z.object({
  status: SelectWithEmpty(dashboardStatusEnum).default(''),
  search: z
    .string()
    .trim()
    .max(100, { message: 'Busca muito longa (máx. 100)' })
    .refine((val) => val === '' || val.length >= 2, {
      message: 'Digite pelo menos 2 caracteres',
    })
    .default(''),
});

export type ProjectsFiltersSchema = z.infer<typeof projectsFiltersSchema>;
export type ProjectsFiltersFormValues = z.input<typeof projectsFiltersSchema>;
