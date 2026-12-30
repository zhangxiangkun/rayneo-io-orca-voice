# Orca 语音指挥（OrcaVoice）— 雷鸟 iO 智能眼镜 Orca 语音伴侣

基于雷鸟官方 `@rayneo/rapp-pack` SDK 开发的独立 **RayNeo iO** 应用（`package: com.orcavoice.rayneo`，与镜阅 Reader 完全独立，可同时安装互不覆盖），用于通过语音连接电脑端 **[Orca (`stablyai/orca`)](https://orca.dev/)** 并向 Claude Code / Codex / Gemini / Worktree / 终端下发命令，同时将 Agent 回复分页回显到眼镜 HUD（`540×220`）。

---

## 核心特性

- **眼镜端专注 HUD（`540×220`）**：
  - 底部 6 个大按钮直达全部操作：**说话/停止**、**发送/取消**、**目标**（循环切换 Agent/Worktree/终端）、**拉回复**、**翻页**、**字号**（小 15px / 中 18px / 大 22px）。
  - 实时显示语音流式识别文字与 Agent 异步完成后的回复内容，支持方向键/旋钮翻页。
- **原生流式语音识别（`speechRecognition`）**：
  - 支持选择 **自动 / 眼镜麦 / 手机麦**、**中文 / English**、**说完直发 / 草稿确认**。
  - 若宿主尚未配置语音密钥，手机端保留完整文字输入框与一键发送。
- **零依赖电脑端加密 WSS 桥接（`tools/orca_bridge.py`）**：
  - 仅依赖 Python 3 标准库 + `openssl`，自签名 EC P-256 TLS + SHA-256 指纹配对，支持局域网和 Tailscale（`100.64.0.0/10`），免改 `networkHosts` 白名单。
  - 支持手机端 **扫码配对** 或 **剪贴板粘贴配对码** 一键连接。
  - 自动发现 Orca 中的 Chat Agent、Terminal Agent、Worktree、终端与仓库，支持 `agent send`（含 `--now` 插话与自动 `agent wait` 推送回复）、`orchestration send`、`terminal send/read`、`agent launch` 与 `worktree create`。

---

## 快速安装与使用

### 1. 安装 `.rpk` 到手机与雷鸟 iO 眼镜
- 下载仓库中的 [`release/OrcaVoice-v0.1.0.rpk`](release/OrcaVoice-v0.1.0.rpk) 到安卓手机 `Download` 目录。
- 在 **雷鸟 AI 眼镜 App** → 个人中心 → 打开 **开发者模式** → **DevTool** → **导入 RPK**，选择 `OrcaVoice-v0.1.0.rpk`。
- 在 Park 的 **「我的」** 中打开 **Orca 语音指挥**（独立应用，不影响已安装的镜阅 Reader）。

### 2. 在运行 Orca 的电脑上启动桥接脚本
1. 先在 Orca 桌面端 `Settings → General → Command line` 注册命令行工具（macOS / Windows 为 `orca`，Linux 为 `orca-ide`）。
2. 确保电脑与手机处于同一局域网或同一 Tailscale 网络，运行：
   ```bash
   python3 tools/orca_bridge.py

   # 如需转发至已配对的 Remote Orca Server：
   # python3 tools/orca_bridge.py --environment <server-name>

   # 如需离线模拟测试（不依赖本机安装 Orca）：
   # python3 tools/orca_bridge.py --mock
   ```
3. 打开手机端 **Orca 语音指挥** → 切到 **「连接」** 页 → 点击 **「扫码配对」** 扫描终端二维码，或复制 `wss://<IP>:8444/orca#<指纹>` 后点击 **「粘贴并连接」**（首次在雷鸟弹窗点「允许」）。
4. 戴上雷鸟 iO 眼镜，点击 **「说话」** 即可用语音向 Orca 下发命令。

> 提示：如需配置宿主语音识别，请在雷鸟 App **DevTool → 语音输入** 中填写对应语音配置。

---

## 本地二次开发与打包

需要 Node.js `22.18+` 或 `24.11+`：

```bash
npm install
npm run resources
npm run lint
npm run check
npm run build
```

---

## 相关独立应用

- **[镜阅 Reader（rayneo-io-glassread）](https://github.com/zhangxiangkun/rayneo-io-glassread)**：独立打包的 RayNeo iO 多格式电子书阅读器（`com.glassread.txtreader`），支持 EPUB/TXT/DOCX/MD/HTML/FB2/ZIP、头控翻页与 ReadEra/Legado 直连，可与本应用同时安装互不冲突。
