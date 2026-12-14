# Feature Specification: Cold-Start Readiness Experience

**Feature Branch**: `feat/016-cold-start-readiness`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Create a feature specification for a cold-start readiness experience. Walplay's backend runs on a free hosting plan that suspends the service after about 15 minutes without traffic. The next visit wakes it, which can take around a minute. Today the web app starts its catalog, search, and recommendation requests immediately. When the backend is asleep, those requests give up after a short timeout and the user sees 'The provider did not answer in time', which incorrectly blames the content provider. The first visit after inactivity therefore looks like a provider failure even though the data provider is healthy; pressing 'Try again' usually works once the backend is awake. Goal: make the first visit after inactivity feel like a calm, honest start rather than an error, and stop transient provider-timeout messages caused only by the sleeping backend."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A cold start reads as "starting", not as failure (Priority: P1)

A user opens Walplay after the service has been idle long enough to suspend. Instead of immediately loading catalog, search, or recommendations and showing a provider-timeout error, the app first confirms the backend is ready. If that takes more than a short moment, the user sees a calm "Starting Walplay" screen with a subtle indeterminate animation, the app name, and a short explanation of why the first load is slow. When the backend is ready, the screen disappears and the requested page loads normally, with no manual reload.

**Why this priority**: This is the core defect and the main value of the feature. Without it, the first visit after inactivity looks like a content-provider failure even though the provider is healthy, which erodes trust and causes needless retries.

**Independent Test**: Simulate a suspended backend, open the app, and verify that no provider-timeout message appears, the waking copy is shown after the short delay, and the requested page loads automatically once the backend responds as ready.

**Acceptance Scenarios**:

1. **Given** the backend has been idle long enough to suspend, **When** the user opens the app, **Then** the app waits for readiness before starting catalog, search, recommendation, or any other server-data request, and never shows the provider-timeout message for that cause.
2. **Given** readiness is still pending after the short delay, **When** the app is waiting, **Then** the waking screen visibly shows the exact localized title and body copy and a visible indeterminate loading animation in a neutral, positive presentation distinct from an error state.
3. **Given** the waking screen is visible, **When** the backend becomes ready, **Then** the screen disappears without a manual reload and the requested page loads normally.

---

### User Story 2 - A failed readiness wait ends in a recoverable error (Priority: P2)

A user opens Walplay while the backend is suspended, but the backend does not become ready within the allowed waiting period, or it fails hard. The app stops waiting within a bounded time, shows a clear failure message with a "Try again" action, and never leaves the user on an endless loading screen. When the user retries after the backend is awake, the app starts normally.

**Why this priority**: A calm waiting state must never become an infinite one. A bounded, honest failure with a working retry is what keeps the experience trustworthy when waking does not succeed.

**Independent Test**: Simulate a backend that never becomes ready and verify the bounded wait ends, the exact failure copy and a retry action appear, and a retry succeeds once the backend is made ready.

**Acceptance Scenarios**:

1. **Given** the backend never becomes ready, **When** the bounded waiting period ends, **Then** the app shows the exact localized failure copy with a "Try again" action instead of continuing to load.
2. **Given** the backend returns only temporary "not ready" responses, **When** the bounded waiting period ends, **Then** the app shows the same recoverable failure state, never an infinite loading screen.
3. **Given** the backend returns a non-temporary error or repeated network errors, **When** the bounded waiting period is exhausted, **Then** the app shows the same recoverable failure state, not the provider-timeout message.
4. **Given** the failure state is shown and the backend is now awake, **When** the user selects "Try again", **Then** the app performs a fresh bounded readiness attempt and loads the requested page normally.
5. **Given** the failure state is shown, **When** the user does not retry, **Then** the app never transitions on its own into a state that claims the content provider failed.

---

### User Story 3 - Accessibility and localization of the waking experience (Priority: P3)

A user who relies on a screen reader or who prefers reduced motion, and a user browsing in Spanish, get the same honest starting experience. The waking and failure copy are read and displayed as ordinary text, the starting status is announced to assistive technology, and the animation calms or stops under reduced motion without losing the starting message.

**Why this priority**: The experience must be equivalent for assistive-technology and reduced-motion users, and Walplay supports English and Spanish. It complements P1 and P2 rather than replacing them.

**Independent Test**: With a screen reader and with reduced motion enabled, simulate a cold start and verify the status is announced, the exact text is visible and readable, the animation is minimized or static, and Spanish-language users see the Spanish copy.

**Acceptance Scenarios**:

1. **Given** a screen reader is active, **When** the waking screen appears, **Then** the starting status and the exact title and body copy are exposed as readable text and announced once without becoming a noisy repeating alert.
2. **Given** reduced motion is enabled, **When** the waking screen is shown, **Then** the loading animation is minimized or static while the status text still communicates that the app is starting.
3. **Given** the interface language is Spanish, **When** the waking or failure state is shown, **Then** the Spanish title, body, and failure copy are displayed exactly as specified.
4. **Given** the interface language is English, **When** the waking or failure state is shown, **Then** the English title, body, and failure copy are displayed exactly as specified.

---

### Edge Cases

- **Warm start**: The backend is already awake and readiness is confirmed within the short delay; the app MUST NOT flash the waking screen and MUST keep the normal loading skeleton before loading the page.
- **Readiness confirmed right at the delay boundary**: The waking screen MUST NOT appear for a readiness check that succeeds at or before the delay threshold.
- **Readiness confirmed while the waking screen is visible**: The screen MUST dismiss automatically and the requested page MUST load, with no manual reload.
- **Temporary "not ready" responses (for example service unavailable or an intermediate loading response)**: These MUST be treated as "still waking" and retried within the bounded period, not as a final failure.
- **Immediate hard failure (non-temporary error response or repeated network errors)**: The user MUST NOT see a premature error or the provider-timeout message; the app MUST continue within the bounded period and then show the recoverable failure state.
- **User is offline at open**: The app MUST NOT claim the backend is starting and MUST NOT show the waking explanation; it presents a connection-appropriate recoverable state with retry, distinct from the waking state.
- **Connection is lost while waiting**: The app MUST stop presenting the state as backend waking and MUST NOT exhaust the user's patience with an explanation that no longer applies; it surfaces the connection-appropriate recoverable state with retry.
- **Connection returns while an offline state is shown**: The app MUST allow the user to retry successfully without a manual page reload.
- **Retry is activated repeatedly**: Repeated retries MUST NOT start duplicate parallel readiness checks or duplicate server-data requests; the latest attempt is the one that governs the state.
- **Deep link or non-home page (for example a detail page or a search results URL)**: The intended page MUST load after readiness with its normal loading and error behavior; no server-data requests for that page may start before readiness.
- **Provider failure after readiness**: Normal catalog, search, and recommendation error states MUST apply, and the cold-start waking or failure copy MUST NOT be used for them.
- **Very fast readiness on a cold start**: A cold start that becomes ready within the short delay is treated like a warm start for presentation purposes (no waking-screen flash) while still gating data requests.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Before starting catalog, search, recommendation, or any other server-data request, the app MUST confirm that the backend is ready.
- **FR-002**: While readiness is pending, the app MUST NOT start any server-data requests that depend on the backend, so that no parallel requests can produce false provider-timeout errors.
- **FR-003**: The app MUST keep the existing normal loading skeleton while a readiness check is briefly pending, and MUST NOT show the waking screen before a short delay of about 1.5-2 seconds has elapsed.
- **FR-004**: If readiness is still pending after the short delay, the app MUST show a dedicated waking screen that visibly displays the localized title and body copy as regular on-screen text, plus a visible, subtle indeterminate loading animation consistent with the existing visual identity.
- **FR-005**: The waking screen MUST present a neutral, positive "starting" state that is visually distinct from an error state, and MUST NOT use error or failure styling or the provider-timeout message.
- **FR-006**: The app MUST treat temporary "not ready" responses (for example service unavailable or an intermediate loading response) as "still waking" and keep retrying within the bounded waiting period rather than failing immediately.
- **FR-007**: The app MUST bound the readiness wait to a period of about 70-75 seconds starting from the first readiness attempt, and MUST NOT leave the user on an indefinite loading or waking state.
- **FR-008**: When readiness is confirmed, the app MUST dismiss the waking screen, start the requested page's server-data requests, and let the page load normally without requiring a manual reload.
- **FR-009**: If the bounded waiting period is exhausted without readiness, including after temporary not-ready responses, hard non-temporary errors, or repeated network errors, the app MUST show the exact localized failure copy and a visible "Try again" action.
- **FR-010**: The "Try again" action MUST start a fresh bounded readiness attempt; when the backend is awake, the attempt MUST succeed and load the requested page without a manual page reload.
- **FR-011**: A warm start, or any readiness check that succeeds within the short delay, MUST NOT show the waking screen; the user keeps the normal loading skeleton and the page proceeds quickly.
- **FR-012**: If the user has no connection, the app MUST NOT claim the backend is starting, MUST NOT show the waking explanation, and MUST present a connection-appropriate recoverable error with retry that is distinct from the waking state.
- **FR-013**: The app MUST ensure that failure copy and provider-timeout copy are never used to describe a backend that is merely waking.
- **FR-014**: Once readiness is confirmed, subsequent provider failures MUST remain governed by the existing catalog, search, and recommendation error states and MUST NOT use the cold-start waking or failure copy.
- **FR-015**: The waking and failure states MUST expose their status and copy to assistive technology, with the waking status announced as a single polite status update rather than a repeating alert, and with the exact copy available as real on-screen text.
- **FR-016**: Under reduced-motion preferences, the waking screen MUST minimize or stop the loading animation while keeping the status text and copy visible and understandable.
- **FR-017**: All new user-facing copy MUST be localized in English and Spanish, and the displayed copy MUST exactly match the strings defined in the Copy Requirements section for the active interface language.
- **FR-018**: The failure state MUST NOT appear before the bounded waiting period is exhausted because of a temporary not-ready response, a slow readiness check, or a single transient network error.

### Copy Requirements

The following strings are the exact user-facing copy. No alternative wording may be shown for these states.

| Language | State | Exact copy |
|---|---|---|
| English | Waking title | Starting Walplay |
| English | Waking body | The free server sleeps after a few minutes of inactivity. We're waking it up; the first load can take up to a minute. |
| English | Failure | We couldn't start the app. Try again. |
| Spanish | Waking title | Iniciando Walplay |
| Spanish | Waking body | El servidor gratuito se suspende tras unos minutos sin actividad. Estamos iniciándolo; la primera carga puede tardar hasta un minuto. |
| Spanish | Failure | No pudimos iniciar la aplicación. Vuelve a intentarlo. |

The waking title and body MUST be visible as regular on-screen text on the waking screen; the failure copy MUST be visible as regular on-screen text in the failure state. They may not exist only as an accessible name, tooltip, or animation content.

### Key Entities *(include if feature involves data)*

- **Readiness state**: The app-wide condition that governs whether server-data requests may start. It transitions through not-yet-checked, checking, waking (temporarily not ready), ready, and failed/offline. Each state determines what the user sees and whether page data may be requested.
- **Readiness attempt**: One bounded effort to confirm readiness, with a start time, a bounded waiting period, and an outcome of ready, exhausted, or offline. A retry starts a new attempt.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In acceptance tests that simulate 15+ minutes of inactivity followed by a visit, 100% of cold starts show the waking explanation when readiness exceeds the short delay, and 0% show a provider-timeout message caused by the sleeping backend.
- **SC-002**: In 100% of cold starts, no catalog, search, recommendation, or other server-data request is started before readiness is confirmed.
- **SC-003**: A warm start shows the waking screen in 0% of cases, and the waking screen never appears before roughly 1.5-2 seconds of pending readiness.
- **SC-004**: Readiness waiting never exceeds 75 seconds; when the bounded period ends without readiness, the exact failure copy and a retry action are visible and no infinite loading state remains.
- **SC-005**: When the backend becomes ready during the bounded wait, 100% of users reach the requested page automatically without a manual reload.
- **SC-006**: A user who retries once the backend is awake reaches the requested page successfully, with the retry behaving as a fresh bounded attempt in 100% of acceptance scenarios.
- **SC-007**: Screen-reader checks confirm the starting status and exact copy are exposed as readable text in 100% of tested scenarios, and reduced-motion checks confirm the animation is minimized or static while the status remains understandable.
- **SC-008**: English and Spanish checks confirm the displayed waking title, waking body, and failure copy match the specified strings exactly in 100% of tested scenarios.
- **SC-009**: Offline scenarios show a connection-appropriate recoverable state in 100% of tested cases and never claim the backend is starting.

## Assumptions

- The app keeps its current calm visual identity and its existing loading skeleton; no general visual redesign is part of this feature.
- The interface language determines which localized copy is shown; English and Spanish are the supported languages for this feature.
- The bounded waiting period starts at about 70-75 seconds and may be refined during planning without weakening the no-infinite-loading guarantee.
- "Readiness" is an app-level confirmation that the backend can serve requests, not a guarantee that the content provider has data; provider-specific outcomes remain the responsibility of the existing catalog, search, and recommendation states.
- The short pre-waking delay is about 1.5-2 seconds and may be refined during planning within that range.
- For the offline state, no new copy was specified; the feature reuses the app's existing connection or generic recoverable error presentation with retry, and does not introduce the waking explanation while offline. If the existing presentation has no suitable connection wording, the failure copy may be reused there because it does not claim the backend is starting.
- Retry after the failure state is user-initiated; automatic recovery is required only during the bounded waiting period. After failure, the app does not need to keep retrying in the background.
- Backend, hosting-plan, catalog, and provider behavior are unchanged by this feature.
- Offline/PWA behavior beyond distinguishing offline from a sleeping backend is out of scope.
- No animation library is introduced; the loading animation is lightweight and consistent with existing visual patterns.
