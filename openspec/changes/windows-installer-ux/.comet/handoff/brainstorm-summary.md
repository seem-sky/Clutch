# Brainstorm Summary

- Change: windows-installer-ux
- Date: 2026-07-01
- Status: 用户确认（「继续」）— 采用方案 B

## 确认的技术方案

### 方案对比

| 方案 | 描述 | 优点 | 缺点 |
|------|------|------|------|
| A | 仅补 INSTALL/README 文档，不改 Release CI | 最小 diff | 核心痛点未解：Release 仍无 Windows 包 |
| **B（推荐 · 已选）** | Release 并行 Windows job + SmartScreen notice + Tauri NSIS 配置 + 文档/模板 | 与 macOS 分发 parity；OSR-19 可推进验收 | CI 维护面略增 |
| C | 合并为单一跨平台 RELEASE_NOTICE.md | 维护一份 notice | SmartScreen/Gatekeeper 步骤差异大，用户困惑 |

### 实现架构（方案 B）

```
tag v* push / workflow_dispatch
  → preflight (gitleaks + release-preflight.sh)
  → parallel:
       build-macos-dmg ──► DMG + SHA256 + RELEASE_BODY (Gatekeeper + SmartScreen)
       build-windows-installers ──► NSIS .exe + MSI + SHA256SUMS-windows.txt

tauri.conf.json bundle.windows.nsis
  → startMenuFolder: Clutch
  → desktopShortcut + startMenuShortcut

docs/INSTALL.md
  → §Windows SmartScreen / WebView2 / 升级 / 卸载 / 故障排除
```

## 关键取舍与风险

- **无代码签名**：SmartScreen 仍可能出现；文档 + Release notice 缓解，不承诺消除
- **Release body 合并**：macOS job 在 upload 前 `cat` 两份 notice → `RELEASE_BODY.md`；Windows job 仅追加 files
- **preflight 不扩展 INV-R6（首版）**：Windows artifact 命名在 workflow 内断言；稳定后再加 shell 门禁
- **WebView2**：INSTALL 文档说明 Evergreen 依赖，不打包 bootstrapper（避免安装包膨胀）

## 测试策略

1. **CI**：PR 触发 `windows-build.yml` 绿；Release workflow YAML 语法 review
2. **构建**：Windows runner 上 `pnpm tauri build` 产出 glob 匹配
3. **人工 VM**：下载 → SmartScreen bypass → 开始菜单启动 → `curl 127.0.0.1:8123/health` → 设置卸载

## Spec Patch

- 新增 **WebView2 依赖文档** 验收场景（`specs/windows-installer-ux/spec.md`）
