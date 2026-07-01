# Tasks — onboarding-i18n

## 1. 翻译补全

- [x] 1.1 审计 onboarding 全部 `t('...')` 调用，整理键清单
- [x] 1.2 在 `LanguageContext.tsx` `zhTranslations` 补全 onboarding 区块（~60+ 键）
- [x] 1.3 补全 `PERMISSION_MODES` / `cliInstallGuides` 等 onboarding 引用的外部键

## 2. 组件国际化重构

- [x] 2.1 `WelcomeStep.tsx`：`REQUIREMENT_LABELS` / `ENV_HINTS` 改为 `t()` 键；macOS / Windows 检查项分支
- [x] 2.2 `ReadyStep.tsx`：Windows 凭据管理器文案；移除 macOS-only 默认
- [x] 2.3 `ModelsStep.tsx`：Sidecar 错误文案去 `Cmd+Q` 硬编码，改用平台通用键

## 3. 环境检查对齐（如需）

- [x] 3.1 检查 `environmentCheck.ts` Windows 支持；最小增量扩展 Windows 检查 id 与 Welcome 映射

## 4. 测试与验证

- [x] 4.1 新建 `onboardingI18n.test.ts`：断言 onboarding 键均存在于 `zhTranslations`
- [x] 4.2 运行 `pnpm build` + vitest 通过
- [x] 4.3 人工 zh 模式走查 7 屏（证据：`runs/verification/2026-07-01-onboarding-i18n.md`）

## 5. 文档

- [x] 5.1 更新 `docs/PRODUCT_INTRO.md` §首次体验 — 注明向导完整双语支持（commit 前核对）