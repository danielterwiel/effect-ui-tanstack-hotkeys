# Bench: the React original against the port

Written by `bun run bench`. Chromium 156.0.8078.4, headless, 12 runs for each side of each case, every run on a fresh page, the two sides taking turns. A time is the case's script plus a forced layout, in milliseconds. A long task is a main-thread task over 50 ms, counted with a PerformanceObserver.

## Where the port is slower or larger

- SLOWER: first mount: port median 12.4 ms against 10.9 ms for the original (1.13x).
- LARGER: the minimal consumer bundle of the port is 73.4 kB gzip against 68.1 kB for the original (1.08x).

## Bundle size of a minimal consumer

Each side is one entry file that imports the package and mounts it once, bundled and minified with everything it needs.

| Side | Files | Bytes | Gzip bytes |
| --- | --- | --- | --- |
| original | 1 | 216708 (216.7 kB) | 68116 (68.1 kB) |
| port | 1 | 212943 (212.9 kB) | 73386 (73.4 kB) |

## Cases

| Case | Original median | Original spread | Port median | Port spread | Port against original | Long tasks, original | Long tasks, port |
| --- | --- | --- | --- | --- | --- | --- | --- |
| first mount (a provider and a component that registers 100 hotkeys) | 10.9 | 10.2 to 32.7, middle half 10.5 to 11.5 | 12.4 | 11.6 to 15.9, middle half 12.2 to 13.0 | 1.13x | 0 | 0 |
| 1,000 key events (1,000 keydown and keyup pairs on the document, spread over 100 registered hotkeys, every callback counted) | 99.1 | 96.1 to 115.4, middle half 97.9 to 102.6 | 98.4 | 96.5 to 108.9, middle half 97.4 to 102.3 | 0.99x | 12 in 12 of 12 runs, longest 103.0 ms | 12 in 12 of 12 runs, longest 96.0 ms |
