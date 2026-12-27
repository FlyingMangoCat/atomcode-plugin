# Contributing Guide

[中文](CONTRIBUTING.md) | English

Thanks for your interest in the AtomCode plugin! This document explains how to contribute to the project.

## Development Environment

### Prerequisites

- Node.js >= 18.0.0
- Git
- Yunzai bot core (FMC/Miao/TRSS, any one) for testing

### Local Development

```bash
# Clone the repository
git clone https://gitee.com/huifeidemangguomao/atomcode-plugin.git
cd atomcode-plugin

# Install dependencies
npm install

# Run tests
npm test

# Link to local Yunzai plugins directory (optional)
ln -s "$(pwd)" /path/to/Yunzai/plugins/atomcode-plugin
```

## Code Standards

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation update
- `style:` code style adjustment (no functional change)
- `refactor:` refactoring (neither bug fix nor feature addition)
- `perf:` performance improvement
- `test:` test-related
- `chore:` build process or auxiliary tool changes

Examples:
```
feat: add #atomcode version command for changelog rendering
fix: fix #ac abbreviation regex matching issue
docs: update README installation steps
```

### Code Style

- Use ES Module (`import/export`)
- Components mounted under `#atomcode` alias
- Comments only write technical facts, no conversation traces
- Permissions via `rule.permission` declaration, no hardcoded QQ numbers

### Test Requirements

- New features must include test cases
- All tests must pass (`npm test`)
- Test coverage: loading, config, components, security audit

## Contribution Workflow

### 1. Fork the Repository

Fork this repository to your account on GitHub/Gitee/GitCode.

### 2. Create Branch

```bash
git checkout -b feat/your-feature
# or
git checkout -b fix/your-bugfix
```

Branch naming suggestions:
- `feat/xxx`: new feature
- `fix/xxx`: bug fix
- `docs/xxx`: documentation update
- `refactor/xxx`: refactoring

### 3. Develop and Commit

```bash
# Develop code
# Run tests
npm test

# Commit (follow Conventional Commits)
git add .
git commit -m "feat: add new feature"
```

### 4. Push and Create PR

```bash
git push origin feat/your-feature
```

Create a Pull Request on GitHub/Gitee/GitCode with description:
- What changed and why
- Test coverage
- Related Issue (if any)

### 5. Code Review

Maintainers will review your PR and may suggest changes. Iterate based on feedback.

## Issue Guidelines

### Reporting Bugs

Please include:
- Reproduction steps
- Expected behavior
- Actual behavior
- Environment info (core type, Node version, plugin version)

### Suggesting Features

Please describe:
- Feature purpose
- Use case
- Possible implementation approach

## Code of Conduct

By participating in this project, you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

Contributed code will be licensed under the [MIT License](LICENSE).

## Contact

- Email: fmc@liulian-ai.top
- Issue: [GitHub Issues](https://github.com/FlyingMangoCat/atomcode-plugin/issues)

Thanks for your contribution!