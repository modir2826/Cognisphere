# Cognisphere UI refresh

## Design system
- Standardized the application around a deep navy / charcoal base with violet primary accents and cyan highlights.
- Added shared theme tokens, consistent surface colors, borders, typography defaults, focus states and responsive breakpoints.
- Applied dark styling to legacy light-themed dashboard, quiz, profile, mentor, revision and concept-map surfaces through shared global styles.
- Reworked the global navigation with a branded mark, active route states, icons and a horizontally scrollable mobile layout.
- Updated the concept map canvas, graph links, node colors, labels and tooltip treatment for dark mode.
- Added a Cognisphere favicon and page metadata.

## Authentication improvements
- Replaced basic sign-in and registration forms with a responsive two-panel experience.
- Added password visibility toggles, accessible field labels, autocomplete hints, loading states and inline error feedback.
- Registration now includes password confirmation, a client-side strength meter, email/name/password validation and a user acknowledgement about learning activity.
- Login and registration normalize email addresses before sending requests.
- Added matching server-side registration validation and case-insensitive email lookup; login also normalizes email and validates required fields.
- Existing authentication endpoints, JWT flow, MongoDB models and user session handling remain in place.

## Validation status
- Backend JavaScript syntax checked with `node --check`.
- `package.json` JSON syntax checked.
- A full frontend production build could not be run in this environment because dependency installation did not complete. Run `npm install` (or the repository's install script) and `npm run build` locally before deployment.

## Notes
- No password-reset or social-login buttons were added because the current backend has no password recovery or OAuth implementation. The UI does not advertise unavailable authentication features.
