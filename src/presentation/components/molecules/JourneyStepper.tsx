import { Check, X } from 'lucide-react';
import type { JourneyStep } from '@/domain/proposals/workflow';

interface JourneyStepperProps {
  steps: Pick<JourneyStep, 'label' | 'state'>[];
  /** Accessible name of the list, e.g. "Andamento da proposta". */
  label: string;
}

const dotClass: Record<JourneyStep['state'], string> = {
  done: 'bg-[var(--cps-blue-base)] border-[var(--cps-blue-base)] text-white',
  current: 'bg-white border-[var(--cps-blue-base)] text-[var(--cps-blue-base)] ring-4 ring-[var(--cps-blue-highlight)]/20',
  upcoming: 'bg-white border-[var(--cps-gray-light)] text-[var(--cps-gray-text)]',
  failed: 'bg-[var(--cps-feedback-cancelled)] border-[var(--cps-feedback-cancelled)] text-white',
};

const stateText: Record<JourneyStep['state'], string> = {
  done: 'concluída',
  current: 'etapa atual',
  upcoming: 'próxima etapa',
  failed: 'encerrada',
};

/** Horizontal progress indicator for the proposal → project journey. */
export const JourneyStepper = ({ steps, label }: JourneyStepperProps) => (
  <ol aria-label={label} className="flex w-full items-start">
    {steps.map((step, index) => {
      const isLast = index === steps.length - 1;
      const lineDone = step.state === 'done';

      return (
        <li key={step.label} className="relative flex flex-1 flex-col items-center text-center">
          {!isLast && (
            <span
              aria-hidden="true"
              className={`absolute left-1/2 top-4 h-0.5 w-full ${lineDone ? 'bg-[var(--cps-blue-base)]' : 'bg-[var(--cps-gray-light)]'}`}
            />
          )}
          <span
            className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold ${dotClass[step.state]}`}
          >
            {step.state === 'done' ? <Check size={16} aria-hidden="true" />
              : step.state === 'failed' ? <X size={16} aria-hidden="true" />
                : index + 1}
          </span>
          <span
            className={`mt-2 px-1 text-xs font-medium leading-tight ${step.state === 'upcoming' ? 'text-[var(--cps-gray-text)]' : 'text-[var(--cps-blue-base)]'}`}
          >
            {step.label}
            <span className="sr-only"> ({stateText[step.state]})</span>
          </span>
        </li>
      );
    })}
  </ol>
);
