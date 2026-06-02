function bootstrapAccessibility() {
  const applyPersistedPreferences = () => {
    try {
      const body = document.body;

      if (!body) return;

      if (localStorage.getItem('a11y-large-font') === '1') {
        body.classList.add('a11y-large-font');
      }

      if (localStorage.getItem('a11y-high-contrast') === '1') {
        body.classList.add('a11y-high-contrast');
      }

      const mode = localStorage.getItem('a11y-color-vision');

      if (mode && ['protanopia', 'deuteranopia', 'tritanopia'].includes(mode)) {
        body.classList.add(`a11y-color-vision-${mode}`);
      }
    } catch {
      // Storage can be unavailable in restricted browser contexts.
    }
  };

  if (document.body) {
    applyPersistedPreferences();
  } else {
    document.addEventListener('DOMContentLoaded', applyPersistedPreferences, { once: true });
  }
}

export function AccessibilityBootstrapScript() {
  return <script dangerouslySetInnerHTML={{ __html: `(${bootstrapAccessibility.toString()})();` }} />;
}
