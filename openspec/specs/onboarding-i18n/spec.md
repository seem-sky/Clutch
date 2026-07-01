# onboarding-i18n Specification

## Purpose
TBD - created by archiving change onboarding-i18n. Update Purpose after archive.
## Requirements
### Requirement: Onboarding wizard displays complete Chinese UI

When the user sets language preference to `zh`, the first-run onboarding wizard SHALL display all visible labels, headings, body text, button labels, error messages, and footnotes in Simplified Chinese.

#### Scenario: Welcome step in Chinese

- **WHEN** the user selects 中文 on the onboarding language toggle and views the Welcome step
- **THEN** the page title, subtitle, environment requirement labels, tier hints, and action buttons are displayed in Simplified Chinese

#### Scenario: Full wizard flow in Chinese

- **WHEN** the user navigates through Workspace, Models, Tools, Flow, Permissions, and Ready steps with language set to `zh`
- **THEN** every step's headings, descriptions, buttons, skip hints, and validation errors are displayed in Simplified Chinese

#### Scenario: English mode unchanged

- **WHEN** the user selects English on the onboarding language toggle
- **THEN** all onboarding copy remains in English as before this change

### Requirement: Platform-aware credential and exit messaging

Onboarding steps that reference OS-specific security storage or quit instructions SHALL display platform-appropriate copy for macOS and Windows.

#### Scenario: Ready step on Windows

- **WHEN** the user completes onboarding on Windows with language set to `zh`
- **THEN** the credential storage footnote references Windows Credential Manager (凭据管理器), not macOS Keychain only

#### Scenario: Sidecar error on Windows

- **WHEN** a Sidecar session or health-check error occurs during Welcome or Models step on Windows
- **THEN** the quit-and-reopen instruction does not reference Cmd+Q exclusively

#### Scenario: Flow guide setup steps in Chinese

- **WHEN** the user views the Flow guide step with language set to `zh`
- **THEN** all four numbered quick-setup steps are displayed in Simplified Chinese

#### Scenario: Permission mode labels in Chinese

- **WHEN** the user views the Permissions step with language set to `zh`
- **THEN** all four permission mode labels and descriptions are displayed in Simplified Chinese

### Requirement: Welcome environment checks are translatable

The Welcome step environment requirement labels and tier hints SHALL be resolved through the i18n translation function, not hardcoded English strings in component constants.

#### Scenario: Environment hints in Chinese

- **WHEN** the user views environment check results with language set to `zh`
- **THEN** ok/warn/info tier hints for each visible requirement are displayed in Simplified Chinese

#### Scenario: Windows environment checks

- **WHEN** the app runs on Windows during onboarding Welcome step
- **THEN** platform-specific checks (e.g. SmartScreen / unsigned installer guidance) replace macOS-only Gatekeeper messaging

### Requirement: Onboarding translation keys are regression-tested

The project SHALL include an automated test that verifies all onboarding wizard translation keys used in onboarding components exist in `zhTranslations`.

#### Scenario: Vitest key coverage

- **WHEN** `pnpm test` runs in CI or locally
- **THEN** the onboarding i18n test passes, confirming no missing `zhTranslations` entries for declared onboarding keys

