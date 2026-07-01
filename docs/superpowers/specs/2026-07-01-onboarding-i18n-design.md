---
comet_change: onboarding-i18n
role: technical-design
canonical_spec: openspec
archived-with: 2026-07-01-onboarding-i18n
status: final
---

# Onboarding i18n — 技术设计

> Canonical spec: `openspec/changes/onboarding-i18n/specs/onboarding-i18n/spec.md`

## 1. 问题陈述

首次启动向导（OSR-14）已接入 `OnboardingLanguageToggle`，但 `zhTranslations` 缺少 onboarding 专用键；`WelcomeStep` 环境检查为硬编码英文；Windows 用户看到 Gatekeeper / Cmd+Q / Keychain 等 macOS 文案。

## 2. 方案（方案 B）

沿用现有 `LanguageContext` + `t(key)` 模式，不引入 i18next。

### 2.1 组件数据流

```
OnboardingLanguageToggle → setLanguage('zh')
  → LanguageContext.t(key) → zhTranslations[key]
  → onboarding 各 Step 渲染中文

WelcomeStep → runEnvironmentChecks(inApp)
  → macOS: macos|arch|disk|network|gatekeeper
  → Windows: windows|arch|disk|network|smartscreen
  → t(`Onboarding env ${id} label`) + t(`Onboarding env ${id} hint ${tier}`)
```

### 2.2 新建 `onboardingI18nKeys.ts`

单源导出 `ONBOARDING_I18N_KEYS: readonly string[]`，聚合：

- 7 屏 Step 全部 `t()` 键
- `FlowGuideStep.SETUP_STEP_KEYS`
- `PERMISSION_MODES` 的 label + description
- Welcome 环境检查 label/hint 键（按 id × tier 组合）

供 `onboardingI18n.test.ts` 与文档引用。

### 2.3 `environmentCheck.ts` 扩展

```typescript
export type EnvRequirementId =
  | 'macos' | 'windows' | 'arch' | 'disk' | 'network' | 'gatekeeper' | 'smartscreen';

export function isWindowsPlatform(ua: string): boolean;

export function tierForWindows(major: number | null, onWindows: boolean): EnvCheckTier;

export async function runEnvironmentChecks(inApp: boolean): Promise<EnvRequirementResult[]> {
  // onMac → 现有 5 项
  // onWindows → windows, arch, disk, network, smartscreen
  // 其他 → disk, network only（Web dev 预览）
}
```

`arch` 在 Windows 上：`x86_64` → ok，`arm64` → ok，unknown → info。

### 2.4 平台文案

| 键 | macOS zh | Windows zh |
|----|----------|------------|
| Ready 凭据脚注 | 密钥保存在 macOS 钥匙串 | 密钥保存在 Windows 凭据管理器 |
| Sidecar 退出提示 | 完全退出 Clutch 后重新打开（不用 Cmd+Q） | 同左 |

更新 `zhTranslations` 中现有含 `Cmd+Q` 的 Sidecar 错误键为平台中性措辞。

### 2.5 测试

1. `onboardingI18n.test.ts` — 键覆盖
2. `environmentCheck.test.ts` — Windows 分支
3. `pnpm build` + vitest 全绿

## 3. 文件清单

| 文件 | 操作 |
|------|------|
| `apps/desktop/src/i18n/onboardingI18nKeys.ts` | 新建 |
| `apps/desktop/src/i18n/onboardingI18n.test.ts` | 新建 |
| `apps/desktop/src/components/LanguageContext.tsx` | 修改 |
| `apps/desktop/src/components/onboarding/steps/WelcomeStep.tsx` | 修改 |
| `apps/desktop/src/components/onboarding/steps/ReadyStep.tsx` | 修改 |
| `apps/desktop/src/components/onboarding/steps/ModelsStep.tsx` | 修改 |
| `apps/desktop/src/services/environmentCheck.ts` | 修改 |
| `apps/desktop/src/services/environmentCheck.test.ts` | 修改 |

## 4. 非目标

- 主应用 i18n 审计
- onboarding E2E
- 第三语言

## 5. 验收

见 delta spec 全部 Scenario + 人工 zh 走查 7 屏。
