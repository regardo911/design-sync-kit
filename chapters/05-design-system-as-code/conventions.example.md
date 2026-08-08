<!--
  .design-sync/conventions.md (Chapter 5, also Appendix A2).

  This is the file Claude Design actually reads, wired through readmeHeader in
  config.json. There is NO DESIGN.md that the tool ingests; that is a community
  convention with no tool file behind it.

  The reader of this file is a design agent that will NOT run your build, will NOT
  read your source, and cannot check anything. It gets the README and the bound
  artifacts, nothing else, hundreds of times, for people who never see this file.

  So every sentence must pass one test: could the design agent act on this without
  guessing? "Follow the design system's conventions" fails that test; delete it and
  write the convention. Budget: 2,000 to 4,000 characters. Replace every placeholder
  with your real names, then run validate-conventions.sh before you commit.
-->

## Setup
Wrap the app in `<YourProvider>`. Without it, <what breaks>, and the
<tokens/theme> are declared on its root node.

    import { YourProvider } from '@you/react'
    <YourProvider theme="light">{app}</YourProvider>

## Styling idiom
This system is <token-based | prop-based | utility-class>. <The one
rule: e.g. "style with the CSS variables below; never write literal
values.">

| Purpose      | Token / variable        |
|--------------|-------------------------|
| body text    | `var(--text-body)`      |
| page surface | `var(--surface-1)`      |
| medium gap   | `var(--gap-medium)`     |

## Where the truth lives
The full set is declared in `dist/styles.css`. Read it before
styling anything not listed above.

## An idiomatic composition
    <Card>
      <Card.Title>Example</Card.Title>
      <Card.Body>Adapt a preview you know renders.</Card.Body>
    </Card>
