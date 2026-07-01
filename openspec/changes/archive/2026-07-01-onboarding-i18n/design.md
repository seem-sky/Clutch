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
