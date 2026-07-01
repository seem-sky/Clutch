---
change: onboarding-i18n
design-doc: docs/superpowers/specs/2026-07-01-onboarding-i18n-design.md
base-ref: a5f936c40c583988cfa75dabeb1c419a202b1fab
archived-with: 2026-07-01-onboarding-i18n
---

# Onboarding i18n 实现计划

> **面向 AI 代理的工作者：** 必需子技能：`executing-plans` 或 `subagent-driven-development`。步骤使用 `- [ ]` 跟踪进度。

**目标：** 首次启动向导在 `zh` 模式下显示完整中文，Windows/macOS 平台文案正确。

**架构：** 单源 `ONBOARDING_I18N_KEYS` + `zhTranslations` 补键 + `environmentCheck` Windows 分支 + vitest 键覆盖。

**技术栈：** React 19 · Vitest · 现有 `LanguageContext`

archived-with: 2026-07-01-onboarding-i18n
---

## 文件结构

| 文件 | 职责 |
|------|------|
| `apps/desktop/src/i18n/onboardingI18nKeys.ts` | 导出全部 onboarding 翻译键常量 |
| `apps/desktop/src/i18n/onboardingI18n.test.ts` | 断言键存在于 `zhTranslations` |
| `apps/desktop/src/components/LanguageContext.tsx` | onboarding 中文翻译 + Sidecar 中性措辞 |
| `apps/desktop/src/services/environmentCheck.ts` | Windows 平台检查分支 |
| `apps/desktop/src/components/onboarding/steps/WelcomeStep.tsx` | 环境检查 i18n + 平台过滤 |
| `apps/desktop/src/components/onboarding/steps/ReadyStep.tsx` | 凭据管理器平台文案 |
| `apps/desktop/src/components/onboarding/steps/ModelsStep.tsx` | 使用中性 Sidecar 错误键 |

archived-with: 2026-07-01-onboarding-i18n
---

### 任务 1：键清单与失败测试

- [x] **步骤 1–3**：键清单 + 测试 + 通过
- [x] **步骤 4：Commit**

### 任务 2：补全 zhTranslations

- [x] **步骤 1–3**：翻译 + Sidecar 中性键 + 测试通过
- [x] **步骤 4：Commit**

### 任务 3：environmentCheck Windows 分支

- [x] **步骤 1–3**：测试 + 实现 + 通过
- [x] **步骤 4：Commit**

### 任务 4：WelcomeStep 国际化

- [x] **步骤 1–4**：重构 + vitest/build
- [x] **步骤 5：Commit**

### 任务 5：ReadyStep / ModelsStep 平台文案

- [x] **步骤 1–3**：平台文案 + vitest/build
- [x] **步骤 4：Commit**

### 任务 6：验证与文档

- [x] **步骤 1–2**：build + vitest 54/54
- [x] **步骤 3：人工 zh 走查** — `runs/verification/2026-07-01-onboarding-i18n.md`
- [x] **步骤 4**：PRODUCT_INTRO 已更新
- [x] **步骤 5–6**：tasks 已勾选，待 commit

archived-with: 2026-07-01-onboarding-i18n
---

## 验证命令

```bash
npx pnpm build
npx pnpm --filter @clutch/desktop test
```
