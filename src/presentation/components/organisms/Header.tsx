'use client';
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/presentation/hooks/useAuth";
import { isAllowedAvatarUrl } from "@/presentation/lib/avatar-url";
import { COLOR_VISION_MODES, type ColorVisionMode } from "@/presentation/lib/accessibility";
import { useAccessibility } from "@/presentation/providers/AccessibilityProvider";
import { NotificationBell } from "@/presentation/components/molecules/NotificationBell";
import { Accessibility, ChevronDown, User, LogOut, Settings, Menu, X } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";

const COLOR_VISION_LABELS: Record<ColorVisionMode, string> = {
  none: 'Desativado',
  acromatomia: 'Acromatomia',
  acromatopsia: 'Acromatopsia',
  deuteranomalia: 'Deuteranomalia',
  protanopia: 'Protanopia',
  protanomalia: 'Protanomalia',
  deuteranopia: 'Deuteranopia',
  tritanomalia: 'Tritanomalia',
  tritanopia: 'Tritanopia',
};

export const Header = () => {
  const { user, logout, isAuthenticated, hasPermission } = useAuth();
  const {
    colorVisionMode,
    highContrast,
    largeFont,
    restoreDefaults,
    setColorVisionMode,
    setHighContrast,
    setLargeFont,
  } = useAccessibility();
  const pathname = usePathname();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAccessibilityOpen, setIsAccessibilityOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const closeNotifications = useCallback(() => setIsNotificationsOpen(false), []);
  const [avatarError, setAvatarError] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const avatarUrl = user?.user_metadata.avatar ?? '';
  const canRenderAvatar = Boolean(avatarUrl) && isAllowedAvatarUrl(avatarUrl) && !avatarError;

  const isHomePage = pathname === '/';
  const navigationLinks = [
    { href: '/vitrine', label: 'Vitrine' },
    isAuthenticated
      ? { href: '/acompanhar-projetos', label: 'Propostas' }
      : null,
    isAuthenticated && (hasPermission('admin') || hasPermission('mediador'))
      ? { href: '/mediador/atribuicoes', label: 'Atribuir Grupos' }
      : null,
    isAuthenticated && hasPermission('admin')
      ? { href: '/admin/usuarios', label: 'Administração' }
      : null,
  ].filter((link): link is { href: string; label: string } => Boolean(link));

  const handleLogout = async () => {
    await logout();
    setIsDropdownOpen(false);
    setIsAccessibilityOpen(false);
    setIsMobileMenuOpen(false);
    setIsNotificationsOpen(false);
    window.location.href = '/';
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
        setIsAccessibilityOpen(false);
        setIsMobileMenuOpen(false);
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    queueMicrotask(() => setAvatarError(false));
  }, [avatarUrl]);

  return (
    <header ref={headerRef} className={`${isHomePage ? 'relative z-50' : 'sticky top-0 z-50'} bg-[var(--cps-red-base)] text-white shadow-[var(--cps-shadow-1)]`}>
      <div className="flex min-h-16 items-stretch justify-between gap-2 px-4 md:gap-3 md:px-6">
        <div className="flex min-w-0 items-stretch gap-6">
          {navigationLinks.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen((isOpen) => !isOpen);
                setIsDropdownOpen(false);
                setIsAccessibilityOpen(false);
                setIsNotificationsOpen(false);
              }}
              className="cps-main-menu-icon order-first p-1.5 md:hidden"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={isMobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {isMobileMenuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          )}
          <Link href="/" className="flex min-w-0 items-center gap-3 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-[var(--cps-red-base)] sm:h-10 sm:w-10 sm:text-sm">
              CPS
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[10px] font-medium uppercase tracking-wide text-white/80 sm:text-xs">
                Centro Paula Souza
              </span>
              <span className="block truncate font-[var(--font-heading)] text-lg font-bold text-white sm:text-2xl">
                Fatec Conecta
              </span>
            </span>
          </Link>

          {navigationLinks.length > 0 && (
            <nav className="cps-main-menu hidden md:flex">
              {navigationLinks.map((link) => (
                <Link key={link.href} href={link.href} className="cps-main-menu-link">
                  {link.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="flex shrink-0 items-stretch">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsAccessibilityOpen((isOpen) => !isOpen);
                setIsDropdownOpen(false);
                setIsMobileMenuOpen(false);
                setIsNotificationsOpen(false);
              }}
              className="cps-main-menu-user px-3"
              aria-expanded={isAccessibilityOpen}
              aria-controls="header-accessibility-menu"
              aria-haspopup="true"
              aria-label="Abrir configurações de acessibilidade"
            >
              <Accessibility size={18} aria-hidden="true" />
              <span className="hidden lg:block">Acessibilidade</span>
              <ChevronDown size={16} className={`transition-transform ${isAccessibilityOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            {isAccessibilityOpen && (
              <div
                id="header-accessibility-menu"
                className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-lg border border-[var(--cps-gray-light)] bg-white text-[var(--cps-gray-text)] shadow-[var(--cps-shadow-1)]"
              >
                <div className="border-b border-[var(--cps-gray-light)] px-4 py-3">
                  <p className="font-medium text-[var(--cps-blue-base)]">Acessibilidade CPS</p>
                </div>

                <div className="flex flex-col gap-3 p-4">
                  <label className="flex items-center justify-between gap-3">
                    <span>Fonte grande</span>
                    <input
                      type="checkbox"
                      checked={largeFont}
                      onChange={(event) => setLargeFont(event.target.checked)}
                    />
                  </label>

                  <label className="flex items-center justify-between gap-3">
                    <span>Alto contraste</span>
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={(event) => setHighContrast(event.target.checked)}
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span>Modo de daltonismo</span>
                    <select
                      value={colorVisionMode}
                      onChange={(event) => setColorVisionMode(event.target.value as ColorVisionMode)}
                      className="rounded border border-[var(--cps-gray-light)] bg-white px-3 py-2"
                    >
                      {COLOR_VISION_MODES.map((mode) => (
                        <option key={mode} value={mode}>
                          {COLOR_VISION_LABELS[mode]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={restoreDefaults}
                    className="rounded border border-[var(--cps-gray-light)] px-3 py-2 text-left text-[var(--cps-red-base)] hover:bg-[var(--cps-silver-base)]"
                  >
                    Restaurar
                  </button>
                </div>
              </div>
            )}
          </div>

          {isAuthenticated && user && (
            <NotificationBell
              enabled={isAuthenticated}
              isOpen={isNotificationsOpen}
              onToggle={() => {
                setIsNotificationsOpen((isOpen) => !isOpen);
                setIsDropdownOpen(false);
                setIsAccessibilityOpen(false);
                setIsMobileMenuOpen(false);
              }}
              onClose={closeNotifications}
            />
          )}

          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => {
                  setIsDropdownOpen(!isDropdownOpen);
                  setIsMobileMenuOpen(false);
                  setIsAccessibilityOpen(false);
                  setIsNotificationsOpen(false);
                }}
                className="cps-main-menu-user"
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
              >
                {canRenderAvatar ? (
                  <Image
                    src={avatarUrl}
                    alt={`Avatar de ${user.user_metadata.name ?? 'Usuário'}`}
                    width={32}
                    height={32}
                    className="rounded-full border border-[var(--cps-gray-light)] object-cover"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/70">
                    <User size={16} className="text-white" />
                  </div>
                )}
                <span className="hidden md:block font-medium">{user.user_metadata.name}</span>
                <ChevronDown size={16} className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 z-50 mt-2 w-56 rounded-[24px] border border-[var(--cps-gray-light)] bg-white text-[var(--cps-gray-text)] shadow-[var(--cps-shadow-1)] overflow-hidden">
                  <div className="px-4 py-3 border-b border-[var(--cps-gray-light)]">
                    <p className="font-medium break-normal text-[var(--cps-blue-base)]">{user.user_metadata.name}</p>
                    <p className="text-sm text-[var(--cps-gray-text)] break-all">{user.email}</p>
                  </div>

                  <div>
                    <Link href="/perfil" onClick={() => setIsDropdownOpen(false)} className="w-full flex items-center gap-2 px-4 py-2 hover:bg-[var(--cps-gray-hover)] transition-colors">
                      <User size={16} />
                      <span>Meu Perfil</span>
                    </Link>
                    <Link href="/configuracoes" onClick={() => setIsDropdownOpen(false)} className="w-full flex items-center gap-2 px-4 py-2 hover:bg-[var(--cps-gray-hover)] transition-colors">
                      <Settings size={16} />
                      <span>Configurações</span>
                    </Link>
                    <hr className="border-[var(--cps-gray-light)]" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-3 text-[var(--cps-red-base)] hover:bg-[var(--cps-feedback-cancelled-light)] transition-colors"
                    >
                      <LogOut size={16} />
                      <span>Sair</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : !isAuthenticated ? (
            <Link href="/autenticacao" className="cps-main-menu-login">
              Login
            </Link>
          ) : null}
        </div>
      </div>

      {isMobileMenuOpen && navigationLinks.length > 0 && (
        <nav id="mobile-navigation" className="border-t bg-[var(--cps-red-base)] px-4 py-3 shadow-[var(--cps-shadow-1)] md:hidden">
          <div className="flex flex-col gap-1">
            {navigationLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="cps-main-menu-mobile-link"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
