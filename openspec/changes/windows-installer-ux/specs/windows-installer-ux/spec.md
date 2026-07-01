## ADDED Requirements

### Requirement: Windows installers are published on GitHub Releases

When a version tag is pushed, the release workflow SHALL build and attach Windows installer artifacts alongside the macOS DMG.

#### Scenario: Tag release includes Windows assets

- **WHEN** a maintainer pushes a semver tag (e.g. `v1.0.2`) that triggers the Release workflow
- **THEN** the GitHub Release includes at least one NSIS setup executable and one MSI installer for Windows x64, plus a SHA256 checksum file for those Windows artifacts

#### Scenario: Windows build does not block macOS DMG upload

- **WHEN** the Windows release job and macOS DMG job run for the same tag
- **THEN** each job uploads its platform artifacts independently so a failure in one platform job does not prevent the other platform's assets from being published

### Requirement: Windows SmartScreen and unsigned-installer guidance is documented

End-user documentation SHALL explain how to install an unsigned Windows build when SmartScreen warns about an unknown publisher.

#### Scenario: INSTALL.md Windows SmartScreen section

- **WHEN** a Windows user reads `docs/INSTALL.md` before installing
- **THEN** they find step-by-step guidance for SmartScreen ("更多信息 → 仍要运行"), verifying download source and SHA-256, and launching from Start Menu after install

#### Scenario: Release notice parity with macOS Gatekeeper notice

- **WHEN** a user opens a GitHub Release page for a version that ships Windows installers
- **THEN** the release description includes Windows-specific unsigned-installer guidance comparable in prominence to the existing macOS Gatekeeper notice

### Requirement: Windows installer UX is configured for discoverability

The Tauri bundle configuration SHALL enable standard Windows install shortcuts so users can launch Clutch after installation without hunting for the executable.

#### Scenario: Start Menu entry after NSIS install

- **WHEN** a user completes the NSIS setup wizard with default options
- **THEN** Clutch appears in the Windows Start Menu under a clearly named folder or entry

#### Scenario: Optional desktop shortcut

- **WHEN** the NSIS installer offers or creates a desktop shortcut per bundle configuration
- **THEN** double-clicking the shortcut launches the packaged Clutch application

### Requirement: Installation support channels recognize Windows installers

Project templates and README SHALL treat Windows NSIS/MSI as first-class installation methods.

#### Scenario: Installation issue template

- **WHEN** a user files an installation issue using the GitHub template
- **THEN** they can select Windows NSIS or Windows MSI as the installation method

#### Scenario: README Windows install path

- **WHEN** a Windows user reads the README installation section
- **THEN** they are directed to download Windows installers from GitHub Releases with a link and SmartScreen disclaimer

#### Scenario: WebView2 dependency documented

- **WHEN** a Windows user reads `docs/INSTALL.md` before or after installing
- **THEN** they find guidance on the WebView2 runtime requirement and how to install it if the application window fails to load
