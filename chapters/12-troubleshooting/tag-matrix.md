# Troubleshooting matrix: Chapter 12

First move when anything is off: `/design status`. It reports which design system is your
default and whether you are authorized, and a startling share of "it is broken" is really
"I am not authorized and no error told me plainly." Run it once early, before you need it,
so you know what healthy looks like.

## The tagged failures

| Tag | What it means | The fix |
|---|---|---|
| `[SB_REFERENCE_MISSING]` | the compare step cannot find your Storybook's `iframe.html` | build the reference, set `cfg.storybookStatic` |
| `[SB_BUILD_FAIL]` | the converter's own Storybook build failed | build it yourself, then set `cfg.storybookStatic` |
| `[ZERO_MATCH]` | no story entries matched | check the Storybook config's `stories` glob, then `titleMap` |
| `[TITLE_UNMAPPED]` | titles do not match an export | add `cfg.titleMap {<title>: <export>}` |
| `[BUNDLE_EXPORT]` | components are not functions on the global | add `extraEntries` for subpath/icon exports; confirm the dist entry is the full build |
| `[SCHEDULER_MISSING]` | the dist imports `scheduler` | react-dom leaked into the DS dist; check the build's externals |
| blank preview | a component reads a provider not declared | set `cfg.provider` |

The blank preview errors nothing. If a component reads from context (a theme, a router, an
i18n provider) that is not in `cfg.provider`, the preview renders blank, not broken:

```json
{"provider": {"component": "ThemeProvider", "props": {"theme": {}}, "inner": {"component": "RouterProvider"}}}
```

## The one not in any table: the login that never appears

If the login command "does not come up," you are almost certainly typing `/login`. It is
`/design-login`. That is the most-reported failure in the whole corpus. Two causes travel
with it: `/design-login` requires an interactive terminal, and the feature is unavailable
on Bedrock, Vertex, and other third-party providers, so a cloud-routed Claude never shows
a working login.

## Strings that mean specific things

- "requires an interactive terminal": you are not in a real terminal.
- "not supported through Bedrock, Vertex, or other third-party providers": cloud-routed
  Claude cannot use the round-trip.
- "Could not save the design credential to secure storage": a local storage problem;
  retry or re-run `/design-login`.
- `DesignSyncPreconditionError` / "DesignSync tool call failed": the tool hit a state it
  was not ready for. Fall back to the manual bundle, do not keep retrying.
- Read `hypothesis:` lines as leads, not instructions. Run the verify step; if it does not
  confirm, drop the guess and diagnose from the error text, which is the only thing true.

## Discover the converter's assumptions

Every printed line is a decision the converter made for you and the `cfg.*` knob to change
it. When something is odd and no tag explains it, this is where the undocumented behaviour
is documented:

```bash
grep -r ASSUMPTION .ds-sync/*.mjs .ds-sync/lib/*.mjs
```
