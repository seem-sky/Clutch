---
comet_change: windows-installer-ux
role: technical-design
canonical_spec: openspec
---

# Windows Installer UX — 技术设计

> Canonical spec: `openspec/changes/windows-installer-ux/specs/windows-installer-ux/spec.md`

## 1. 问题陈述

Windows 桌面能力（MSI/NSIS、Hybrid、凭据管理器）已合并，但 **Release 分发与安装指引仍弱于 macOS**：tag 发版仅上传 DMG；`INSTALL.md` Windows 章节过短；Tauri 默认 NSIS 未配置快捷方式；Issue 模板缺少 Windows 安装选项。`onboarding-i18n` 已覆盖向导内 SmartScreen 文案，本 change 聚焦 **安装包分发与装后路径**。

## 2. 方案（方案 B — Release parity + 文档 + NSIS UX）

### 2.1 Release CI 数据流

```
push tag v*  ──┬──► preflight (ubuntu)
               │
               ├──► build-macos-dmg (macos-latest)
               │      pnpm tauri build
               │      sha256 DMG → SHA256SUMS.txt
               │      cat GATEKEEPER + SMARTSCREEN → RELEASE_BODY.md
               │      gh release upload DMG + body (push 时)
               │
               └──► build-windows-installers (windows-latest)
                      同 windows-build.yml toolchain
                      pnpm tauri build (apps/desktop)
                      sha256 exe+msi → SHA256SUMS-windows.txt
                      gh release upload (仅 files，不覆盖 body)
```

**workflow_dispatch 重建**：与 macOS 现有行为一致 — 两 job 均 `ref: release_tag`，Windows 仅追加/覆盖同名 installer 资产。

**Python 运行时**：Windows job 同样设置 `UV_PYTHON_PREFERENCE: only-managed` + `uv python install 3.11`，避免 PyInstaller 使用旧 OpenSSL 导致 Sidecar HTTPS 失败（与 macOS Release 注释同源）。

### 2.2 `release.yml` 变更要点

新增 job `build-windows-installers`：

| Step | 说明 |
|------|------|
| checkout | 同 macOS，`ref` 按 event 选择 |
| toolchain | pnpm 9.15.0 · node 22 · uv · rust stable |
| deps | `pnpm install --frozen-lockfile` + `uv sync --extra dev` |
| build | `working-directory: apps/desktop` → `pnpm tauri build` |
| checksum | `bundle/nsis/` + `bundle/msi/` 下产物 → `SHA256SUMS-windows.txt`（Git Bash `shasum`） |
| upload | `softprops/action-gh-release@v3` · files: `*-setup.exe`, `*.msi`, checksum |

macOS job 调整：

- 新增 step **Compose release body**：`.github/RELEASE_BODY.md` = Gatekeeper + SmartScreen
- `body_path` 改为 `RELEASE_BODY.md`（仅 `github.event_name == push'` 首次创建 Release 时）

### 2.3 新建 `.github/RELEASE_SMARTSCREEN_NOTICE.md`

结构对称 `RELEASE_GATEKEEPER_NOTICE.md`：

- 未签名 / 未知发布者免责
- SmartScreen 步骤（「更多信息 → 仍要运行」）
- SHA256 校验（`SHA256SUMS-windows.txt`）
- 装后验证：`curl http://127.0.0.1:8123/health`
- 链接 `docs/INSTALL.md` §Windows
- 英文短摘要段落

### 2.4 Tauri `tauri.conf.json`

在 `bundle` 下增加（Tauri 2 schema）：

```json
"windows": {
  "nsis": {
    "displayLanguageSelector": false,
    "installerIcon": "icons/icon.ico",
    "shortcutName": "Clutch",
    "startMenuFolder": "Clutch"
  }
}
```

Tauri 2 NSIS 默认创建开始菜单快捷方式；`shortcutName` / `startMenuFolder` 保证可发现性。桌面快捷方式：若 schema 支持 `createDesktopShortcut: true` 则启用，否则依赖 NSIS 默认「创建桌面快捷方式」选项（实现时以 `tauri build` 产出为准，不自定义 `.nsi` 脚本）。

MSI（WiX）保持默认，除非人工验收发现开始菜单缺失。

### 2.5 文档与模板

**`docs/INSTALL.md`**（新增/扩展，macOS 章节不动）：

| 新节 | 内容 |
|------|------|
| Windows SmartScreen | 逐步截图级文字说明、官方 Release 链接 |
| WebView2 | Evergreen 依赖；Win10 21H2+ 通常已满足；缺失时 Microsoft 安装链接 |
| Windows 升级 | 先退出 Clutch（任务管理器结束 `orchestrator`）→ 运行新 installer |
| Windows 卸载 | 设置 → 应用 → Clutch；可选删除 `%APPDATA%\clutch` |
| Windows 故障排除 | PowerShell：`Test-NetConnection 127.0.0.1 -Port 8123`；`Get-Process Clutch, orchestrator` |

**`README.md`**：Windows 小节增加「从 Releases 下载 `.exe` / `.msi`」与 SmartScreen 一行免责。

**`installation_issue.yml`**：dropdown 增加 `Windows NSIS (.exe)`、`Windows MSI`。

**`docs/releases/v1.0.md`**：历史快照 footnote —「v1.0.0 当时无 Windows 包；当前见 PRODUCT_INTRO」。

**`docs/PRODUCT_INTRO.md`**：§5.4 注明 tag Release 同时发布 Windows 安装包。

### 2.6 `windows-build.yml` 对齐

artifact glob 与 `release.yml` Windows job 使用相同路径模式，避免 PR CI 与 Release 产出不一致。无需重复 upload Release 逻辑。

## 3. 不在范围

- Authenticode 签名、Tauri updater、Sidecar 应用内重启 UI
- Linux 安装包
- Playwright Windows 安装 E2E

## 4. 验证

| 层级 | 命令 / 动作 |
|------|-------------|
| 静态 | workflow YAML review |
| CI | `windows-build.yml` on PR |
| 本地 | Windows: `cd apps/desktop && pnpm tauri build` |
| 人工 | VM 清单 → `runs/verification/2026-07-01-windows-installer-ux.md` |

## 5. 开放问题（已决议）

| ID | 决议 |
|----|------|
| OQ-1 Release body | macOS job 拼接 `RELEASE_BODY.md` |
| OQ-2 INV-R6 | 首版不加；workflow 内 glob 断言即可 |
