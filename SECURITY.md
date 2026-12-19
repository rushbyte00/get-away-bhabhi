# Security Policy

## Supported versions

Only the latest release of Get Away · Bhabhi receives fixes.

## Reporting a vulnerability

Please do not open a public issue for security problems. Report them privately through
[GitHub Security Advisories](https://github.com/notknowngamerz/get-away-bhabhi/security/advisories/new)
or by email to the maintainer listed on the GitHub profile.

Include the affected version, a description of the issue, and reproduction steps. You can expect an
acknowledgement within a few days and a fix or mitigation in the next release when the report is valid.

## Scope notes

The app ships as a desktop Electron build with the renderer bundled into a single file and no remote
content loaded. Local stats and preferences are stored as plain JSON in `%APPDATA%\get-away-bhabhi`.
The development dependency tree is not part of the shipped runtime; reports about dev-only build tools
should reference the upstream package.
