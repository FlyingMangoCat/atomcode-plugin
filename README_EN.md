# AtomCode Plugin

AtomCode's Yunzai plugin - connect AI coding agent to QQ groups

[中文](README.md) | English

## Features

- `#atomcode <task>` - dispatch AI coding task
- `#atomcode new-session` - start new session
- `#atomcode directory [path]` - view/switch working directory
- `#atomcode stop` - stop current task
- `#atomcode process [full|progress|answer]` - process display level
- `#atomcode login` - scan QR code login (free quota)
- `#atomcode quota` - query CodingPlan usage
- `#atomcode install` - install/update atomcode
- `#atomcode update` - check upstream new version
- `#atomcode config` - view config summary
- `#atomcode version` - view version and changelog
- `#atomcode help` - show this help

All commands support `#ac` abbreviation (case-insensitive): `#ac help`, `#AC version`, etc.

## Installation

### Prerequisites

- Node.js >= 18.0.0
- Yunzai bot (FMC/Miao/TRSS any core)

### Installation Steps

1. Clone repository to Yunzai plugins directory (choose one source):

**Gitee (recommended for China)**:
```bash
cd Yunzai/plugins
git clone https://gitee.com/huifeidemangguomao/atomcode-plugin.git
```

**GitCode (backup for China)**:
```bash
cd Yunzai/plugins
git clone https://gitcode.com/huifeidemangguomao/atomcode-plugin.git
```

**GitHub (international)**:
```bash
cd Yunzai/plugins
git clone https://github.com/FlyingMangoCat/atomcode-plugin.git
```

2. Install dependencies:

```bash
cd atomcode-plugin
npm install
```

3. Restart Yunzai bot

Plugin will auto-load. Send `#atomcode help` to verify installation.

## Configuration

### Default Configuration

Plugin default config in `config/default_config/atomcode.yaml`, main options:

- `enable`: feature toggle (default true)
- `invite`: invite code (default 2HDR8HFQ)
- `daemon_port`: daemon port (default 13456)
- `daemon_idle_timeout`: daemon idle timeout (default 30 minutes)
- `process_level`: process display level (default answer)

### User Configuration

User config in `config/config/atomcode.yaml`, overrides default config.

### FMC Panel Configuration

FMC core users can configure plugin graphically in panel "Configuration Management" page (reads `config/schema.yaml`).

## Development

### Directory Structure

```
atomcode-plugin/
├── index.js              # plugin entry
├── package.json          # package config (with #atomcode aliases)
├── plugin.yaml         # L2 permission declaration
├── apps/                 # command implementations
│   ├── help.js         # help command
│   ├── task.js       # task dispatch
│   ├── lifecycle.js  # lifecycle management
│   └── configcmd.js  # config commands
├── components/         # self-contained components
│   ├── App.js       # business base class
│   ├── Cfg.js     # config management
│   ├── Common.js   # common utilities
│   ├── Version.js   # version & core detection
│   └── common/Plugin.js  # V3 base class
├── lib/              # bridge layer
│   ├── daemon.js   # daemon HTTP/SSE client
│   ├── bridge.js   # QQ & daemon bridge
│   ├── installer.js  # installation management
│   ├── auth.js   # login dual channel
│   ├── session.js   # session management
│   └── gate.js  # FMC integration gate
└── config/       # config directory
    ├── default_config/  # default config
    ├── config/     # user config
    └── schema.yaml  # FMC panel config semantics
```

### Core Design

- **Fully self-contained**: doesn't depend on miao-plugin or any core internal modules
- **Cross-core compatible**: detects core type via `Version.coreType()`, FMC enables integration, other cores degrade to standalone mode
- **miao style**: components mounted under `#atomcode`, `App.init()` declarative registration

### Development Guidelines

- Comments only write technical facts, not conversation traces
- Permissions via `rule.permission` declaration, no hardcoded QQ numbers
- Rendering prioritizes `e.runtime.render`, fallback to `puppeteer`

## License

MIT License

## Author

会飞的芒果猫 (FlyingMangoCat)

## Repository

https://gitee.com/huifeidemangguomao/atomcode-plugin
https://gitcode.com/huifeidemangguomao/atomcode-plugin
https://github.com/FlyingMangoCat/atomcode-plugin

## Acknowledgements

This project references the following excellent open source projects:

- **[miao-plugin](https://github.com/yoimiya-kokomi/miao-plugin)**: component organization, App.js declarative registration, Version.js core detection
- **[liulian-plugin](https://github.com/liulian-org/liulian-plugin)** ([Gitee mirror](https://gitee.com/liulian-org/liulian-plugin)): self-contained base class approach (adapter/lib/plugin.js)
- **[MangoCat-Yunzai](https://github.com/mangocat-org/MangoCat-Yunzai)** ([Gitee mirror](https://gitee.com/mangocat-org/MangoCat-Yunzai)): test style (node:test), config schema spec, security audit red line rules
- **[AtomCode](https://github.com/atomcode-org/atomcode)** ([Gitee mirror](https://gitee.com/atomcode-org/atomcode)): AI coding agent capability interface, daemon HTTP/SSE API, login dual channel design

Thanks to the authors and contributors of the above projects. Many design ideas and code organization methods in this project benefit from them.