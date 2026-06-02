import {
  ACCESSIBILITY_CLASSES,
  ACCESSIBILITY_STORAGE_KEYS,
  COLOR_VISION_FILTER_MODES,
} from '@/presentation/lib/accessibility';

const bootstrapConfig = JSON.stringify({
  classes: ACCESSIBILITY_CLASSES,
  storageKeys: ACCESSIBILITY_STORAGE_KEYS,
  colorVisionModes: COLOR_VISION_FILTER_MODES,
});

const accessibilityBootstrapScript = `
  (() => {
    try {
      const config = ${bootstrapConfig};
      const root = document.documentElement;

      if (localStorage.getItem(config.storageKeys.largeFont) === '1') {
        root.classList.add(config.classes.largeFont);
      }

      if (localStorage.getItem(config.storageKeys.highContrast) === '1') {
        root.classList.add(config.classes.highContrast);
      }

      const mode = localStorage.getItem(config.storageKeys.colorVision);

      if (config.colorVisionModes.includes(mode)) {
        root.classList.add(config.classes.colorVisionPrefix + mode);
      }
    } catch {
      // Storage can be unavailable in restricted browser contexts.
    }
  })();
`;

export function AccessibilityBootstrapScript() {
  return <script dangerouslySetInnerHTML={{ __html: accessibilityBootstrapScript }} />;
}
