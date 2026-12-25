# 状态栏增强

简体中文 · [English](https://github.com/iBobby-DSH-Plugins/dsh-statusbar-config/blob/main/README.en.md)

把 Token 用量拆成缓存读取、未缓存输入和输出，方便检查缓存是否生效。

![输入框下方的缓存读取、未缓存输入与输出](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-statusbar-config/main/docs/images/token-counts.webp)

已验证 DSH 0.3.0-rc.4 的源码、自动化检查及隔离 Web 加载，尚未在该版 Desktop 实测。

插件声明的 Node.js 版本范围 `>=22`

## 安装与使用

在 DSH Desktop 的「插件 → 添加插件 → Git 仓库」中粘贴以下地址，安装后完全退出并重新打开 DSH。

```text
https://github.com/iBobby-DSH-Plugins/dsh-statusbar-config.git
```

发送一条消息，在回答末尾看本轮用量，在输入框下方看会话累计。点击原有用量按钮查看明细。

## 如何读数？

| 位置 | 统计范围 |
|---|---|
| Session | 整个会话 |
| Window | 最近一次成功压缩以来的累计用量 |
| 压缩标记 | 本次摘要调用，包括 Goal 启动和校验前摘要 |

![压缩后的 Session 和 Window 两组计数](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-statusbar-config/main/docs/images/after-compaction.webp)

Window 累计用量与原生上下文占用率不同。数据不全时保留原生显示。详见[读数说明](https://github.com/iBobby-DSH-Plugins/dsh-statusbar-config/blob/main/docs/usage.md)。

## 来源与许可

iBobby 的原创代码和文档采用 [MITNC-1.0](LICENSE)。[MannixHu/dsh-statusbar-config 的上游内容](https://github.com/iBobby-DSH-Plugins/dsh-statusbar-config/blob/main/docs/THIRD_PARTY_NOTICES.md)保留 MIT 许可，不受 MITNC 附加限制。
