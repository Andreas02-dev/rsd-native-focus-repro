# RSD native `html.input.focus()` receiver regression repro

This is a minimal Expo/native reproduction for a React Strict DOM regression where:

```ts
ref.current?.focus();
```

does not focus a native `html.input`, while:

```ts
ref.current?.focus.call(ref.current.getNativeRef());
```

does.

The Expo setup follows the official React Strict DOM Expo guide:

https://react.github.io/react-strict-dom/learn/setup/

- `babel.config.js` uses `babel-preset-expo` and `react-strict-dom/babel-preset` with the Expo-provided caller `platform` and `isDev` values.
- `postcss.config.js` uses `react-strict-dom/postcss-plugin` and `autoprefixer`.
- `metro.config.js` uses Expo's default Metro config.
- `src/strict.css` contains the `@react-strict-dom` directive.
- `index.js` imports `strict.css` and `@expo/metro-runtime` before registering the app.
- the app root sets `data-layoutconformance="strict"` on the root `html.div`.

This repository uses **pnpm** and includes a pnpm patch file that can be enabled explicitly for before/after verification.

## Why this repro exists

A regression appears to have been introduced by the ref wrapping implementation that uses:

```js
const strictRef = Object.create(node);
```

for native DOM wrappers.

Investigation showed that `focus()` is available on the strict ref and is the exact same function instance as the underlying native ref:

```ts
strictRef.focus === strictRef.getNativeRef().focus;
// true
```

However:

```ts
strictRef.focus();
```

does not focus the input, while:

```ts
strictRef.focus.call(strictRef.getNativeRef());
```

does.

This suggests the problem is not that `focus()` is missing from the strict ref. Instead, the issue appears to be receiver identity (`this`) during invocation.

`TextInput.focus()` is present on the strict ref via prototype inheritance, but it is not an own property of the wrapper. Calling:

```ts
strictRef.focus();
```

invokes the inherited function with:

```ts
this === strictRef;
```

rather than:

```ts
this === nativeRef;
```

React Native's `TextInput.focus()` appears to be receiver-sensitive and only behaves correctly when invoked with the native host instance as `this`.

Prior to #392, imperative methods were explicitly proxied, preserving the native host instance as the receiver. After switching to:

```js
Object.create(node);
```

method access was preserved but receiver identity changed, causing `focus()` to stop working.

## Run the failing native repro

```sh
pnpm install
pnpm repro:android
```

or:

```sh
pnpm install
pnpm repro:ios
```

The app renders an input and two buttons:

1. `strictRef.focus() (broken)`:

   ```ts
   strictRef.focus();
   ```

   Does not focus the input.

2. `strictRef.focus.call(nativeRef) (works)`:
   ```ts
   strictRef.focus.call(nativeRef);
   ```
   Focuses the input successfully.

Both buttons log:

```txt
same function: true
```

demonstrating that both code paths use the exact same function object.

The only difference is the receiver (`this`).

## Apply the proposed pnpm patch

This repository includes a pnpm patch in:

```txt
patches/react-strict-dom@0.0.55.patch
```

The patch is **not** enabled by default. That is intentional: it lets maintainers reproduce the failure first, then enable the proposed fix and re-run the same app.

After reproducing the issue, enable and install the patch:

```sh
pnpm patch:apply
```

This updates `pnpm-workspace.yaml` to include:

```yaml
patchedDependencies:
  react-strict-dom@0.0.55: patches/react-strict-dom@0.0.55.patch
```

Then restart Expo/Metro with a clean cache:

```sh
pnpm repro:android
```

or:

```sh
pnpm repro:ios
```

Expected result after applying the patch:

- `strictRef.focus()` focuses the input;
- both buttons behave identically;
- no workaround via `getNativeRef()` is required.

To reset back to the unpatched dependency state:

```sh
pnpm patch:reset
```

Then run the native repro again.

## What the patch changes

The patch modifies native ref augmentation inside:

```txt
packages/react-strict-dom/src/native/modules/useStrictDOMElement.js
```

It explicitly forwards `focus()` to the underlying native host instance:

```diff
+ if (typeof node.focus === 'function') {
+   Object.defineProperty(strictRef, 'focus', {
+     value: (...args) => node.focus(...args),
+     configurable: true,
+   });
+ }
```

Instead of relying on inherited method dispatch through:

```js
Object.create(node);
```

the wrapper now invokes `focus()` with the native host instance as the receiver.
