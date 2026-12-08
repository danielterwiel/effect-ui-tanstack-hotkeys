# Upstream

| | |
| --- | --- |
| Packages | `@tanstack/react-hotkeys` (the original); `@tanstack/hotkeys` 0.24.0 (the core this package binds, pinned exactly in `dependencies`: the version the React package depends on) |
| Repository | https://github.com/TanStack/hotkeys |
| Version | 0.22.0 |
| Tag | `@tanstack/react-hotkeys@0.22.0` |
| Commit | `24f618ff48e83d4dabd039860ee41408326800aa` |
| Licence | MIT |
| Fetched on | 2026-12-08 |

## What was taken

| From upstream | To here | How |
| --- | --- | --- |
| `packages/react-hotkeys/tests/` (14 test files and the `skills/` fixtures, solutions, graders and mistakes they import) | `upstream/react-hotkeys/tests/` | byte-identical, never edited |
| `LICENSE` | `upstream/LICENSE` and the top of `LICENSE` | byte-identical |

## How to check the copy

```sh
git clone --depth 1 --branch '@tanstack/react-hotkeys@0.22.0' https://github.com/TanStack/hotkeys.git .cache/upstream
git -C .cache/upstream rev-parse HEAD
diff -r .cache/upstream/packages/react-hotkeys/tests upstream/react-hotkeys/tests
diff .cache/upstream/LICENSE upstream/LICENSE
npm view @tanstack/react-hotkeys@0.22.0 dependencies
```
