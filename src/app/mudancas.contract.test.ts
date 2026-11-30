import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COLOR_VISION_FILTER_MODES } from '@/presentation/lib/accessibility';

const source = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('mudancas frontend contracts', () => {
  it('keeps the authenticated header fixed, readable, and admin-friendly', () => {
    const header = source('src/presentation/components/organisms/Header.tsx');
    const globals = source('src/app/globals.css');

    expect(header).toContain("isHomePage ? 'relative z-50' : 'sticky top-0 z-50'");
    expect(header).toContain('usePathname');
    expect(header).toContain('isHomePage');
    expect(header).toContain("{ href: '/acompanhar-projetos', label: 'Propostas' }");
    expect(header).not.toContain("href: '/submeter-proposta'");
    expect(header).not.toContain("href: '/estudante/atribuicoes'");
    expect(header).not.toContain("label: isCommunityUser ? 'Minhas propostas' : 'Ver propostas'");
    expect(header).toContain('!isAuthenticated');
    expect(header).toContain('href="/autenticacao"');
    expect(header).toContain('cps-main-menu-login');
    expect(header).toContain('Login');
    expect(header).toContain("hasPermission('admin') || hasPermission('mediador')");
    expect(header).toContain("isAuthenticated && hasPermission('admin')");
    expect(header).toContain('cps-main-menu-link');
    expect(header).toContain('cps-main-menu-user');
    expect(header).toContain('md:hidden');
    expect(header).toContain('order-first');
    expect(header).toContain('p-1.5');
    expect(header).toContain('Menu size={18}');

    expect(globals).toContain('.cps-main-menu-link');
    expect(globals).toContain('.cps-main-menu-login');
    expect(globals).toContain('background: #b20000');
    expect(globals).toContain('background: #7e0000');
    expect(globals).toContain('min-height: 4rem');
    expect(globals).toContain('box-sizing: border-box');
    expect(globals).toContain('text-decoration: none');
    expect(globals).not.toContain('.cps-main-menu-icon,\n.cps-main-menu-mobile-link');
    expect(globals).not.toContain('.cps-main-menu-icon {\n  align-items: center');
  });

  it('keeps login remembered-email state hydration-safe', () => {
    const login = source('src/app/autenticacao/page.tsx');

    expect(login).toContain("useState('')");
    expect(login).toContain('useState(false)');
    expect(login).toContain('setRememberedEmail(storedEmail)');
    expect(login).toContain('setRememberUser(Boolean(storedEmail))');
    expect(login).not.toContain('useState(readRememberedEmail)');
    expect(login).not.toContain('useState(() => Boolean(readRememberedEmail()))');
  });

  it('allows admins through role-prefixed client pages by using hierarchical permissions', () => {
    const mediatorAssignments = source('src/app/mediador/atribuicoes/page.tsx');
    const mediatorReview = source('src/app/mediador/analise/[id]/page.tsx');
    const studentAssignments = source('src/app/estudante/atribuicoes/page.tsx');

    expect(mediatorAssignments).toContain('hasPermission');
    expect(mediatorAssignments).toContain("canAccessAssignments = hasPermission('mediador')");
    expect(mediatorAssignments).not.toContain("toLowerCase() === 'mediador'");
    expect(mediatorAssignments).not.toContain("!== 'mediador'");

    expect(mediatorReview).toContain('hasPermission');
    expect(mediatorReview).toContain("canReviewIdeas = hasPermission('mediador')");
    expect(mediatorReview).not.toContain("toLowerCase() !== 'mediador'");

    expect(studentAssignments).toContain('hasPermission');
    expect(studentAssignments).toContain("canAccessAssignments = hasPermission('estudante')");
    expect(studentAssignments).not.toContain("toLowerCase() === 'estudante'");
  });

  it('restores the landing hero background and hides project tracking from guests', () => {
    const landing = source('src/app/page.tsx');

    expect(landing).toContain('landing-hero');
    expect(source('src/app/globals.css')).toContain('/images/landing-screen-image.avif');
    expect(landing).not.toContain('images.unsplash.com');
    expect(landing).toContain('bg-cover');
    expect(landing).toContain('{user && (');
    expect(landing).toContain('Acompanhar projetos');
    expect(landing).toContain('justify-center');
    expect(landing).toContain('mx-auto sm:mx-0');
  });

  it('saves profile through the authenticated backend route without the temporary role dropdown', () => {
    const profile = source('src/app/perfil/page.tsx');

    expect(profile).toContain('Salvar alterações');
    expect(profile).toContain('onSave');
    expect(profile).toContain('/auth/register/');
    expect(profile).toContain('phoneIsWhats');
    expect(profile).not.toContain('/api/user-profile/');
    expect(profile).not.toContain('Perfil(PROVISÓRIO)');
    expect(profile).not.toContain('id="role"');
    expect(profile).not.toContain('setEditingRole');
    expect(profile).not.toContain('role:');
  });

  it('restricts profile avatars to direct Imgur image URLs supported by next image', () => {
    const header = source('src/presentation/components/organisms/Header.tsx');
    const profile = source('src/app/perfil/page.tsx');
    const nextConfig = source('next.config.ts');

    expect(nextConfig).toContain("hostname: 'i.imgur.com'");
    expect(header).toContain('from "next/image"');
    expect(profile).toContain('from "next/image"');
    expect(header).toContain('isAllowedAvatarUrl');
    expect(profile).toContain('isAllowedAvatarUrl');
    expect(profile).toContain('URL direta do Imgur');
    expect(profile).toContain('https://i.imgur.com/');
    expect(profile).toContain('show({ kind: \'error\', message: AVATAR_URL_ERROR_MESSAGE })');
    expect(header).toContain('setAvatarError(false)');
    expect(profile).toContain('setAvatarError(false)');
  });

  it('uses white textareas and non-hover disabled fields in proposal form steps', () => {
    const improvement = source('src/presentation/components/organisms/form-steps/ImprovementDetailsStep.tsx');
    const contact = source('src/presentation/components/organisms/form-steps/ContactInfoStep.tsx');
    const input = source('src/presentation/components/atoms/Input.tsx');

    expect(improvement).toContain('bg-white');
    expect(contact).toContain('bg-white');
    expect(contact).toContain('disabled={true}');
    expect(input).toContain("disabled ? 'border-[var(--cps-gray-light)]' : 'border-[var(--cps-gray-light)] hover:border-[var(--cps-blue-base)]'");
  });

  it('adds hover animation to the proposal back button', () => {
    const page = source('src/app/submeter-proposta/page.tsx');

    expect(page).toContain('hover:-translate-x-0.5');
    expect(page).toContain('transition-all');
  });

  it('uses different status filter options for proposals and projects', () => {
    const page = source('src/app/acompanhar-projetos/page.tsx');
    const schema = source('src/domain/projects/schemas/filters.schema.ts');

    expect(schema).toContain('proposalStatusEnum');
    expect(schema).toContain('projectStatusEnum');
    expect(page).toContain('PROPOSAL_FILTERS');
    expect(page).toContain('PROJECT_FILTERS');
    expect(page).toContain('statusFilters: Array<[string, StatusMeta]> = isProjectsTab');
    expect(page).toContain('isSocietyUser');
    expect(page).toContain('isStudentUser');
    expect(page).toContain("isMediator = hasPermission('mediador')");
    expect(page).toContain("forcedProposalStatus: ProposalStatus | undefined = isStudentUser ? 'aprovado' : undefined");
    expect(page).toContain("pageTitle = isSocietyUser ? 'Minhas propostas'");
  });

  it('removes auth side red band, centers forms, remembers only email, and toggles passwords', () => {
    const aside = source('src/presentation/components/organisms/LoginAside.tsx');
    const login = source('src/app/autenticacao/page.tsx');
    const register = source('src/app/cadastro/usuario/page.tsx');

    expect(aside).not.toContain('bg-[var(--cps-red-base)]');
    expect(login).toContain('mx-auto');
    expect(register).toContain('mx-auto');
    expect(login).toContain('rememberedEmail');
    expect(login).toContain('localStorage.setItem');
    expect(login).toContain('showPassword');
    expect(register).toContain('showPassword');
    expect(register).toContain('showConfirmPassword');
  });

  it('calls the admin users API route used by the backend', () => {
    const hook = source('src/presentation/hooks/useAdminUsers.ts');

    expect(hook).toContain("'/users'");
    expect(hook).toContain('`/users/${id}`');
  });

  it('provides global accessibility preferences and isolates VLibras render failures', () => {
    const provider = source('src/presentation/providers/AccessibilityProvider.tsx');
    const vlibras = source('src/presentation/components/atoms/VLibrasWidget.tsx');

    expect(provider).toContain('VLibrasWidget');
    expect(provider).toContain('GlobalAccessibilityMenu');
    expect(provider).toContain('fixed bottom-4 left-4');
    expect(provider).toContain('aria-label="Abrir menu global de acessibilidade"');
    expect(provider).toContain('readAccessibilityPreferences');
    expect(provider).toContain('applyAccessibilityPreferences');
    expect(provider).toContain('restoreDefaultAccessibilityPreferences');
    expect(provider).toContain('a11y-filter-protanopia');
    expect(provider).toContain('a11y-filter-deuteranopia');
    expect(provider).toContain('a11y-filter-tritanopia');
    expect(vlibras).toContain('VLibrasErrorBoundary');
    expect(vlibras).toContain('getDerivedStateFromError');
  });

  it('provides one reusable accessibility preferences panel', () => {
    const panel = source('src/presentation/components/organisms/AccessibilityPanel.tsx');
    const components = source('src/presentation/components/index.ts');

    expect(panel).toContain('Fonte grande');
    expect(panel).toContain('Alto contraste');
    expect(panel).toContain('Modo de daltonismo');
    expect(panel).toContain('Desativado');
    expect(panel).toContain('Acromatomia');
    expect(panel).toContain('Acromatopsia');
    expect(panel).toContain('Deuteranomalia');
    expect(panel).toContain('Protanopia');
    expect(panel).toContain('Protanomalia');
    expect(panel).toContain('Deuteranopia');
    expect(panel).toContain('Tritanomalia');
    expect(panel).toContain('Tritanopia');
    expect(panel).toContain('Restaurar padrão');
    expect(panel).toContain('useAccessibility');
    expect(panel).toContain(
      '<input type="checkbox" checked={largeFont} onChange={onLargeFontChange} />',
    );
    expect(panel).toContain(
      '<input type="checkbox" checked={highContrast} onChange={onHighContrastChange} />',
    );
    expect(panel).toContain('setLargeFont(enabled)');
    expect(panel).toContain('setHighContrast(enabled)');
    expect(panel).toContain('useId');
    expect(panel).toContain('const colorVisionModeId = useId();');
    expect(panel).toContain('htmlFor={colorVisionModeId}');
    expect(panel).toContain('id={colorVisionModeId}');
    expect(panel).toContain('value={colorVisionMode}');
    expect(panel).toContain('onChange={onColorVisionModeChange}');
    expect(panel).toContain('COLOR_VISION_MODES');
    expect(panel).toContain('const COLOR_VISION_LABELS: Record<ColorVisionMode, string>');
    expect(panel).toContain('const COLOR_VISION_OPTIONS = COLOR_VISION_MODES.map((value) => ({');
    expect(panel).toContain('label: COLOR_VISION_LABELS[value]');
    expect(panel).toContain('setColorVisionMode(mode)');
    expect(panel).toContain('onClick={onRestoreDefaults}');
    expect(panel).toContain('restoreDefaults,');
    expect(panel).toContain('restoreDefaults();');
    expect(panel).toContain('onPreferenceChange?: (message: string) => void;');
    expect(panel).toContain('onPreferenceChange?.');
    expect(components).toContain(
      "export { AccessibilityPanel } from './organisms/AccessibilityPanel';",
    );
  });

  it('mounts accessibility globally, bootstraps persisted preferences, and reuses the panel', () => {
    const bootstrap = source(
      'src/presentation/components/atoms/AccessibilityBootstrapScript.tsx',
    );
    const layout = source('src/app/layout.tsx');
    const settings = source('src/app/configuracoes/page.tsx');
    const profile = source('src/app/perfil/page.tsx');
    const globals = source('src/app/globals.css');
    const provider = source('src/presentation/providers/AccessibilityProvider.tsx');

    expect(layout).toContain('AccessibilityProvider');
    expect(layout).toContain('AccessibilityBootstrapScript');
    expect(layout).toContain('<head>');
    expect(layout).toContain('<AccessibilityBootstrapScript />');
    expect(layout).toContain('<html lang="pt-BR" suppressHydrationWarning>');
    expect(layout).toContain('suppressHydrationWarning');
    expect(layout).not.toMatch(/<body[\s\S]*suppressHydrationWarning/);
    expect(layout).toMatch(
      /<AccessibilityProvider>[\s\S]*<ReactQueryProvider>[\s\S]*<ToastProvider>[\s\S]*{children}[\s\S]*<\/ToastProvider>[\s\S]*<\/ReactQueryProvider>[\s\S]*<\/AccessibilityProvider>/,
    );

    expect(settings).toContain('<AccessibilityPanel');
    expect(settings).toContain('onPreferenceChange');
    expect(settings).toContain("show({ kind: 'info', message })");
    expect(settings).not.toContain('const applyA11y');
    expect(settings).not.toContain('const [largeFont');
    expect(settings).not.toContain('const [highContrast');
    expect(settings).not.toContain('onToggleLargeFont');
    expect(settings).not.toContain('onToggleHighContrast');
    expect(settings).not.toContain('restoreDefaults');

    expect(profile).toContain('<AccessibilityPanel');
    expect(profile).not.toContain('const applyA11y');
    expect(profile).not.toContain('const [largeFont');
    expect(profile).not.toContain('const [highContrast');
    expect(profile).not.toContain('onToggleLargeFont');
    expect(profile).not.toContain('onToggleHighContrast');

    expect(globals).toMatch(/body \{[^}]*font-size: 1rem;[^}]*line-height: 1\.5;[^}]*\}/);
    expect(globals).toContain('html.a11y-large-font {\n  font-size: 112.5%;');

    expect(globals).toContain(
      'html.a11y-color-vision-protanopia {\n  filter: url("#a11y-filter-protanopia");\n}',
    );
    expect(globals).toContain(
      'html.a11y-color-vision-deuteranopia {\n  filter: url("#a11y-filter-deuteranopia");\n}',
    );
    expect(globals).toContain(
      'html.a11y-color-vision-tritanopia {\n  filter: url("#a11y-filter-tritanopia");\n}',
    );
    expect(
      Array.from(
        globals.matchAll(/html\.a11y-color-vision-([\w-]+) \{/g),
        ([, mode]) => mode,
      ),
    ).toEqual([...COLOR_VISION_FILTER_MODES]);
    expect(
      Array.from(provider.matchAll(/<filter id="a11y-filter-([\w-]+)">/g), ([, mode]) => mode),
    ).toEqual([...COLOR_VISION_FILTER_MODES]);

    expect(bootstrap).toContain('ACCESSIBILITY_CLASSES');
    expect(bootstrap).toContain('ACCESSIBILITY_STORAGE_KEYS');
    expect(bootstrap).toContain('COLOR_VISION_FILTER_MODES');
    expect(bootstrap).toContain('JSON.stringify');
    expect(bootstrap).toContain('localStorage.getItem(config.storageKeys.largeFont)');
    expect(bootstrap).toContain('localStorage.getItem(config.storageKeys.highContrast)');
    expect(bootstrap).toContain('localStorage.getItem(config.storageKeys.colorVision)');
    expect(bootstrap).toContain('config.colorVisionModes.includes(mode)');
    expect(bootstrap).toContain('config.classes.colorVisionPrefix + mode');
    expect(bootstrap).toContain('try {');
    expect(bootstrap).toContain('catch');
    expect(bootstrap).toContain('document.documentElement');
    expect(bootstrap).not.toContain('document.body');
    expect(bootstrap).not.toContain('DOMContentLoaded');
  });

  it('exposes accessibility controls in the global CPS header', () => {
    const header = source('src/presentation/components/organisms/Header.tsx');

    expect(header).toContain('Accessibility');
    expect(header).toContain('colorVisionMode');
    expect(header).toContain('setColorVisionMode');
    expect(header).toContain('aria-label="Abrir configurações de acessibilidade"');
    expect(header).toContain('aria-controls="header-accessibility-menu"');
    expect(header).toContain('id="header-accessibility-menu"');
    expect(header).toContain('Acromatomia');
    expect(header).toContain('Acromatopsia');
    expect(header).toContain('Deuteranomalia');
    expect(header).toContain('Protanopia');
    expect(header).toContain('Protanomalia');
    expect(header).toContain('Deuteranopia');
    expect(header).toContain('Tritanomalia');
    expect(header).toContain('Tritanopia');
    expect(header).toContain('Restaurar');
  });
});
