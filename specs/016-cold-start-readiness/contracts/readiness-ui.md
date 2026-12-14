# Contract: Readiness UI States and Copy

This contract defines the user-visible readiness states, the exact translation keys, and the accessibility
and motion behavior. Copy MUST exactly match the feature specification's Copy Requirements table.

## Translation Keys

Add these keys to `frontend/src/shared/i18n/resources/en.json` and `es.json`:

| Key | English (exact) | Spanish (exact) |
|---|---|---|
| `readiness.waking.title` | `Starting Walplay` | `Iniciando Walplay` |
| `readiness.waking.body` | `The free server sleeps after a few minutes of inactivity. We're waking it up; the first load can take up to a minute.` | `El servidor gratuito se suspende tras unos minutos sin actividad. Estamos iniciándolo; la primera carga puede tardar hasta un minuto.` |
| `readiness.failure.message` | `We couldn't start the app. Try again.` | `No pudimos iniciar la aplicación. Vuelve a intentarlo.` |

The retry button reuses the existing localized `states.error.retry` label. The offline state reuses the
existing localized `states.error.title`, `states.error.description`, and `states.error.retry` copy; no new
offline string is introduced.

## State Surfaces

### `checking` (before the pre-wake delay)

- Renders the existing normal loading skeleton (`RouteLoadingState`) for backend-dependent pages.
- Exposes `role="status"`, `aria-busy="true"`, and the existing busy label.
- No waking screen is shown.

### `waking` (after `READINESS_PRE_WAKE_DELAY_MS`)

- A calm, neutral, positive panel distinct from an error state.
- Shows the `WalplayLogo` lockup, the exact `readiness.waking.title` as a heading, and the exact
  `readiness.waking.body` as regular on-screen text.
- Shows a subtle indeterminate animation consistent with the existing skeleton/animation patterns.
- Announced once through a polite status region (`role="status"`, `aria-live="polite"`); MUST NOT be a
  repeating `role="alert"`.
- Under `prefers-reduced-motion: reduce`, the animation is minimized or static; the title and body remain
  visible and the starting meaning is preserved.
- No provider-timeout or error wording appears.

### `failed` (deadline reached)

- Shows the exact `readiness.failure.message` as regular on-screen text.
- Shows a visible, keyboard-operable retry action labeled with the existing localized retry copy.
- Uses recoverable error semantics (alert-style region) distinct from the waking presentation.
- Does not transition on its own into a state that claims the content provider failed.

### `offline`

- Shows the connection-appropriate recoverable presentation (existing `states.error` copy) with retry.
- MUST NOT show the waking title, body, or animation, and MUST NOT claim the backend is starting.
- Retry after connectivity returns starts a fresh bounded attempt and loads the requested page without a
  manual reload.

### `ready`

- The waking/failure/offline surfaces are removed automatically.
- The requested page renders and its catalog/search/recommendation/data requests start.
- No manual reload is required.

## Accessibility Requirements

- The waking title and body are real text, not only an accessible name, tooltip, or animation content.
- The waking status is announced once, politely, and is not a noisy repeating alert.
- The failure copy is real text and the retry action has an accessible name.
- The document `lang` reflects the active locale (existing behavior).
- Focus remains usable; the surfaces follow existing `focus-visible` and contrast rules.
- Decorative animation is hidden from assistive technology; the status text carries the meaning.

## Localization Requirements

- English and Spanish are required for every new string.
- The displayed copy MUST match the tables above exactly for the active interface language.
- No hardcoded user-facing text may appear in React components.
