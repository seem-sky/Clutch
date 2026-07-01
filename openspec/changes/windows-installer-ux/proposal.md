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
