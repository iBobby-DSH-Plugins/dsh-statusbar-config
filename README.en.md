# Status Bar Plus

[简体中文](README.md) · English

See cache reads, uncached input and output separately to check whether the cache is working.

![Cache reads, uncached input and output below the composer](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-statusbar-config/main/docs/images/token-counts.webp)

DSH 0.3.0-rc.4 verified by source review, automated checks and isolated Web loading. Desktop testing on this version is pending.

Plugin Node.js range `>=22`

## Install and use

In DSH Desktop, open Plugins → Add plugin → Git repository and paste this URL. Quit and reopen DSH after installation.

```text
https://github.com/iBobby-DSH-Plugins/dsh-statusbar-config.git
```

Send a message. Read the turn totals under the answer and session totals below the composer. Click the usage button for details.

## Reading the counters

| Label | Scope |
|---|---|
| Session | Entire conversation |
| Window | Usage accumulated since the last successful compaction |
| Compaction marker | The summary request itself, including Goal startup and pre-verification summaries |

![Session and Window counters after compaction](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-statusbar-config/main/docs/images/after-compaction.webp)

Window measures cumulative usage. The native context meter measures occupied space. Incomplete data leaves the native display intact. See the [counter guide](https://github.com/iBobby-DSH-Plugins/dsh-statusbar-config/blob/main/docs/usage.md).

## Sources and licensing

Original code and documentation by iBobby use [MITNC-1.0](LICENSE). [Upstream material from MannixHu/dsh-statusbar-config](https://github.com/iBobby-DSH-Plugins/dsh-statusbar-config/blob/main/docs/THIRD_PARTY_NOTICES.md) remains under MIT, exempt from MITNC restrictions.
