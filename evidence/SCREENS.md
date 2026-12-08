# Screenshots: the React original against the port

Written by `bun run screens`. Each state is opened in a fresh agent-browser 0.45.0 session for each side, the steps are replayed, and the two screenshots are compared pixel by pixel.

Result: **PASS**

| Measure | Value |
| --- | --- |
| Screenshot pairs | 4 |
| Worst difference | 0.00% (initial) |
| Pairs over their allowance | 0 |

## Pairs

| State | Size | Pixels that differ | Difference | Allowed | Result |
| --- | --- | --- | --- | --- | --- |
| initial | 1280x720 | 0 | 0.00% | 0% | identical |
| after saves and a sequence | 1280x720 | 0 | 0.00% | 0% | identical |
| dialog open, other scopes suspended | 1280x720 | 0 | 0.00% | 0% | identical |
| rebound and recording | 1280x720 | 0 | 0.00% | 0% | identical |

## Images

| State | Original | Port | Difference |
| --- | --- | --- | --- |
| initial | ![original](initial.original.png) | ![port](initial.port.png) | ![difference](initial.diff.png) |
| after saves and a sequence | ![original](after-saves-and-a-sequence.original.png) | ![port](after-saves-and-a-sequence.port.png) | ![difference](after-saves-and-a-sequence.diff.png) |
| dialog open, other scopes suspended | ![original](dialog-open-other-scopes-suspended.original.png) | ![port](dialog-open-other-scopes-suspended.port.png) | ![difference](dialog-open-other-scopes-suspended.diff.png) |
| rebound and recording | ![original](rebound-and-recording.original.png) | ![port](rebound-and-recording.port.png) | ![difference](rebound-and-recording.diff.png) |
