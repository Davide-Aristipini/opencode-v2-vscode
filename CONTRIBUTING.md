# Contributing

Start with a [bug report or feature request](https://github.com/Davide-Aristipini/opencode-v2-vscode/issues/new/choose) or pick an item on the [roadmap](ROADMAP.md). For security issues use [private reporting](SECURITY.md). Follow the [Code of Conduct](CODE_OF_CONDUCT.md) in all project spaces.

## Local setup

Use Git, Node.js 22.14 or newer in the 22.x line, npm and desktop VS Code 1.94+. Clone your fork and run:

```sh
npm ci
npm test
npm run build
npm run test:integration
```

Open the repository root in VS Code and press **F5** for an Extension Development Host. Open a sample project in that window. For continuous bundling, run `npm run watch` and reload the development window after edits. The production build runs strict TypeScript checks and bundles the extension with esbuild.

### Project map

| Area | Entry point |
| --- | --- |
| Commands, settings and keybindings | `package.json` |
| Workspace routing, quick picks and terminal lifecycle | `src/extension.ts` |
| Executable lookup, CLI flags and version checks | `src/assistants.ts` |
| Reference formatting and selection boundaries | `src/fileReference.ts` |
| Process fixtures and real VS Code tests | `test/integration/` |

### Tests

- `npm test` runs the Node test suite. Add cases for platform-specific quoting, invalid input and selection boundaries when changing these paths.
- `npm run test:integration` downloads stable VS Code into `.vscode-test/` and launches an isolated profile. Set `VSCODE_VERSION=1.94.0` to exercise the minimum version or `VSCODE_EXECUTABLE_PATH` to an existing VS Code executable. On headless Linux use `xvfb-run -a npm run test:integration`.
- The host tests create temporary CLI fixtures, a multi-root workspace and a test service registration. They exercise real terminals and record input locally. No provider login, API key or paid model call is required.
- For manual checks, use a disposable project. Confirm the assistant picker, focus/reuse, a second session, a selection ending at column zero, a path containing spaces and closing/reopening. Match the OpenCode CLI to any live desktop service first.

## Pull requests

1. Branch from `main`. Discuss changes to public settings, keybindings and dependencies before a large implementation.
2. Keep the diff focused. Include tests and update user-facing documentation and `CHANGELOG.md` as appropriate.
3. Run the tests and `npm run package`. Inspect the file list: development profiles, CLI fixtures and demo recordings must stay outside the VSIX.
4. Include reproduction steps, expected behavior, platforms tested and any gaps. Use sample data and remove secrets, account names and private paths from media.

CI checks stable VS Code on Windows, Linux and macOS, plus the minimum version on Linux. All jobs must pass before packaging. The Marketplace statistics workflow keeps `installs.json` on the separate `marketplace-stats` branch and only commits a changed install count.

## Releases for maintainers

Update the manifest, lockfile and changelog together. After CI passes on the release commit, tag it as `vMAJOR.MINOR.PATCH`. Download the CI artifact, verify `sha256sum -c SHA256SUMS`, and attach the VSIX and checksum file to the GitHub release. Upload that same VSIX using **Update** for `OpenCodeV2Community.opencode-v2-community-terminal` in the [Marketplace dashboard](https://marketplace.visualstudio.com/manage). Verify the public listing after validation. Keep publishing credentials out of the repository and issue threads.
