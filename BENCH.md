# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 12 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 15.1 ms against 13.5 ms for the original (1.12x).
- LARGER: the minimal consumer bundle of the port is 73.4 kB gzip against 68.1 kB for the original (1.08x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 1 | 216708 (216.7 kB) | 68116 (68.1 kB) |
| port | 1 | 212987 (213.0 kB) | 73404 (73.4 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (a provider and a component that registers 100 hotkeys) | 13.5 | 10.6 to 21.7, middle half 11.2 to 17.0 | 15.1 | 12.3 to 22.5, middle half 13.2 to 18.4 | 1.12x | 0 | 0 |
| 1,000 key events (1,000 keydown and keyup pairs on the document, spread over 100 registered hotkeys, every callback counted) | 108.5 | 99.1 to 119.7, middle half 101.4 to 111.9 | 104.1 | 98.8 to 130.4, middle half 102.2 to 112.1 | 0.96x | 12 in 12 of 12 runs, longest 107.0 ms | 12 in 12 of 12 runs, longest 116.0 ms |
