# Comet Design Handoff

- Change: windows-installer-ux
- Phase: design
- Mode: compact
- Context hash: 2c93454c7c1891150812af5cc828afe29a32315de3de26f9e1e1b547ec0e5ca3

Generated-by: comet-handoff.sh

OpenSpec remains the canonical capability spec. This handoff is a deterministic, source-traceable context pack, not an agent-authored summary.

## openspec/changes/windows-installer-ux/proposal.md

- Source: openspec/changes/windows-installer-ux/proposal.md
- Lines: 1-43
- SHA256: b9b2b9852989e7ab00b865e60d3ee1cc06cd6d9012466b9d5f8376898a0f8412

```md
## Why

Clutch v1.0.1 已通过 PR #17 合并 Windows 桌面能力（MSI/NSIS 构建、ConPTY Hybrid、凭据管理器），但**终端用户安装体验仍明显弱于 macOS**：

1. **Release 分发缺口**：`release.yml` 仅在 tag 推送时上传 macOS DMG；Windows 安装包仅存在于 PR 手动 workflow artifact，GitHub Releases 页面无 `.exe`/`.msi` 可下载
2. **文档不对称**：`INSTALL.md` / `README.md` 对 macOS Gatekeeper 有完整章节与 `RELEASE_GATEKEEPER_NOTICE.md`，Windows SmartScreen、升级覆盖、卸载仅数行简述
3. **安装器默认配置未打磨**：`tauri.conf.json` 无 NSIS/MSI 自定义（开始菜单、桌面快捷方式、安装路径说明）；Issue 模板仍无 Windows 安装选项
4. **OSR-19 未验收**：`docs/ARCHITECTURE.md` / ROADMAP 仍将 Windows MSI 标为 ❌

Windows 用户从 Release 下载 → 安装 → 首次启动的路径缺乏与 macOS 同等级别的可预期性与故障排除指引。

## What Changes

- 扩展 `release.yml`：tag 发版时并行构建并上传 Windows NSIS `.exe` + MSI + SHA256 校验文件
- 新增 Windows Release 说明（SmartScreen / 未签名安装包），与 macOS Gatekeeper notice 对称
- 扩充 `docs/INSTALL.md` Windows 章节：SmartScreen 步骤、WebView2 前置、升级/卸载、故障排除、健康检查
- 配置 Tauri Windows bundle（NSIS 快捷方式、安装目录、显示名称等 UX 项）
- 更新 `installation_issue.yml`、README、PRODUCT_INTRO 与过时 release snapshot
- 人工验收清单 + 可选 release-preflight 扩展

## Capabilities

### New Capabilities

- `windows-installer-ux`: Windows 安装包从 GitHub Release 分发、SmartScreen 用户指引、安装器 UX 配置与文档 parity

### Modified Capabilities

（无 — 主规格库尚无 windows-installer 基线 spec）

## Impact

| 区域 | 文件 |
|------|------|
| Release CI | `.github/workflows/release.yml` |
| Windows CI 对齐 | `.github/workflows/windows-build.yml`（artifact 路径/命名一致性） |
| Release 文案 | `.github/RELEASE_SMARTSCREEN_NOTICE.md`（新建） |
| 安装器配置 | `apps/desktop/src-tauri/tauri.conf.json` |
| 用户文档 | `docs/INSTALL.md`、`README.md`、`docs/PRODUCT_INTRO.md` |
| Issue 模板 | `.github/ISSUE_TEMPLATE/installation_issue.yml` |
| 发版门禁 | `scripts/release-preflight.sh`（如需 Windows artifact 校验） |

无 Sidecar 业务逻辑、LangGraph、React 编排 UI 变更。
```

## openspec/changes/windows-installer-ux/design.md

- Source: openspec/changes/windows-installer-ux/design.md
- Lines: 1-94
- SHA256: 330baee151bdac26a2b13f240327f8298e6c837f09803f5f6aa7c2d89179623d

[TRUNCATED]

```md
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

```

Full source: openspec/changes/windows-installer-ux/design.md

## openspec/changes/windows-installer-ux/tasks.md

- Source: openspec/changes/windows-installer-ux/tasks.md
- Lines: 1-31
- SHA256: d0a3c8cdb77e4844759730dc91e5d495de279e55c4fd51ae612b1767b41d76f4

```md
# Tasks — windows-installer-ux

## 1. Tauri 安装器配置

- [ ] 1.1 在 `tauri.conf.json` 添加 `bundle.windows` / NSIS 快捷方式与开始菜单配置
- [ ] 1.2 本地或 CI 验证 `pnpm tauri build` 产出路径与命名符合 Release 上传 glob

## 2. Release CI 与发版资产

- [ ] 2.1 `release.yml` 新增 `build-windows-installers` job（parallel to macOS，needs preflight）
- [ ] 2.2 上传 NSIS `.exe`、MSI 及 Windows `SHA256SUMS.txt` 到 GitHub Release（tag push + workflow_dispatch）
- [ ] 2.3 新建 `.github/RELEASE_SMARTSCREEN_NOTICE.md` 并接入 Release body
- [ ] 2.4 对齐 `windows-build.yml` artifact 路径/命名与 release job 一致

## 3. 用户文档与模板

- [ ] 3.1 扩充 `docs/INSTALL.md` — Windows SmartScreen、WebView2、升级、卸载、故障排除（PowerShell）
- [ ] 3.2 更新 `README.md` §Windows 安装 — 指向 Release 资产与 notice
- [ ] 3.3 更新 `docs/PRODUCT_INTRO.md` §桌面端打包 / 安装 — Windows Release 分发
- [ ] 3.4 更新 `.github/ISSUE_TEMPLATE/installation_issue.yml` — Windows 安装方式选项
- [ ] 3.5 修正过时 release snapshot（`docs/releases/v1.0.md` footnote 或等效）

## 4. 发版门禁（可选）

- [ ] 4.1 评估并最小扩展 `scripts/release-preflight.sh`（Windows artifact 命名/存在性，若需要）

## 5. 验证

- [ ] 5.1 CI：`windows-build.yml` 或 PR 触发 Windows job 绿
- [ ] 5.2 人工 Windows VM 验收清单（下载 → SmartScreen → 安装 → health → 卸载）
- [ ] 5.3 证据写入 `runs/verification/2026-07-01-windows-installer-ux.md`
```

## openspec/changes/windows-installer-ux/specs/windows-installer-ux/spec.md

- Source: openspec/changes/windows-installer-ux/specs/windows-installer-ux/spec.md
- Lines: 1-62
- SHA256: 801d44be06549245bdd73a793579cb41cd38285cd42d55e2af38d9b47689a66f

```md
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
```

