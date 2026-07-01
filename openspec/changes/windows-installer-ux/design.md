## Context

- **现状**：Windows 构建链路已通 — `pnpm tauri build` 在 `windows-latest` 产出 `bundle/nsis/*-setup.exe` 与 `bundle/msi/*_en-US.msi`；`windows-build.yml` 在 PR/手动触发时上传 artifact。
- **Release 路径**：macOS tag → `release.yml` → DMG + SHA256 + Gatekeeper notice；Windows **不在** tag Release 资产列表中。
- **用户文档**：`INSTALL.md` §3 Windows 仅 2 行；§4–§10 仍以 macOS Gatekeeper / `Cmd+Q` / `lsof` 为主；`docs/releases/v1.0.md` 仍写「No Windows installers」。
- **Onboarding 已覆盖**：`onboarding-i18n` 已补 SmartScreen 环境检查文案 — 本 change **不重复** onboarding 翻译工作。
- **约束**：无 Windows 代码签名证书（类比 D31 未签名 DMG）；不引入新 npm 依赖；CI 变更须与现有 `release-preflight.sh` 门禁兼容。

## Goals / Non-Goals

**Goals:**

- Tag 发版时 GitHub Releases 同时提供 Windows NSIS + MSI 与 SHA256 校验
- Windows 用户获得与 macOS 对称的安装/首次启动/升级/卸载/故障排除文档
- Tauri NSIS 配置：开始菜单入口、可选桌面快捷方式、清晰产品名与安装路径
- Issue 模板与 README 反映 Windows 为正式分发路径
- 人工验收：干净 Windows 10/11 VM 完整走通「下载 → SmartScreen → 安装 → health → 卸载」

**Non-Goals:**

- Windows Authenticode 代码签名 / SmartScreen 完全消除（需证书与预算）
- Tauri 自动更新（OSR-20）
- 应用内 Sidecar 失败重启 UX（属通用运行时，非安装包 scope）
- Linux / ARM Windows 支持
- Playwright Windows 安装器 E2E 自动化（本 change 以人工 + CI build 为主）

## Decisions

### D1 · Release 主推荐格式

**选择**：GitHub Release **主推 NSIS `*-setup.exe`**（向导体验）；MSI 作为企业/静默安装备选，两者均上传。

**理由**：README 已推荐 `.exe`；NSIS 向导对终端用户更友好；MSI 保留兼容 GPO/IT 场景。

### D2 · Release workflow 结构

**选择**：在 `release.yml` 新增 `build-windows-installers` job（`windows-latest`），`needs: preflight`，与 macOS job **并行**；复用与 `windows-build.yml` 相同的 toolchain 步骤；upload 到同一 GitHub Release。

**理由**：避免 Windows 构建阻塞 macOS DMG；preflight（gitleaks + release-preflight）仍串行门禁。

**备选**：仅文档不改 CI — rejected，核心问题是 Release 无 Windows 资产。

### D3 · Release 说明文档

**选择**：新建 `.github/RELEASE_SMARTSCREEN_NOTICE.md`（中英 SmartScreen 步骤、SHA256 校验、`curl` health 检查）；Release body 合并 macOS notice + Windows notice（或 workflow 拼接 `body_path`）。

**理由**：与 `RELEASE_GATEKEEPER_NOTICE.md` 对称；降低 Issue 重复提问。

### D4 · Tauri Windows bundle 配置

**选择**：在 `tauri.conf.json` `bundle` 下增加 `windows` 块 — NSIS：`displayLanguageSelector: false`（仅 en-US）、`installerIcon` 沿用 `icon.ico`、`startMenuFolder` / `shortcuts` 启用桌面与开始菜单；WIX/MSI 保持 Tauri 默认除非发现 UX 缺陷。

**理由**：最小 diff 改善 discoverability；不自定义 NSIS 脚本（避免维护负担）。

### D5 · 文档与模板

**选择**：

- `INSTALL.md` 新增独立 **§Windows 安装与 SmartScreen**、**§Windows 升级/卸载**、**§Windows 故障排除**（PowerShell 等价命令替代 macOS-only 工具）
- `installation_issue.yml` 增加 `Windows NSIS (.exe)` / `Windows MSI` 安装方式
- 修正 `docs/releases/v1.0.md` 历史快照注释（或加 footnote 指向当前 PRODUCT_INTRO）

### D6 · 验证策略

**选择**：

1. CI：`release.yml` / `windows-build.yml` 构建成功（PR 可测 workflow 语法）
2. 本地/维护者：`pnpm tauri build` on Windows 产出路径断言
3. 人工：VM 清单 — SmartScreen bypass、开始菜单启动、`curl 127.0.0.1:8123/health`、设置卸载、可选 `%APPDATA%\clutch` 清理

## Risks / Trade-offs

| 风险 | 缓解 |
|------|------|
| Windows Release job 显著延长 tag 发版时间 | 与 macOS 并行；失败不阻塞 DMG 上传（job 独立，Release 部分资产仍可用） |
| 未签名 SmartScreen 仍拦截部分用户 | 文档 + Release notice 逐步说明；签名留 OSR 后续 |
| WebView2 缺失导致白屏 | INSTALL.md 注明 Evergreen WebView2 依赖；Windows 10 21H2+ 通常已带 |
| `release-preflight.sh` 仅 macOS 路径假设 | 扩展或文档注明 Windows job 独立 preflight 检查项 |
| INSTALL.md 膨胀 | 按平台分节，macOS 章节保持不动 |

## Migration Plan

1. 更新 `tauri.conf.json` Windows bundle 配置
2. 扩展 `release.yml` + Release notice 文件
3. 文档与 Issue 模板
4. 维护者在 Windows VM 人工验收
5. 更新 `PRODUCT_INTRO.md` §桌面端打包 / §安装

无用户数据迁移；已安装用户不受安装器配置变更影响（仅新下载包）。

## Open Questions

- **OQ-1**：Release body 是单文件合并 notice 还是 workflow 拼接两个 markdown？→ 实现时选维护成本更低者（倾向 workflow `cat` 合并）。
- **OQ-2**：是否在 `release-preflight.sh` 增加 INV-R6「Windows artifact 命名约定」？→ 若 release job 稳定则追加，否则先文档约定。
