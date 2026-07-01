import type { EnvCheckTier, EnvRequirementId } from '../services/environmentCheck';
import { PERMISSION_MODES } from '../services/permissionApi';

export const ONBOARDING_SETUP_STEP_KEYS = [
  'Create a new workflow (or pick a built-in template)',
  'Drag nodes onto the canvas and connect them',
  'Bind an AI Agent to each task node, then Save',
  'In chat: Workflow menu → select your flow → send a task',
] as const;

export const ONBOARDING_ENV_LABEL_KEYS: Record<EnvRequirementId, string> = {
  macos: 'macOS 14+ recommended',
  windows: 'Windows 10/11 x64 recommended',
  arch: '64-bit processor recommended',
  disk: '~500 MB disk space for app data',
  network: 'Network required for cloud LLM providers',
  gatekeeper: 'Unsigned DMG: allow in System Settings if macOS blocks launch',
  smartscreen: 'Unsigned installer: allow in SmartScreen if Windows blocks launch',
};

export const ONBOARDING_ENV_HINT_KEYS: Record<
  EnvRequirementId,
  Partial<Record<EnvCheckTier, string>>
> = {
  macos: {
    ok: 'Your macOS version meets our recommendation.',
    warn: 'Older macOS detected — you can still use Clutch, but it is less tested on this version.',
    info: 'Could not verify macOS version (common on recent Macs). macOS 14+ is recommended.',
  },
  windows: {
    ok: 'Your Windows version meets our recommendation.',
    warn: 'Older Windows detected — you can still use Clutch, but it is less tested on this version.',
    info: 'Could not verify Windows version. Windows 10/11 x64 is recommended.',
  },
  arch: {
    ok: 'Your CPU architecture supports local CLI tools and models.',
    warn: 'Intel Mac detected — local models may run slower; cloud models and CLI tools work normally.',
    info: 'Could not detect chip type. Local model speed depends on your hardware.',
  },
  disk: {
    ok: 'Enough storage available for app data.',
    warn: 'Low storage — saving workspace or preferences may fail. Free up ~500 MB.',
    info: 'Could not measure free disk space. Please keep ~500 MB available.',
  },
  network: {
    ok: 'Online — you can configure cloud LLM providers.',
    warn: 'Offline or no internet — skip cloud models and use a local CLI instead.',
    info: 'Network status unknown.',
  },
  gatekeeper: {
    ok: 'Clutch is running — Gatekeeper step passed.',
    info: 'Install from Clutch.app. If macOS blocks launch, see INSTALL.md.',
  },
  smartscreen: {
    ok: 'Clutch is running — SmartScreen step passed.',
    info: 'Install from the official installer. If SmartScreen blocks launch, see INSTALL.md.',
  },
};

export function onboardingEnvLabelKey(id: EnvRequirementId): string {
  return ONBOARDING_ENV_LABEL_KEYS[id];
}

export function onboardingEnvHintKey(id: EnvRequirementId, tier: EnvCheckTier): string | null {
  return ONBOARDING_ENV_HINT_KEYS[id][tier] ?? null;
}

export function onboardingEnvHintSkipped(id: EnvRequirementId, tier: EnvCheckTier): boolean {
  return onboardingEnvHintKey(id, tier) === null;
}

export const ONBOARDING_UI_KEYS = [
  'Welcome to Clutch',
  'Local AI multi-agent orchestration for developers — supervise workflows, not black boxes.',
  'Environment requirements',
  '✓ Met  ·  ⚠ Recommendation (you can continue)  ·  ℹ Informational only',
  'Checking environment…',
  'Yellow items are recommendations only — not blockers. You can continue once Sidecar is ready.',
  'Waiting for Clutch sidecar…',
  'Sidecar ready',
  'Sidecar not ready',
  'See INSTALL.md §8 for troubleshooting',
  'Retry',
  'Use Clutch.app to complete first-time setup',
  'Select project folder',
  'Workspace authorize failed',
  'Choose your workspace',
  'Clutch reads and writes only inside the project folder you authorize.',
  'Selected',
  'Selecting…',
  'Connect a cloud model',
  'Onboarding models skip hint',
  'Enter an API key for this provider',
  'No model available for this provider yet',
  'Could not save model configuration',
  'Onboarding keychain note',
  'Model connection verified',
  'Test connection',
  'Skip for now',
  'Cannot reach Clutch sidecar',
  'Sidecar backend error — quit Clutch and reopen the app.',
  'Sidecar session expired — quit Clutch and reopen the app.',
  'Connect local CLI tools',
  'If you verified a cloud model above, you can skip; otherwise connect at least one CLI.',
  'Rescan',
  'Scanning local toolchains…',
  'No AI command-line tools detected yet',
  'Install at least one recommended tool below (e.g. Claude Code, Ollama, or Aider). After installing in Terminal, click Rescan, then Connect. If you configured a cloud model, you can skip this step after verifying it.',
  'Run a command below in Terminal, then return here and click Rescan.',
  'Recommended to install',
  'More CLI options',
  'Onboarding no cli installed',
  'Connected',
  'Connect',
  'Onboarding ollama no models',
  'Onboarding agent created',
  'Failed to connect tool',
  'Sidecar unavailable — start the orchestrator',
  'Workflows (Flow)',
  'Chain multiple Agents with a visual workflow.',
  'Where to find it',
  'Settings',
  'Workflows SOP',
  'Quick setup',
  'Single-Agent chat does not need a Flow.',
  'Permission mode',
  'Only Ask before changes is active today. Other modes are still in development.',
  'Current default',
  'In development',
  'Permission onboarding footnote',
  'Ready to launch',
  'Review your setup, then open the workspace.',
  'Active model',
  'Not configured (CLI path)',
  'Workspace',
  'Execution path',
  'Permission',
  'Default ask (read-only)',
  'Default agent',
  'Both cloud model and local CLI',
  'Cloud model',
  'Local CLI',
  'Keys stored in macOS Keychain',
  'Keys stored in Windows Credential Manager',
  'Full permission mode selection coming soon',
  'Onboarding model or tools required',
  'Continue',
  'Back',
  'Launching…',
  'Launch workspace →',
  'Could not finish onboarding',
  'Not installed',
  'Hide install guide',
  'Show install guide',
  'Visit website',
  'Copy command',
  'Hide',
  'Show',
] as const;

export const ONBOARDING_PERMISSION_KEYS = PERMISSION_MODES.flatMap((mode) => [
  mode.label,
  mode.description,
]);

export const ONBOARDING_ENV_KEYS = Object.values(ONBOARDING_ENV_LABEL_KEYS).concat(
  Object.values(ONBOARDING_ENV_HINT_KEYS).flatMap((tiers) => Object.values(tiers)),
);

export const ONBOARDING_I18N_KEYS = [
  ...ONBOARDING_UI_KEYS,
  ...ONBOARDING_SETUP_STEP_KEYS,
  ...ONBOARDING_PERMISSION_KEYS,
  ...ONBOARDING_ENV_KEYS,
] as const;

export type OnboardingI18nKey = (typeof ONBOARDING_I18N_KEYS)[number];
