# Comet Design Handoff

- Change: onboarding-i18n
- Phase: design
- Mode: compact
- Context hash: de5ba54302d68cae77038970481d5e9c5b3a0854ac3067bc4e4513ad37ac402f

Generated-by: comet-handoff.sh

OpenSpec remains the canonical capability spec. This handoff is a deterministic, source-traceable context pack, not an agent-authored summary.

## openspec/changes/onboarding-i18n/proposal.md

- Source: openspec/changes/onboarding-i18n/proposal.md
- Lines: 1-34
- SHA256: b85216eeb8074a8596d35b4048c82461456ef1f863b19e404a4dc34870aec6a6

```md
## Why

Clutch v1.0 已交付 7 屏首次启动向导（OSR-14），且 `OnboardingLanguageToggle` 支持中英文切换，但向导专用文案大量缺失于 `LanguageContext.zhTranslations`，`WelcomeStep` 环境检查仍为硬编码英文，Windows 用户看到 macOS 专属提示。中文用户在首次体验阶段仍读到英文或半翻译文本，与 P2-04 i18n 双语承诺不一致。

## What Changes

- 在 `LanguageContext.tsx` 的 `zhTranslations` 中补全 onboarding 全部 `t()` 键（约 60+ 条）
- 将 `WelcomeStep` 的 `REQUIREMENT_LABELS` / `ENV_HINTS` 改为可翻译键，并补充 Windows 平台分支文案
- 修正 `ReadyStep` / `ModelsStep` 等平台相关文案（Keychain → Windows 凭据管理器；`Cmd+Q` → 平台通用退出说明）
- 新增 vitest：断言 onboarding 关键键在 `zhTranslations` 中存在
- 英文模式回归：现有英文键不变

## Capabilities

### New Capabilities

- `onboarding-i18n`: 首次启动向导在 `zh` 语言偏好下的完整中文 UI 与平台感知文案

### Modified Capabilities

（无 — 主规格库尚无 onboarding 基线 spec）

## Impact

| 区域 | 文件 |
|------|------|
| 翻译字典 | `apps/desktop/src/components/LanguageContext.tsx` |
| 欢迎 / 环境检查 | `apps/desktop/src/components/onboarding/steps/WelcomeStep.tsx` |
| 就绪摘要 | `apps/desktop/src/components/onboarding/steps/ReadyStep.tsx` |
| 模型步骤错误 | `apps/desktop/src/components/onboarding/steps/ModelsStep.tsx` |
| CLI 安装指南 | `apps/desktop/src/services/cliInstallGuides.ts`（若有硬编码英文） |
| 测试 | `apps/desktop/src/components/onboarding/onboardingI18n.test.ts`（新建） |

无后端 API、Sidecar、onboarding 流程逻辑变更。
```

## openspec/changes/onboarding-i18n/design.md

- Source: openspec/changes/onboarding-i18n/design.md
- Lines: 1-77
- SHA256: d00f60f0e3cd43e1b4e3006960d8b0cb9b6121219cbf91e20abbfd01b0e8794a

```md
## Context

- **现状**：`OnboardingWizard` 7 屏（Welcome → Workspace → Models → Tools → Flow → Permissions → Ready）均已调用 `useLanguage().t()`；主应用 Settings/Chat 等面板翻译较完整，但 onboarding 键大多未入库。
- **i18n 机制**：`LanguageContext` 维护 `zhTranslations: Record<string, string>`；`t(key)` 在 `zh` 模式下查表，缺失时走 `translateText` 正则替换（效果差）。
- **平台**：v1.0.1 已支持 Windows（MSI/NSIS）；Welcome 环境检查仍 macOS-centric（Gatekeeper、Apple Silicon）。
- **约束**：Clutch 铁律 — 前端仅 `apps/desktop/src`；单次 ≤3 新文件、≤200 行；不新增 npm 依赖。

## Goals / Non-Goals

**Goals:**

- `zh` 模式下 onboarding 全屏向导显示完整、准确的中文
- macOS / Windows 平台差异文案正确分支（Keychain、退出快捷键、Gatekeeper vs SmartScreen）
- vitest 门禁防止 onboarding 键回归遗漏
- `pnpm build` + vitest 通过

**Non-Goals:**

- 主应用其他面板 i18n 审计
- 新增第三语言
- 修改 onboarding 步骤逻辑、API 或 E2E 全量桌面 onboarding 流程
- OnboardingStepper 视觉/交互改造

## Decisions

### D1 · 集中补键 vs 拆分 onboarding 专用字典

**选择**：继续在 `LanguageContext.zhTranslations` 集中补键。

**理由**：与现有 P2-04 i18n 模式一致；onboarding 键量可控（~60–80）；避免引入第二套 i18n 基础设施。

**备选**：独立 `onboardingZh.ts` —  rejected，增加维护面且与 `t()` 调用方式不一致。

### D2 · WelcomeStep 环境检查国际化

**选择**：将 `REQUIREMENT_LABELS` / `ENV_HINTS` 的值改为 `t()` 键字符串；按 `navigator.platform` / `isTauri` 分支展示 macOS 或 Windows 检查项集合。

**理由**：当前硬编码英文无法翻译；Windows 用户不应看到 Gatekeeper 提示。

**macOS 集合**：macos, arch, disk, network, gatekeeper（现有 5 项）

**Windows 集合**：windows, arch, disk, network, smartscreen（替换 gatekeeper）

### D3 · 平台退出提示

**选择**：ModelsStep 错误文案使用平台分支键：`Sidecar session expired — quit Clutch and reopen the app.`（通用）+ zh 对应翻译；不再硬编码 `Cmd+Q`。

**理由**：Windows 无 Cmd+Q；已有部分 Sidecar 错误键在 zhTranslations 中但含 macOS 措辞，需统一。

### D4 · 测试策略

**选择**：vitest 静态断言 — 从 onboarding 组件提取 `t('...')` 键列表（或维护 `ONBOARDING_I18N_KEYS` 常量），断言每个键存在于 `zhTranslations`。

**理由**：成本低、可 CI；不依赖 Playwright 桌面 onboarding E2E（已有 `CLUTCH_E2E_SKIP_ONBOARDING=1` 种子）。

## Risks / Trade-offs

| 风险 | 缓解 |
|------|------|
| 漏键导致 zh 模式仍显示英文 | vitest 键覆盖测试 + 人工走查 7 屏 |
| Welcome 检查项 Windows 分支与 `environmentCheck.ts` 不对齐 | 扩展 `runEnvironmentChecks` 返回 Windows 项或映射现有 id |
| 翻译质量 / 术语不一致 | 对齐 `docs/UI_UX_GUIDELINES.md` 与现有 Settings 面板用语 |
| `zhTranslations` 文件膨胀 | 仅增量 onboarding 块，不重构全文件 |

## Migration Plan

1. 补全 `zhTranslations` onboarding 区块
2. 重构 `WelcomeStep` / `ReadyStep` 平台文案
3. 添加 vitest
4. 运行 `pnpm build` + vitest
5. 人工 zh 模式走查 7 屏（证据写入 `runs/verification/`）

无数据迁移；用户语言偏好存储不变。

## Open Questions

- **OQ-1**：`environmentCheck.ts` 是否已有 Windows 检查 id？若无，Welcome Windows 分支需小幅扩展后端/前端检查逻辑（本 change 范围内最小增量）。
```

## openspec/changes/onboarding-i18n/tasks.md

- Source: openspec/changes/onboarding-i18n/tasks.md
- Lines: 1-27
- SHA256: 142e5b2ceffbe97f47c5393d4a7f412f56badd6cfc74b88370e085de174816ee

```md
# Tasks — onboarding-i18n

## 1. 翻译补全

- [ ] 1.1 审计 onboarding 全部 `t('...')` 调用，整理键清单
- [ ] 1.2 在 `LanguageContext.tsx` `zhTranslations` 补全 onboarding 区块（~60+ 键）
- [ ] 1.3 补全 `PERMISSION_MODES` / `cliInstallGuides` 等 onboarding 引用的外部键

## 2. 组件国际化重构

- [ ] 2.1 `WelcomeStep.tsx`：`REQUIREMENT_LABELS` / `ENV_HINTS` 改为 `t()` 键；macOS / Windows 检查项分支
- [ ] 2.2 `ReadyStep.tsx`：Windows 凭据管理器文案；移除 macOS-only 默认
- [ ] 2.3 `ModelsStep.tsx`：Sidecar 错误文案去 `Cmd+Q` 硬编码，改用平台通用键

## 3. 环境检查对齐（如需）

- [ ] 3.1 检查 `environmentCheck.ts` Windows 支持；最小增量扩展 Windows 检查 id 与 Welcome 映射

## 4. 测试与验证

- [ ] 4.1 新建 `onboardingI18n.test.ts`：断言 onboarding 键均存在于 `zhTranslations`
- [ ] 4.2 运行 `pnpm build` + vitest 通过
- [ ] 4.3 人工 zh 模式走查 7 屏（证据：`runs/verification/YYYY-MM-DD-onboarding-i18n.md`）

## 5. 文档

- [ ] 5.1 更新 `docs/PRODUCT_INTRO.md` §首次体验 — 注明向导完整双语支持（commit 前核对）
```

## openspec/changes/onboarding-i18n/specs/onboarding-i18n/spec.md

- Source: openspec/changes/onboarding-i18n/specs/onboarding-i18n/spec.md
- Lines: 1-67
- SHA256: a9d5c1da1807d4def6b66b9fe4dcaa14e64cbbe9166cad7beeaf1f09b927e9f7

```md
## ADDED Requirements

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
```

