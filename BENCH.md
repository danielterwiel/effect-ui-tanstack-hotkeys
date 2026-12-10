# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 12 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 13.0 ms against 10.9 ms for the original (1.18x).
- SLOWER: 1,000 key events: port median 108.0 ms against 107.6 ms for the original (1.00x).
- LARGER: the minimal consumer bundle of the port is 74.0 kB gzip against 68.1 kB for the original (1.09x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 1 | 216708 (216.7 kB) | 68116 (68.1 kB) |
| port | 1 | 214488 (214.5 kB) | 73969 (74.0 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (a provider and a component that registers 100 hotkeys) | 10.9 | 10.4 to 13.0, middle half 10.7 to 11.1 | 13.0 | 12.4 to 19.8, middle half 12.6 to 13.3 | 1.18x | 0 | 0 |
| 1,000 key events (1,000 keydown and keyup pairs on the document, spread over 100 registered hotkeys, every callback counted) | 107.6 | 98.9 to 114.3, middle half 104.1 to 111.2 | 108.0 | 99.2 to 127.7, middle half 101.1 to 109.6 | 1.00x | 12 in 12 of 12 runs, longest 103.0 ms | 12 in 12 of 12 runs, longest 114.0 ms |
