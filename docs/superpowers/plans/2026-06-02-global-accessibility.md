# Global Accessibility Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mount VLibras across the application and add persistent, site-wide accessibility preferences for protanopia, deuteranopia, and tritanopia.

**Architecture:** Put browser-side class and storage synchronization in a small testable library. Add a client-side React provider that owns accessibility state, mounts one VLibras widget and reusable SVG color filters, then expose the same panel in the profile and settings pages.

**Tech Stack:** TypeScript, React 19, Next.js 16, CSS, Vitest, jsdom, `@moreiraste/react-vlibras`

---

### Task 1: Add Testable Accessibility Preference Synchronization

**Files:**
- Create: `src/presentation/lib/accessibility.ts`
- Create: `src/presentation/lib/accessibility.browser.test.ts`

- [ ] **Step 1: Write failing browser tests**

Create `src/presentation/lib/accessibility.browser.test.ts`:

```ts
// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import {
  applyAccessibilityPreferences,
  readAccessibilityPreferences,
  restoreDefaultAccessibilityPreferences,
} from "./accessibility";

describe("accessibility preferences", () => {
  beforeEach(() => {
    document.body.className = "";
    localStorage.clear();
  });

  it("restores persisted accessibility preferences", () => {
    localStorage.setItem("a11y-large-font", "1");
    localStorage.setItem("a11y-high-contrast", "1");
    localStorage.setItem("a11y-color-vision", "deuteranopia");

    expect(readAccessibilityPreferences()).toEqual({
      largeFont: true,
      highContrast: true,
      colorVisionMode: "deuteranopia",
    });
  });

  it("falls back to no color-vision filter for invalid storage values", () => {
    localStorage.setItem("a11y-color-vision", "invalid");

    expect(readAccessibilityPreferences().colorVisionMode).toBe("none");
  });

  it("applies only the selected color-vision class and persists it", () => {
    document.body.classList.add("a11y-color-vision-protanopia");

    applyAccessibilityPreferences({
      largeFont: true,
      highContrast: false,
      colorVisionMode: "tritanopia",
    });

    expect(document.body.classList.contains("a11y-large-font")).toBe(true);
    expect(document.body.classList.contains("a11y-high-contrast")).toBe(false);
    expect(document.body.classList.contains("a11y-color-vision-protanopia")).toBe(false);
    expect(document.body.classList.contains("a11y-color-vision-tritanopia")).toBe(true);
    expect(localStorage.getItem("a11y-color-vision")).toBe("tritanopia");
  });

  it("removes all accessibility classes and storage values when defaults are restored", () => {
    applyAccessibilityPreferences({
      largeFont: true,
      highContrast: true,
      colorVisionMode: "protanopia",
    });

    restoreDefaultAccessibilityPreferences();

    expect(document.body.className).toBe("");
    expect(localStorage.length).toBe(0);
  });
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `pnpm vitest run src/presentation/lib/accessibility.browser.test.ts`

Expected: FAIL because `./accessibility` does not exist.

- [ ] **Step 3: Add minimal preference synchronization**

Create `src/presentation/lib/accessibility.ts` with:

```ts
export const COLOR_VISION_MODES = [
  "none",
  "protanopia",
  "deuteranopia",
  "tritanopia",
] as const;

export type ColorVisionMode = (typeof COLOR_VISION_MODES)[number];

export interface AccessibilityPreferences {
  largeFont: boolean;
  highContrast: boolean;
  colorVisionMode: ColorVisionMode;
}

export const DEFAULT_ACCESSIBILITY_PREFERENCES: AccessibilityPreferences = {
  largeFont: false,
  highContrast: false,
  colorVisionMode: "none",
};

const booleanKeys = ["a11y-large-font", "a11y-high-contrast"] as const;
const colorVisionKey = "a11y-color-vision";
const colorVisionClasses = COLOR_VISION_MODES
  .filter((mode) => mode !== "none")
  .map((mode) => `a11y-color-vision-${mode}`);

const isColorVisionMode = (value: string | null): value is ColorVisionMode =>
  COLOR_VISION_MODES.includes(value as ColorVisionMode);

const setStoredBoolean = (key: (typeof booleanKeys)[number], value: boolean) => {
  if (value) localStorage.setItem(key, "1");
  else localStorage.removeItem(key);
};

export const readAccessibilityPreferences = (): AccessibilityPreferences => {
  try {
    const colorVisionMode = localStorage.getItem(colorVisionKey);
    return {
      largeFont: localStorage.getItem("a11y-large-font") === "1",
      highContrast: localStorage.getItem("a11y-high-contrast") === "1",
      colorVisionMode: isColorVisionMode(colorVisionMode) ? colorVisionMode : "none",
    };
  } catch {
    return DEFAULT_ACCESSIBILITY_PREFERENCES;
  }
};

export const applyAccessibilityPreferences = (preferences: AccessibilityPreferences) => {
  document.body.classList.toggle("a11y-large-font", preferences.largeFont);
  document.body.classList.toggle("a11y-high-contrast", preferences.highContrast);
  document.body.classList.remove(...colorVisionClasses);
  if (preferences.colorVisionMode !== "none") {
    document.body.classList.add(`a11y-color-vision-${preferences.colorVisionMode}`);
  }

  try {
    setStoredBoolean("a11y-large-font", preferences.largeFont);
    setStoredBoolean("a11y-high-contrast", preferences.highContrast);
    if (preferences.colorVisionMode === "none") localStorage.removeItem(colorVisionKey);
    else localStorage.setItem(colorVisionKey, preferences.colorVisionMode);
  } catch {}
};

export const restoreDefaultAccessibilityPreferences = () => {
  applyAccessibilityPreferences(DEFAULT_ACCESSIBILITY_PREFERENCES);
};
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `pnpm vitest run src/presentation/lib/accessibility.browser.test.ts`

Expected: PASS with four tests.

- [ ] **Step 5: Commit**

```bash
git add src/presentation/lib/accessibility.ts src/presentation/lib/accessibility.browser.test.ts
git commit -m "feat: synchronize accessibility preferences"
```

### Task 2: Add The Global Accessibility Provider And VLibras

**Files:**
- Create: `src/presentation/providers/AccessibilityProvider.tsx`
- Modify: `src/presentation/components/atoms/VLibrasWidget.tsx`
- Modify: `src/app/mudancas.contract.test.ts`

- [ ] **Step 1: Write a failing provider contract**

Append to `src/app/mudancas.contract.test.ts`:

```ts
it("provides global accessibility state and mounts VLibras with color filters", () => {
  expect(() => source("src/presentation/providers/AccessibilityProvider.tsx")).not.toThrow();
  const provider = source("src/presentation/providers/AccessibilityProvider.tsx");
  const widget = source("src/presentation/components/atoms/VLibrasWidget.tsx");

  expect(provider).toContain("VLibrasWidget");
  expect(provider).toContain("readAccessibilityPreferences");
  expect(provider).toContain("applyAccessibilityPreferences");
  expect(provider).toContain("restoreDefaultAccessibilityPreferences");
  expect(provider).toContain('id="a11y-filter-protanopia"');
  expect(provider).toContain('id="a11y-filter-deuteranopia"');
  expect(provider).toContain('id="a11y-filter-tritanopia"');
  expect(widget).toContain("VLibrasErrorBoundary");
  expect(widget).toContain("getDerivedStateFromError");
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `pnpm vitest run src/app/mudancas.contract.test.ts`

Expected: FAIL because the provider file does not exist.

- [ ] **Step 3: Add the provider**

Create `src/presentation/providers/AccessibilityProvider.tsx`:

```tsx
"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { VLibrasWidget } from "@/presentation/components/atoms/VLibrasWidget";
import {
  applyAccessibilityPreferences,
  DEFAULT_ACCESSIBILITY_PREFERENCES,
  readAccessibilityPreferences,
  restoreDefaultAccessibilityPreferences,
  type AccessibilityPreferences,
  type ColorVisionMode,
} from "@/presentation/lib/accessibility";

interface AccessibilityContextValue extends AccessibilityPreferences {
  setLargeFont: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  setColorVisionMode: (mode: ColorVisionMode) => void;
  restoreDefaults: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [preferences, setPreferences] = useState(DEFAULT_ACCESSIBILITY_PREFERENCES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const storedPreferences = readAccessibilityPreferences();
    setPreferences(storedPreferences);
    applyAccessibilityPreferences(storedPreferences);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) applyAccessibilityPreferences(preferences);
  }, [hydrated, preferences]);

  const value: AccessibilityContextValue = {
    ...preferences,
    setLargeFont: (largeFont) => setPreferences((current) => ({ ...current, largeFont })),
    setHighContrast: (highContrast) => setPreferences((current) => ({ ...current, highContrast })),
    setColorVisionMode: (colorVisionMode) => setPreferences((current) => ({ ...current, colorVisionMode })),
    restoreDefaults: () => {
      restoreDefaultAccessibilityPreferences();
      setPreferences(DEFAULT_ACCESSIBILITY_PREFERENCES);
    },
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
      <AccessibilityColorFilters />
      <VLibrasWidget forceOnload />
    </AccessibilityContext.Provider>
  );
}

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) throw new Error("useAccessibility must be used within AccessibilityProvider");
  return context;
};

function AccessibilityColorFilters() {
  return (
    <svg aria-hidden="true" className="absolute h-0 w-0">
      <defs>
        <filter id="a11y-filter-protanopia">
          <feColorMatrix values="0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0" />
        </filter>
        <filter id="a11y-filter-deuteranopia">
          <feColorMatrix values="0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0" />
        </filter>
        <filter id="a11y-filter-tritanopia">
          <feColorMatrix values="0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0" />
        </filter>
      </defs>
    </svg>
  );
}
```

Update `VLibrasWidget.tsx`:

```tsx
"use client";

import { Component, type ComponentProps, type ReactNode } from "react";
import VLibras from "@moreiraste/react-vlibras";

interface VLibrasErrorBoundaryProps {
  children: ReactNode;
}

interface VLibrasErrorBoundaryState {
  hasError: boolean;
}

class VLibrasErrorBoundary extends Component<VLibrasErrorBoundaryProps, VLibrasErrorBoundaryState> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export function VLibrasWidget(props: ComponentProps<typeof VLibras>) {
  return (
    <VLibrasErrorBoundary>
      <VLibras {...props} />
    </VLibrasErrorBoundary>
  );
}
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `pnpm vitest run src/app/mudancas.contract.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/presentation/providers/AccessibilityProvider.tsx src/presentation/components/atoms/VLibrasWidget.tsx src/app/mudancas.contract.test.ts
git commit -m "feat: add global accessibility provider"
```

### Task 3: Add One Reusable Accessibility Panel

**Files:**
- Create: `src/presentation/components/organisms/AccessibilityPanel.tsx`
- Modify: `src/presentation/components/index.ts`
- Modify: `src/app/mudancas.contract.test.ts`

- [ ] **Step 1: Write a failing panel contract**

Append:

```ts
it("offers the supported accessibility controls in one reusable panel", () => {
  expect(() => source("src/presentation/components/organisms/AccessibilityPanel.tsx")).not.toThrow();
  const panel = source("src/presentation/components/organisms/AccessibilityPanel.tsx");

  expect(panel).toContain("Fonte grande");
  expect(panel).toContain("Alto contraste");
  expect(panel).toContain("Modo de daltonismo");
  expect(panel).toContain("Desativado");
  expect(panel).toContain("Protanopia");
  expect(panel).toContain("Deuteranopia");
  expect(panel).toContain("Tritanopia");
  expect(panel).toContain("Restaurar padrão");
  expect(panel).toContain("useAccessibility");
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `pnpm vitest run src/app/mudancas.contract.test.ts`

Expected: FAIL because `AccessibilityPanel.tsx` does not exist.

- [ ] **Step 3: Add the reusable panel**

Create `src/presentation/components/organisms/AccessibilityPanel.tsx`:

```tsx
"use client";

import { useAccessibility } from "@/presentation/providers/AccessibilityProvider";
import type { ColorVisionMode } from "@/presentation/lib/accessibility";

interface AccessibilityPanelProps {
  onPreferenceChange?: (message: string) => void;
}

export function AccessibilityPanel({ onPreferenceChange }: AccessibilityPanelProps) {
  const {
    largeFont,
    highContrast,
    colorVisionMode,
    setLargeFont,
    setHighContrast,
    setColorVisionMode,
    restoreDefaults,
  } = useAccessibility();

  const updateColorVisionMode = (mode: ColorVisionMode) => {
    setColorVisionMode(mode);
    onPreferenceChange?.("Modo de daltonismo atualizado");
  };

  return (
    <section className="bg-white border rounded-[30px] shadow-[var(--cps-shadow-1)] p-6">
      <h2 className="text-lg font-semibold mb-4">Acessibilidade</h2>
      <div className="flex flex-col gap-4">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={largeFont} onChange={(event) => setLargeFont(event.target.checked)} />
          <span>Fonte grande</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={highContrast} onChange={(event) => setHighContrast(event.target.checked)} />
          <span>Alto contraste</span>
        </label>
        <label className="flex flex-col gap-1" htmlFor="color-vision-mode">
          <span>Modo de daltonismo</span>
          <select
            id="color-vision-mode"
            value={colorVisionMode}
            onChange={(event) => updateColorVisionMode(event.target.value as ColorVisionMode)}
            className="rounded border border-[var(--cps-gray-light)] bg-white px-3 py-2"
          >
            <option value="none">Desativado</option>
            <option value="protanopia">Protanopia</option>
            <option value="deuteranopia">Deuteranopia</option>
            <option value="tritanopia">Tritanopia</option>
          </select>
        </label>
      </div>
      <button
        type="button"
        onClick={() => {
          restoreDefaults();
          onPreferenceChange?.("Preferências restauradas.");
        }}
        className="mt-6 rounded border border-[var(--cps-gray-light)] px-4 py-2 hover:bg-[var(--cps-silver-base)]"
      >
        Restaurar padrão
      </button>
    </section>
  );
}
```

Export it from `src/presentation/components/index.ts`:

```ts
export { AccessibilityPanel } from "./organisms/AccessibilityPanel";
```

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `pnpm vitest run src/app/mudancas.contract.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/presentation/components/organisms/AccessibilityPanel.tsx src/presentation/components/index.ts src/app/mudancas.contract.test.ts
git commit -m "feat: add accessibility preferences panel"
```

### Task 4: Mount Accessibility Globally And Replace Duplicate Controls

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/configuracoes/page.tsx`
- Modify: `src/app/perfil/page.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/app/mudancas.contract.test.ts`

- [ ] **Step 1: Write failing integration contracts**

Append:

```ts
it("mounts accessibility globally and reuses the panel on profile and settings pages", () => {
  const layout = source("src/app/layout.tsx");
  const profile = source("src/app/perfil/page.tsx");
  const settings = source("src/app/configuracoes/page.tsx");
  const globals = source("src/app/globals.css");

  expect(layout).toContain("AccessibilityProvider");
  expect(profile).toContain("<AccessibilityPanel");
  expect(settings).toContain("<AccessibilityPanel");
  expect(profile).not.toContain("const applyA11y");
  expect(settings).not.toContain("const applyA11y");
  expect(globals).toContain("body.a11y-color-vision-protanopia");
  expect(globals).toContain("body.a11y-color-vision-deuteranopia");
  expect(globals).toContain("body.a11y-color-vision-tritanopia");
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `pnpm vitest run src/app/mudancas.contract.test.ts`

Expected: FAIL because the layout and pages do not use the provider or panel.

- [ ] **Step 3: Mount and style the integration**

Wrap the existing providers in `src/app/layout.tsx`:

```tsx
<AccessibilityProvider>
  <ReactQueryProvider>
    <ToastProvider>{children}</ToastProvider>
  </ReactQueryProvider>
</AccessibilityProvider>
```

Replace the duplicated accessibility sections in profile and settings with `<AccessibilityPanel />`. In settings, pass an `onPreferenceChange` callback that uses the existing toast `show`.

Add to `src/app/globals.css`:

```css
body.a11y-color-vision-protanopia {
  filter: url("#a11y-filter-protanopia");
}

body.a11y-color-vision-deuteranopia {
  filter: url("#a11y-filter-deuteranopia");
}

body.a11y-color-vision-tritanopia {
  filter: url("#a11y-filter-tritanopia");
}
```

- [ ] **Step 4: Run focused tests and verify GREEN**

Run: `pnpm vitest run src/presentation/lib/accessibility.browser.test.ts src/app/mudancas.contract.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app/layout.tsx src/app/configuracoes/page.tsx src/app/perfil/page.tsx src/app/globals.css src/app/mudancas.contract.test.ts
git commit -m "feat: enable accessibility controls across routes"
```

### Task 5: Verify The Complete Feature

**Files:**
- Review only

- [ ] **Step 1: Run full automated tests**

Run: `pnpm test`

Expected: PASS.

- [ ] **Step 2: Run lint**

Run: `pnpm lint`

Expected: PASS without new errors.

- [ ] **Step 3: Run production build**

Run: `pnpm build`

Expected: PASS.

- [ ] **Step 4: Audit requirement coverage**

Confirm:

```text
VLibrasWidget is mounted once by AccessibilityProvider in the root layout.
Large font, high contrast, and color-vision preferences restore from localStorage.
The supported color-vision choices are none, protanopia, deuteranopia, and tritanopia.
Profile and settings render the same reusable AccessibilityPanel.
Only one color-vision body class is active at a time.
Restore defaults clears all accessibility classes and persisted values.
```
