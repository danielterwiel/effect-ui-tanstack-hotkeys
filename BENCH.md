# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 12 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 11.8 ms against 10.1 ms for the original (1.17x).
- SLOWER: 1,000 key events: port median 93.8 ms against 92.5 ms for the original (1.01x).
- LARGER: the minimal consumer bundle of the port is 74.0 kB gzip against 68.1 kB for the original (1.09x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 1 | 216708 (216.7 kB) | 68116 (68.1 kB) |
| port | 1 | 214559 (214.6 kB) | 74004 (74.0 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (a provider and a component that registers 100 hotkeys) | 10.1 | 9.70 to 10.4, middle half 9.98 to 10.1 | 11.8 | 11.4 to 12.5, middle half 11.7 to 12.0 | 1.17x | 0 | 0 |
| 1,000 key events (1,000 keydown and keyup pairs on the document, spread over 100 registered hotkeys, every callback counted) | 92.5 | 92.1 to 93.4, middle half 92.2 to 93.1 | 93.8 | 93.3 to 97.4, middle half 93.6 to 94.1 | 1.01x | 12 in 12 of 12 runs, longest 83.0 ms | 12 in 12 of 12 runs, longest 85.0 ms |
