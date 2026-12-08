# Oracle: the React original against the port

Written by `bun run oracle`. Both sides run in Chromium 156.0.8078.4, each in its own page, and are compared after mount and after every step.

Result: **FAIL**

| Measure | Count |
| --- | --- |
| Scenarios hand-written | 9 |
| Scenarios generated (sequences run, shrinking included) | 3 |
| Steps compared | 0 |
| Mismatches | 10 |

## What is compared

Tags, every attribute (`role`, `aria-*`, `data-*` and the rest), text, the value and checked state of form controls, which element has focus, every callback with its arguments in order, the return value of every command, and uncaught errors.

- `class`: not compared
- `style`: not compared
- Generated ids are numbered by first appearance when they match: `:r[0-9a-z]+:`, `«r[0-9a-z]+»`, `_r_[0-9a-z]+_`

### Not compared

| What | Reason | Set by |
| --- | --- | --- |
| elements matching `head, script, style, link, template, noscript` | not rendered content | the kit |

## Hand-written scenarios

| Scenario | Subject | Clock | Steps | Steps compared | Result |
| --- | --- | --- | --- | --- | --- |
| app hotkeys fire their callbacks | `board` | real | 4 | 0 | MISMATCH at step 0 (dom) |
| a sequence needs both steps | `board` | real | 6 | 0 | MISMATCH at step 0 (dom) |
| a disabled hotkey stays quiet | `board` | real | 5 | 0 | MISMATCH at step 0 (dom) |
| useHotkeys registers several | `board` | real | 3 | 0 | MISMATCH at step 0 (dom) |
| an exclusive scope suspends the others | `board` | real | 7 | 0 | MISMATCH at step 0 (dom) |
| a custom hotkey moves the registration | `board` | real | 6 | 0 | MISMATCH at step 0 (dom) |
| the recorder records a chord | `board` | real | 5 | 0 | MISMATCH at step 0 (dom) |
| the recorder can be cancelled | `board` | real | 3 | 0 | MISMATCH at step 0 (dom) |
| a recorded hotkey rebinds an app hotkey | `board` | real | 4 | 0 | MISMATCH at step 0 (dom) |

## Generated scenarios

Sequences are drawn with fast-check from the steps the repository lists. A failing sequence is shrunk to the shortest one that still differs.

| Scenario | Subject | Clock | Seed | Sequences asked | Sequences run | Longest | Steps compared | Shrinks | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| random keys and clicks | `board` | real | 20261208 | 25 | 3 | 5 | 0 | 2 | MISMATCH at step 0 (dom) |

## Mismatches

### app hotkeys fire their callbacks

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### a sequence needs both steps

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### a disabled hotkey stays quiet

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### useHotkeys registers several

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### an exclusive scope suspends the others

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### a custom hotkey moves the registration

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### the recorder records a chord

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### the recorder can be cancelled

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### a recorded hotkey rebinds an app hotkey

Step 0: `mount`. Differs in: dom.

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```

### random keys and clicks (seed 20261208, path 0:0:0)

Step 0: `mount`. Differs in: dom.

Shrunk sequence: `key Meta+s`

```diff
focus: original (nothing), port (nothing)

--- original DOM
+++ port DOM
@@ -35,7 +35,7 @@
           "reset"
         <ul data-testid="list">
           <li>
-            "Save:⌘ S:active"
+            "Save:⌘ S:inactive"
           <li>
-            "Open:⌘ O:active"
+            "Open:⌘ O:inactive"
     "\n  \n\n"
```
