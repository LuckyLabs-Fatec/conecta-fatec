# Global Accessibility Design

## Goal

Add site-wide accessibility support for Brazilian Sign Language through VLibras and offer color-vision modes for protanopia, deuteranopia, and tritanopia. Keep the existing large-font and high-contrast preferences working while making all preferences apply consistently across routes.

## Current State

- `@moreiraste/react-vlibras` is already installed.
- `VLibrasWidget` already wraps the client-side VLibras component but is not mounted.
- The profile and settings pages each implement their own large-font and high-contrast state.
- Accessibility preferences are written to `localStorage`, but no global initializer restores them when users enter another route directly.

## Architecture

Create a client-side accessibility provider mounted in the root layout. It owns the preference state, writes persisted values to `localStorage`, and synchronizes CSS classes on `document.body`.

The provider exposes:

- `largeFont: boolean`
- `highContrast: boolean`
- `colorVisionMode: "none" | "protanopia" | "deuteranopia" | "tritanopia"`
- setters for each preference
- `restoreDefaults()`

The provider mounts `VLibrasWidget` once, so the VLibras control is available on every route without repeating page-level markup.

## User Interface

Extract a reusable accessibility panel and render it in both the profile and settings pages. The panel includes:

- a checkbox for large font
- a checkbox for high contrast
- a labeled select field for color-vision mode
- a restore-defaults button

The select options are:

- `Desativado`
- `Protanopia`
- `Deuteranopia`
- `Tritanopia`

The profile page and settings page show the same current values because both consume the global provider.

## Persistence And Styling

Persist each preference in `localStorage`. When the provider mounts, read the persisted preferences and apply the corresponding body classes.

The body may have:

- `a11y-large-font`
- `a11y-high-contrast`
- exactly one color-vision class: `a11y-color-vision-protanopia`, `a11y-color-vision-deuteranopia`, or `a11y-color-vision-tritanopia`

Selecting `Desativado` removes all color-vision classes. Restoring defaults removes every accessibility class and clears the persisted values.

Define color-vision filters as reusable SVG filter definitions mounted by the provider. CSS body classes apply the matching filter. This preserves the interface's existing component styles while transforming the rendered palette consistently across the site.

## Error Handling

Browser storage access is best-effort. If `localStorage` is unavailable or rejects an operation, accessibility controls still update the current page through body classes. Invalid persisted color-vision values fall back to `none`.

VLibras remains isolated behind its existing wrapper. A VLibras loading failure must not prevent the application content from rendering.

## Testing

Use test-driven development for implementation. Add tests that prove:

- persisted preferences are restored on provider mount
- toggling each setting updates the body classes and persistence
- only one color-vision class can be active at a time
- restore defaults removes classes and persisted values
- invalid persisted color-vision values become `none`
- the root layout mounts the accessibility provider globally
- profile and settings pages use the reusable accessibility panel

Run the focused tests, the full Vitest suite, lint, and the production build before completion.

## Out Of Scope

- Persisting accessibility preferences in the backend
- Adding additional color-vision modes
- Reworking the existing high-contrast palette
- Customizing the third-party VLibras interface
