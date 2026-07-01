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
