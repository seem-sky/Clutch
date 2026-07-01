---
change: windows-installer-ux
design-doc: docs/superpowers/specs/2026-07-01-windows-installer-ux-design.md
base-ref: 67daadd4b89474e87de3899e201d0e2b93228f3f
---

# Windows Installer UX 实现计划

> **面向 AI 代理的工作者：** 必需子技能：`executing-plans` 或 `subagent-driven-development`。步骤使用 `- [ ]` 跟踪进度。

**目标：** GitHub Release 提供 Windows NSIS/MSI；SmartScreen 文档 parity；NSIS 开始菜单/快捷方式可发现。

**架构：** `release.yml` 并行 Windows job + `RELEASE_SMARTSCREEN_NOTICE.md` + `tauri.conf.json` bundle.windows + INSTALL 扩充。

**技术栈：** GitHub Actions · Tauri 2 bundle · Markdown 文档

---

## 文件结构

| 文件 | 职责 |
|------|------|
| `.github/workflows/release.yml` | 新增 `build-windows-installers`；macOS 合并 release body |
| `.github/workflows/windows-build.yml` | artifact glob 与 release 对齐 |
| `.github/RELEASE_SMARTSCREEN_NOTICE.md` | Windows 未签名安装说明 |
| `.github/RELEASE_BODY.md` | CI 生成（gitignore 或 ephemeral，不提交） |
| `apps/desktop/src-tauri/tauri.conf.json` | `bundle.windows.nsis` 配置 |
| `docs/INSTALL.md` | Windows 安装/升级/卸载/故障排除 |
| `README.md` | Windows Release 下载指引 |
| `docs/PRODUCT_INTRO.md` | 打包与分发说明 |
| `.github/ISSUE_TEMPLATE/installation_issue.yml` | Windows 安装方式选项 |

---

### 任务 1：Tauri NSIS 配置

- [ ] **1.1** 添加 `bundle.windows.nsis` 到 `tauri.conf.json`
- [ ] **1.2** Windows 上 `pnpm tauri build` 验证产出与快捷方式（或 CI artifact 检查）

### 任务 2：Release CI

- [ ] **2.1** 编写 `RELEASE_SMARTSCREEN_NOTICE.md`
- [ ] **2.2** `release.yml` — `build-windows-installers` job + SHA256 + upload
- [ ] **2.3** `release.yml` — macOS job 拼接 `RELEASE_BODY.md`
- [ ] **2.4** 对齐 `windows-build.yml` glob

### 任务 3：文档与模板

- [ ] **3.1** 扩充 `docs/INSTALL.md` Windows 章节
- [ ] **3.2** 更新 `README.md`、`PRODUCT_INTRO.md`
- [ ] **3.3** 更新 `installation_issue.yml` + `docs/releases/v1.0.md` footnote

### 任务 4：验证

- [ ] **4.1** `windows-build.yml` CI 绿（或 workflow 语法验证）
- [ ] **4.2** 人工 Windows VM 验收清单
- [ ] **4.3** 证据 `runs/verification/2026-07-01-windows-installer-ux.md`
- [ ] **4.4** 勾选 `openspec/changes/windows-installer-ux/tasks.md`

---

## 验证命令

```bash
./scripts/verify.sh
# Windows 维护者额外：
cd apps/desktop && pnpm tauri build
```
