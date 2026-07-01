# Tasks — windows-installer-ux

## 1. Tauri 安装器配置

- [x] 1.1 在 `tauri.conf.json` 添加 `bundle.windows` / NSIS 快捷方式与开始菜单配置
- [x] 1.2 本地或 CI 验证 `pnpm tauri build` 产出路径与命名符合 Release 上传 glob

## 2. Release CI 与发版资产

- [x] 2.1 `release.yml` 新增 `build-windows-installers` job（parallel to macOS，needs preflight）
- [x] 2.2 上传 NSIS `.exe`、MSI 及 Windows `SHA256SUMS-windows.txt` 到 GitHub Release（tag push + workflow_dispatch）
- [x] 2.3 新建 `.github/RELEASE_SMARTSCREEN_NOTICE.md` 并接入 Release body
- [x] 2.4 对齐 `windows-build.yml` artifact 路径/命名与 release job 一致

## 3. 用户文档与模板

- [x] 3.1 扩充 `docs/INSTALL.md` — Windows SmartScreen、WebView2、升级、卸载、故障排除（PowerShell）
- [x] 3.2 更新 `README.md` §Windows 安装 — 指向 Release 资产与 notice
- [x] 3.3 更新 `docs/PRODUCT_INTRO.md` §桌面端打包 / 安装 — Windows Release 分发
- [x] 3.4 更新 `.github/ISSUE_TEMPLATE/installation_issue.yml` — Windows 安装方式选项
- [x] 3.5 修正过时 release snapshot（`docs/releases/v1.0.md` footnote 或等效）

## 4. 发版门禁（可选）

- [x] 4.1 评估并最小扩展 `scripts/release-preflight.sh`（Windows artifact 命名/存在性，若需要）— 首版跳过，workflow 内 glob 断言

## 5. 验证

- [ ] 5.1 CI：`windows-build.yml` 或 PR 触发 Windows job 绿
- [ ] 5.2 人工 Windows VM 验收清单（下载 → SmartScreen → 安装 → health → 卸载）
- [ ] 5.3 证据写入 `runs/verification/2026-07-01-windows-installer-ux.md`
