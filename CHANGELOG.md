# Changelog

All notable changes to `@sigx/daisyui` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html). While SignalX is on a `0.x` line, breaking changes may land in minor releases — they will always be called out here.

## [Unreleased]

## [0.15.0] - 2026-12-23

### Added

- Width and height props take two more steps: `52` (13rem) and `60` (15rem).
- `Input` takes the types `tel`, `date`, `time`, `datetime-local`, `month` and `week`. The type of the prop is exported as `InputType`.
- `Text` takes `as="strong"`, `as="em"` and `as="small"`, for emphasis that screen readers know too.
- Size `xl` for `Input`, `Select`, `Textarea`, `Radio`, `Toggle`, `Range` and `Menu`.
- Colour `neutral` for `Input`, `Select`, `Textarea`, `Radio`, `Toggle`, `Range` and `Chat.Bubble`.
- `Textarea` takes `readOnly` and `maxLength`.

### Changed

- **BREAKING (types):** `gap` takes `all`, `x` and `y` only. Its type also allowed `top`, `right`, `bottom` and `left`, which never did anything. Remove them where TypeScript now complains. The type is exported as `FlexGap`.
- The package adds about 2.7 kB (gzipped) to an app's stylesheet, because Tailwind now finds the classes named below.

### Deprecated

- `Artboard`, and the `Mask` shapes `square`, `parallelogram`, `parallelogram-2`, `parallelogram-3` and `parallelogram-4`: daisyUI 5 removed their classes, so they have no styling. Use `Mockup.Phone` or a box with a `width` and `height` instead of `Artboard`, and equal width and height or your own `clip-path` instead of the shapes. They go away in a later release.

### Fixed

- **Size and spacing props apply in every app.** Most values of `width`, `height`, `minWidth`, `minHeight`, `maxWidth`, `maxHeight`, `padding`, `margin` and `gap` put a class on the element that had no CSS, because Tailwind never found its name: `width="80"`, `margin="4"` and `padding={{ top: "2" }}`, for example, did nothing. **Look over your layouts after the update:** a value that had no effect until now takes effect, and that can move or resize things.
- `gap={{ x: "4", y: "2" }}` works. It gave classes that don't exist (`gapx-4`).
- `maxWidth="auto"` and `maxHeight="auto"` mean no limit. They gave a class Tailwind doesn't have.
- `minHeight` on `Hero` works for every CSS value (`minHeight="80vh"`).
- The colours of `Textarea`, `RadialProgress`, `Mockup.Code` lines, the `Avatar` ring and the `Chat.Image` placeholder, and the shapes of `Mask`, had the same fault: some worked only when the app used the same class elsewhere.
- **Props that gave daisyUI 4 classes work with daisyUI 5.**
  - `Card`: `variant="compact"` and `bordered` do something again. So do `variant="bordered"`, `variant="image-full"` and `shadow="xl"`, which never did.
  - `Table.Row`: `hover` and `active` highlight the row.
  - `Mockup.Phone` has its camera and its rounded display. Its content used to float in the middle of a black phone.
  - `Hero`: the `overlay` has the 60% it was meant to have; it was 50%.
- Classes without any CSS are gone from the markup: `input-bordered`, `select-bordered`, `textarea-bordered`, `label-text` and `tooltip-neutral`. Nothing looks different, unless your own CSS or tests select them. `variant="bordered"` is still accepted; a border is the default.

## [0.14.0] - 2026-12-23

### Changed

- The package is now built with TypeScript 7. Its declaration files write the recursive `children` slot type one level deep instead of eleven, so TypeScript no longer checks the element type inside a `children` array. The compiler change touched no runtime source.
- The `sigx` peer range is now `^1.1.0` (was `^1.0.0`). The package's declaration files name `SlotContent`, a type `sigx` exports since 1.1. The other core peers stay at `^1.0.0`.

### Fixed

- **`Range` writes a number to its `model`.** The model is typed `number`, but dragging wrote a string (`"70"`); only the `change` event gave a number. `onUpdate:modelValue` and the caller's `modelModifiers`, which `Range` ignored, now apply too. Code that converts the value itself with `Number(...)` keeps working. Code that calls a string method on it breaks.
- **`ThemeConfigurator` works with `model`.** `model={() => state.config}` crashed on the first render (`Cannot read properties of undefined (reading 'base100')`), and so did `model={[state, 'config']}`. Both now bind: every edit in the configurator is written to the model as a whole new config, and a change from outside shows. While the bound value is `undefined`, the component shows its own config, and the first edit fills the model. Passing the config signal itself (`model={config}`) keeps working as before, but it was never a typed form: use `() => state.config`.
- The `model` examples in the doc comments bind and typecheck. They passed the signal itself (`model={rating}`); the form is `model={() => rating.value}`. The `Collapse` example now uses its real name, `Accordion.Collapse`.

## [0.13.0] - 2026-09-18

### Changed

- **BREAKING (packaging):** Retargeted the SignalX core peer range to the **1.0** line: the `sigx`, `@sigx/reactivity`, `@sigx/runtime-core` and `@sigx/runtime-dom` peers move from `>=0.15.0 <0.16.0` to `^1.0.0` (`>=1.0.0 <2.0.0`), and the dev/build deps — including `@sigx/vite` — move to `^1.0.0` to match. Consumers must now be on SignalX core `1.x` — `sigx` and all `@sigx/*` core packages — across their dependency tree. Package managers that enforce peer ranges (e.g. pnpm with its default `strict-peer-dependencies`) refuse to install an out-of-range core; others surface it as a peer-dependency warning.

  The range is deliberately a single **major** rather than a single minor from here on: core 1.0 is the stability contract (breaking changes only at a major, minors additive), so a library peers on core at `^X.0.0` and the app that installs it owns the single copy of `@sigx/reactivity` / `@sigx/runtime-core` — a second copy is now named at runtime by core itself. The pin still lives in the `catalog:` block of `pnpm-workspace.yaml`, which `pnpm pack` rewrites to the concrete `^1.0.0` range in the published manifest.

  `@sigx/daisyui`'s own API is unchanged and it needs no code changes to run on core 1.0.0 — `build`, `typecheck` and `test` (539 tests) passed on the first run against it, and no source file changed. See the [SignalX changelog](https://github.com/signalxjs/core/blob/main/CHANGELOG.md) and its `docs/migrations/1.0-serverfn.md` for the core-side changes an app upgrading from 0.15 may hit.

## [0.12.1] - 2026-08-04

### Changed

- Verified against SignalX core **0.15.1** (patch): the repo's lockfile now resolves the core 0.15.1 patch and the full suite (build, typecheck, 539 tests) passes against it. The published package is otherwise identical to 0.12.0 — the peer/dev ranges stay on the `0.15.x` line (`^0.15.0`), which already admits 0.15.1, and no source file changed.

## [0.12.0] - 2026-08-04

### Changed

- **BREAKING (packaging):** Retargeted the SignalX core peer range to the `0.15.x` line: the `sigx`, `@sigx/reactivity`, `@sigx/runtime-core` and `@sigx/runtime-dom` peers move from `>=0.14.0 <0.15.0` to `>=0.15.0 <0.16.0` (dev/build deps — including `@sigx/vite` — bumped to `^0.15.0` to match). Consumers must now be on the SignalX core `0.15.x` line — `sigx` and all `@sigx/*` core packages — across their dependency tree. Package managers that enforce peer ranges (e.g. pnpm with its default `strict-peer-dependencies`) refuse to install an out-of-range core; others surface it as a peer-dependency warning. The single-minor pin lives in the `catalog:` block of `pnpm-workspace.yaml`, which `pnpm pack` rewrites to the concrete `^0.15.0` range in the published manifest. See the [SignalX changelog](https://github.com/signalxjs/core/blob/main/CHANGELOG.md) for the full history.
- `ThemeConfigurator` now renders its custom slot layout for **any** non-empty default-slot content. Core 0.15 widened declared slot returns to `JSXElement | JSXElement[] | null`, and the previous check (`slotContent.length > 0`) only recognized arrays — a slot fill arriving as a single node, string or number (including `0`) now also selects the custom layout instead of falling through to the built-in configurator UI. Fills JSX renders as nothing — empty arrays, empty strings, booleans and `null`/`undefined` — still fall through as before.

## [0.11.0] - 2026-07-29

### Changed

- **BREAKING (packaging):** Retargeted the SignalX core peer range to the `0.14.x` line: the `sigx`, `@sigx/reactivity`, `@sigx/runtime-core` and `@sigx/runtime-dom` peers move from `>=0.13.0 <0.14.0` to `>=0.14.0 <0.15.0` (dev/build deps — including `@sigx/vite` — bumped to `^0.14.0` to match). Consumers must now be on the SignalX core `0.14.x` line — `sigx` and all `@sigx/*` core packages — across their dependency tree. Package managers that enforce peer ranges (e.g. pnpm with its default `strict-peer-dependencies`) refuse to install an out-of-range core; others surface it as a peer-dependency warning.

  `@sigx/daisyui`'s own API is unchanged and it needs no code changes to run on core 0.14 — `build`, `typecheck` and `test` (534 tests) passed on the first run. Two core 0.14 changes are worth reading before upgrading an app, though, because both touch component authoring. A reactive object's **key set** is now a dependency, so enumerating reactive state inside an effect or computed re-runs the reader when a key appears or disappears. And **host attributes on a component are now an opt-in**: `JSX.IntrinsicAttributes` carries only `key`, so a component that forwards its leftover props onto an element must declare `& Define.Attrs` to accept `id`/`class`/`style` and friends. The single-minor pin lives in the `catalog:` block of `pnpm-workspace.yaml`, which `pnpm pack` rewrites to the concrete `^0.14.0` range in the published manifest. See the [SignalX changelog](https://github.com/signalxjs/core/blob/main/CHANGELOG.md) for the full history.

## [0.10.0] - 2026-07-23

### Changed

- **BREAKING (packaging):** Retargeted the SignalX core peer range to the `0.13.x` line: the `sigx`, `@sigx/reactivity`, `@sigx/runtime-core` and `@sigx/runtime-dom` peers move from `>=0.12.0 <0.13.0` to `>=0.13.0 <0.14.0` (dev/build deps — including `@sigx/vite` — bumped to `^0.13.0` to match). Consumers must now be on the SignalX core `0.13.x` line — `sigx` and all `@sigx/*` core packages — across their dependency tree. Package managers that enforce peer ranges (e.g. pnpm with its default `strict-peer-dependencies`) refuse to install an out-of-range core; others surface it as a peer-dependency warning.

  `@sigx/daisyui`'s own API is unchanged and it needs no code changes to run on core 0.13: the 0.12→0.13 core changes are additive for a DOM component library. The single-minor pin lives in the `catalog:` block of `pnpm-workspace.yaml`, which `pnpm pack` rewrites to the concrete `^0.13.0` range in the published manifest. See the [SignalX changelog](https://github.com/signalxjs/core/blob/main/CHANGELOG.md) for the full history.

## [0.9.0] - 2026-07-18

### Changed

- **BREAKING (packaging):** Retargeted the SignalX core peer range to the `0.12.x` line: the `sigx`, `@sigx/reactivity`, `@sigx/runtime-core` and `@sigx/runtime-dom` peers move from `>=0.10.0 <0.11.0` to `>=0.12.0 <0.13.0` (dev/build deps — including `@sigx/vite` — bumped to `^0.12.0` to match), skipping the 0.11.x line. Consumers must now be on the SignalX core `0.12.x` line — `sigx` and all `@sigx/*` core packages — across their dependency tree. Package managers that enforce peer ranges (e.g. pnpm with its default `strict-peer-dependencies`) refuse to install an out-of-range core; others surface it as a peer-dependency warning.

  `@sigx/daisyui`'s own API is unchanged and it needs no code changes to run on core 0.12: the 0.10→0.12 core changes are additive for a DOM component library (0.11's namespace-agnostic renderer only affects custom renderers; this library uses the DOM renderer). See the [SignalX changelog](https://github.com/signalxjs/core/blob/main/CHANGELOG.md) for the full history.

- **Internal:** the sigx core versions this repo builds against now live in a single pnpm `catalog:` block in `pnpm-workspace.yaml`; the package's peer and dev dependency sections reference them as `"catalog:"`, which `pnpm pack` rewrites to the concrete `^0.12.0` range in the published manifest. A future core bump is a one-line edit to the catalog. No effect on the published package shape.

## [0.8.0] — 2026-07-16

### Changed

- **BREAKING (packaging):** Retargeted the SignalX core peer range to the `0.10.x` line: the `sigx`, `@sigx/reactivity`, `@sigx/runtime-core` and `@sigx/runtime-dom` peers move from `>=0.7.0 <0.8.0` to `>=0.10.0 <0.11.0` (dev/build deps bumped to `^0.10.0` to match), skipping the 0.8.x and 0.9.x lines. Consumers must now be on the SignalX core `0.10.x` line — `sigx` and all `@sigx/*` core packages — across their dependency tree. Package managers that enforce peer ranges (e.g. pnpm with its default `strict-peer-dependencies`) refuse to install an out-of-range core; others surface it as a peer-dependency warning.

  `@sigx/daisyui`'s own API is unchanged, but core 0.9.0 removed the old async and error primitives outright with no compat shims — `useAsync`, `throwOnError`, `<Suspense>`, `<ErrorBoundary>`, the throw-a-promise protocol and `app.config.errorHandler`. This library never used any of them, so upgrading it needs no code changes; an app that uses them directly must migrate to `useData` / `errorScope` / `<Defer>` / `app.onError` as part of moving its core to 0.10.x. See the [SignalX changelog](https://github.com/signalxjs/core/blob/main/CHANGELOG.md) for the full migration.

## [0.7.0] — 2026-06-15

### Changed

- **BREAKING (packaging):** Retargeted the SignalX core peer range to the `0.7.x` line: the `sigx`, `@sigx/reactivity`, `@sigx/runtime-core` and `@sigx/runtime-dom` peers move from `>=0.6.0 <0.7.0` to `>=0.7.0 <0.8.0` (dev/build deps bumped to `^0.7.0` to match). Consumers must now be on the SignalX core `0.7.x` line — `sigx` and all `@sigx/*` core packages — across their dependency tree. Package managers that enforce peer ranges (e.g. pnpm with its default `strict-peer-dependencies`) refuse to install an out-of-range core; others surface it as a peer-dependency warning.

## [0.6.0] — 2026-06-12

### Changed

- **BREAKING (packaging):** `@sigx/reactivity`, `@sigx/runtime-core` and `@sigx/runtime-dom` moved from `dependencies` to `peerDependencies` (`>=0.6.0 <0.7.0`), and the `sigx` peer range tightened from `>=0.4.3` to `>=0.6.0 <0.7.0`. Hard-pinned 0.x core dependencies could not overlap with the ranges pinned by other `@sigx` packages (e.g. `sigx@0.6.0` pins `^0.6.0`), so consumers ended up with **multiple copies of the reactivity engine** — signals owned by one copy were invisible to effects owned by another, producing silently dead UI. As peers, the core packages now always resolve to the app's single copy, and an out-of-range `sigx` fails installation loudly instead of silently misbehaving. Requires `sigx` 0.6.x.

### Fixed

- `Modal`: register `onMounted`/`onUnmounted` through the component's setup context instead of the module-level hook imports. The module-level hooks resolve the current instance through shared module state, which breaks when a setup function is re-run outside a mount (e.g. `@sigx/vite`'s HMR update path) — logging `onUnmounted called outside of component setup` and leaking Modal's document `keydown` listener. The context-bound hooks always target the right instance.

## [0.4.3] — 2026-06-05

### Added

- Theme radius tokens `box` / `field` / `selector` for the `rounded` prop (resolve to `--radius-box` / `--radius-field` / `--radius-selector`).
- Typed container styling props (`background` / `rounded` / `width` / `padding`) on `Card`, `Stack`, `Join`, `Stats`, `Navbar`, `Footer`, `Flex`, `Hero`, `Drawer`, `Dropdown`, the `Tabs` content panel, and `Menu`.
- `Menu.Item` gains `href` (renders a real `<a href>` with `menu-active` applied automatically) and `asChild` (render your own `<a>` / `<button>` / router `<Link>` without nesting interactive elements).
- Overhauled `ThemeConfigurator`: fills its container, daisyUI-style radius controls (preset rows + slider), and a live demo built from the library's own components so radius/colors visibly apply.

### Fixed

- `Checkbox`: guard the `indeterminate` ref against `null`. sigx calls a `ref` callback with `null` on unmount, so `null.indeterminate = …` threw and aborted reconciliation, leaving stale DOM when navigating away from any page containing a checkbox.
- `Modal`: `backdrop={false}` now opens the dialog non-modally (`show()`) so the rest of the page stays interactive; Esc-to-close is preserved via a key handler.
- `Tabs`: the content panel honours `background` / `rounded` / `padding` / `width`.
- `Menu`: model-driven active state, badge alignment, and sidebar layout.

## [0.4.2] — 2026-05-12

### Changed

- Maintenance release. No functional changes; republished to align with the rest of the SignalX ecosystem after the `@sigx/router 0.4.5` + `@sigx/ssg 0.4.5` cycle.

## [0.4.1] — 2026-05-12

### Changed

- Bump `@sigx/reactivity`, `@sigx/runtime-core`, `@sigx/runtime-dom` to `^0.4.3` and the `sigx` peer to `>=0.4.3` to pick up the upstream fix shipped in `sigx@0.4.3`.

## [0.4.0] — 2026-05-12

Initial release of `@sigx/daisyui` from the dedicated [`signalxjs/daisyui`](https://github.com/signalxjs/daisyui) repository.

### Changed

- Moved out of the previous incubation monorepo into its own repo under the [`signalxjs`](https://github.com/signalxjs) GitHub organization.
- `@sigx/reactivity`, `@sigx/runtime-core`, `@sigx/runtime-dom` and `sigx` are now consumed from npm (`^0.4.0`) instead of via workspace links.
- Version aligned with the rest of the SignalX ecosystem (`0.4.x`).

[Unreleased]: https://github.com/signalxjs/daisyui/compare/v0.14.0...HEAD
[0.14.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.14.0
[0.13.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.13.0
[0.12.1]: https://github.com/signalxjs/daisyui/releases/tag/v0.12.1
[0.12.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.12.0
[0.11.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.11.0
[0.10.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.10.0
[0.9.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.9.0
[0.8.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.8.0
[0.7.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.7.0
[0.6.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.6.0
[0.4.3]: https://github.com/signalxjs/daisyui/releases/tag/v0.4.3
[0.4.2]: https://github.com/signalxjs/daisyui/releases/tag/v0.4.2
[0.4.1]: https://github.com/signalxjs/daisyui/releases/tag/v0.4.1
[0.4.0]: https://github.com/signalxjs/daisyui/releases/tag/v0.4.0
