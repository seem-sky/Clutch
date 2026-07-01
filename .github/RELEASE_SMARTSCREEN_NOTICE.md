## ⚠️ 未签名 Windows 安装包 — 首次安装必读

当前 Clutch **没有 Windows Authenticode 代码签名**（开源初期常见做法，见仓库 `memory/DECISIONS.md` D31）。  
**这不是病毒，也不是安装包损坏。** Windows SmartScreen 对未签名应用可能显示「未知发布者」或阻止启动。

### 你可能看到的提示（均属正常现象）

- 「Windows 已保护你的电脑」/ Microsoft Defender SmartScreen 拦截
- 「未知发布者」
- 安装程序被阻止运行

### 解决方法（推荐顺序）

1. 确认从 **[GitHub Releases](https://github.com/fancy1108/Clutch/releases)** 官方页面下载，并核对附件 **SHA-256**（见同目录 `SHA256SUMS-windows.txt`）
2. 双击 `Clutch_*_x64-setup.exe`（NSIS 向导，推荐）或 `Clutch_*_x64_en-US.msi`
3. 若 SmartScreen 弹出警告 → 点击 **「更多信息」** → **「仍要运行」**（或「Run anyway」）
4. 按向导完成安装；从 **开始菜单 → Clutch** 启动（安装程序会创建快捷方式）

### 验证安装成功

启动 Clutch 后约 5 秒，在 **PowerShell** 执行：

```powershell
curl.exe -s http://127.0.0.1:8123/health
```

应返回：`{"status":"ok"}`

### WebView2 依赖

Clutch 使用 Microsoft Edge WebView2 渲染界面。Windows 10 21H2+ / Windows 11 通常已预装 **Evergreen WebView2**。若启动后窗口空白，请安装 [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) 后重试。

### 校验下载完整性（可选）

```powershell
# 在下载目录，对照 SHA256SUMS-windows.txt 中的哈希值
Get-FileHash .\Clutch_*-setup.exe -Algorithm SHA256
```

### 更多说明

- 完整安装步骤：[`docs/INSTALL.md`](docs/INSTALL.md)
- 数据与隐私：[`docs/DATA_AND_PRIVACY.md`](docs/DATA_AND_PRIVACY.md)
- 从源码构建：[`docs/BUILD_FROM_SOURCE.md`](docs/BUILD_FROM_SOURCE.md)

---

**English (short):** Windows installers are **unsigned**. SmartScreen warnings are expected. Choose **More info → Run anyway** after verifying the download from GitHub Releases.
