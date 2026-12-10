# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 12 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 13.4 ms against 11.1 ms for the original (1.21x).
- SLOWER: 1,000 key events: port median 106.8 ms against 102.8 ms for the original (1.04x).
- LARGER: the minimal consumer bundle of the port is 73.4 kB gzip against 68.1 kB for the original (1.08x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 1 | 216708 (216.7 kB) | 68116 (68.1 kB) |
| port | 1 | 213024 (213.0 kB) | 73426 (73.4 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (a provider and a component that registers 100 hotkeys) | 11.1 | 10.6 to 16.0, middle half 10.8 to 11.4 | 13.4 | 13.1 to 14.3, middle half 13.2 to 13.5 | 1.21x | 0 | 0 |
| 1,000 key events (1,000 keydown and keyup pairs on the document, spread over 100 registered hotkeys, every callback counted) | 102.8 | 98.4 to 112.2, middle half 98.6 to 107.4 | 106.8 | 99.1 to 120.6, middle half 101.8 to 111.7 | 1.04x | 12 in 12 of 12 runs, longest 101.0 ms | 12 in 12 of 12 runs, longest 107.0 ms |
