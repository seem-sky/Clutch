# Brainstorm Summary

- Change: onboarding-i18n
- Date: 2026-07-01
- Status: 已确认（2026-07-01）

## 确认的技术方案（候选 — 推荐方案 B）

### 方案对比

| 方案 | 描述 | 优点 | 缺点 |
|------|------|------|------|
| A | 仅补 `zhTranslations` 键，不改 Welcome 硬编码 | 最小 diff | Welcome/Windows 问题未解决 |
| **B（推荐）** | 补键 + Welcome 国际化 + `environmentCheck` Windows 分支 + 平台文案 + vitest | 完整解决首次体验；与 open design 一致 | 略增 `environmentCheck.ts` 范围 |
| C | 引入 i18next 替换 `LanguageContext` | 长期可扩展 | 违反 YAGNI；超铁律单次 200 行 |

### 实现架构（方案 B）

```
LanguageContext.tsx
  └── zhTranslations 新增 // Onboarding 区块 (~70 键)
  └── 修正 Cmd+Q 相关键为平台中性措辞

onboardingI18nKeys.ts (新建, ~80 行)
  └── export ONBOARDING_I18N_KEYS: readonly string[]
  └── 含 SETUP_STEP_KEYS / PERMISSION 标签等常量引用

WelcomeStep.tsx
  └── REQUIREMENT_LABELS → t('Onboarding env {id} label')
  └── ENV_HINTS → t('Onboarding env {id} hint {tier}')
  └── 按 isMacPlatform(ua) 过滤可见检查项

environmentCheck.ts
  └── EnvRequirementId += 'windows' | 'smartscreen'
  └── isWindowsPlatform(ua)
  └── tierForWindows(major, onWindows)
  └── runEnvironmentChecks: mac 返回 5 项 / win 返回 5 项（windows 替换 macos，smartscreen 替换 gatekeeper）

ReadyStep.tsx / ModelsStep.tsx
  └── isMac 分支 → Keychain vs Windows 凭据管理器
  └── 错误文案统一使用已存在的平台中性 Sidecar 键

onboardingI18n.test.ts (新建)
  └── 每个 ONBOARDING_I18N_KEYS 键 assert zhTranslations[key] 非空
```

### 文件变更清单

| 文件 | 变更类型 | 估行 |
|------|----------|------|
| `LanguageContext.tsx` | 修改 | +70 |
| `onboardingI18nKeys.ts` | 新建 | ~80 |
| `onboardingI18n.test.ts` | 新建 | ~30 |
| `WelcomeStep.tsx` | 修改 | ~40 |
| `environmentCheck.ts` | 修改 | ~35 |
| `environmentCheck.test.ts` | 修改 | +15 |
| `ReadyStep.tsx` | 修改 | ~10 |
| `ModelsStep.tsx` | 修改 | ~5 |

≤3 新文件：`onboardingI18nKeys.ts`、`onboardingI18n.test.ts`（+0 第三文件）

## 关键取舍与风险

| 取舍 | 决定 |
|------|------|
| 键命名 | 沿用英文句子作 key（与 P2-04 一致），不引入语义化 key 重构 |
| Windows 环境检查 | 最小增量：`windows`（Win10+）+ `smartscreen`（未签名安装提示），arch/disk/network 复用 |
| `Hide install guide` 大小写 | 统一为 `Hide install guide`（CliInstallGuideCard 现有用法） |
| E2E | 不做桌面 onboarding E2E；vitest 静态覆盖 + 人工走查 |

| 风险 | 缓解 |
|------|------|
| 漏键 | `ONBOARDING_I18N_KEYS` 单源 + vitest |
| `environmentCheck` 类型扩展影响面 | 仅 Welcome 消费；补充 unit test |
| 翻译术语不一致 | 对齐 Settings 面板已有译法（工作区、智能体、工作流） |

## 测试策略

1. **vitest `onboardingI18n.test.ts`**：`ONBOARDING_I18N_KEYS.every(k => zhTranslations[k])`
2. **vitest `environmentCheck.test.ts`**：新增 `isWindowsPlatform` / Windows 检查分支
3. **回归**：`pnpm build` + 全量 vitest
4. **人工**：zh 模式走查 7 屏 → `runs/verification/2026-07-01-onboarding-i18n.md`

## Spec Patch

将回写 `specs/onboarding-i18n/spec.md`：

1. **ADDED Scenario**: Flow guide setup steps in Chinese（4 条 Quick setup 步骤）
2. **ADDED Scenario**: Permission mode labels in Chinese（4 种权限模式标签+描述）
3. **MODIFIED** `Sidecar error on Windows`：明确 ModelsStep 与 Welcome Sidecar 错误均适用
