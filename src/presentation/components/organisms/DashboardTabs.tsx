import { FileText, FolderKanban } from 'lucide-react';

type DashboardTab = 'proposals' | 'projects';

interface DashboardTabsProps {
    activeTab: DashboardTab;
    onTabChange: (tab: DashboardTab) => void;
    projectsDisabled?: boolean;
}

const TABS: { id: DashboardTab; label: string; icon: typeof FileText }[] = [
    { id: 'proposals', label: 'Propostas', icon: FileText },
    { id: 'projects', label: 'Projetos', icon: FolderKanban },
];

export const DashboardTabs = ({ activeTab, onTabChange, projectsDisabled = false }: DashboardTabsProps) => (
    <div role="tablist" aria-label="Propostas e projetos" className="mb-6 inline-flex rounded-[30px] bg-white p-1 shadow-[var(--cps-shadow-1)]">
        {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            const disabled = id === 'projects' && projectsDisabled;

            return (
                <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    disabled={disabled}
                    title={disabled ? 'Disponível para estudantes e mediadores' : undefined}
                    onClick={() => { if (!disabled) onTabChange(id); }}
                    className={`inline-flex items-center gap-2 rounded-[30px] px-5 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--cps-blue-highlight)] ${isActive
                        ? 'bg-[var(--cps-blue-base)] text-white'
                        : disabled
                            ? 'cursor-not-allowed text-[var(--cps-gray-light)]'
                            : 'text-[var(--cps-gray-text)] hover:bg-[var(--cps-gray-hover)]'
                        }`}
                >
                    <Icon size={16} aria-hidden="true" />
                    {label}
                </button>
            );
        })}
    </div>
);
