# Security Policy

[中文](SECURITY.md) | English

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.x     | ✅ Current development version |

## Reporting a Vulnerability

We take security vulnerabilities seriously. If you discover a security vulnerability, please report it via:

### Reporting Channel

- **Email**: fmc@liulian-ai.top
- **Private report**: via GitHub Security Advisories (if enabled for the repository)

### Report Contents

Please include:
- Vulnerability type (e.g., command injection, privilege bypass, information disclosure)
- Reproduction steps (detailed, reproducible)
- Impact scope (which versions, which features)
- Suggested fix (if any)
- Your contact info (optional, for follow-up communication)

### Response Process

1. **Acknowledge receipt**: we will confirm receipt within 72 hours
2. **Assess impact**: evaluate the severity and scope of the vulnerability
3. **Develop fix**: develop and test the fix
4. **Release update**: release the fixed version and public disclosure (optional)
5. **Thank contributor**: acknowledge in CHANGELOG (if contributor agrees)

## Security Best Practices

### For Users

- Regularly update to the latest version
- Do not run in untrusted network environments
- Properly safeguard AtomCode's token and configuration
- Carefully grant AI Agent permissions (see risk statement in help)

### For Contributors

- Do not commit hardcoded keys or tokens
- Do not introduce unaudited dependencies
- Run security audit: `npm run test:security`
- Follow the principle of least privilege

## Known Security Considerations

### Privilege Delegation Risk

The AI Agent has the ability to execute commands and read/write files. Think carefully before delegating usage rights to admins/other levels:
- Authorized users can use the Agent to work on your machine; consequences of damage are borne by the delegator
- Recommended to only delegate to trusted core members
- Write capabilities (modify files/run commands) are an order of magnitude riskier than read-only queries

### Configuration Security

- `config/config/atomcode.yaml` contains sensitive config (e.g., invite code); do not commit to public repositories
- Daemon port is fixed to 127.0.0.1 binding, not accessible externally (security guaranteed by system)
- Token file permissions should be 0600 (owner read/write only)

## Acknowledgements

Thanks to all contributors who responsibly report security issues!