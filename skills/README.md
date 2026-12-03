# The skill shipped with ueca-react-components

[`ueca-react-components`](./ueca-react-components/SKILL.md) is an agent skill for applications built on
this package: an index of every component and service with what each is for and when to take another,
the conventions they share, and how to wire the services, theme the app, test it, and compose, preset
or eject a component. It points into the package's own source and tests for the detail, so it stays
short and stays true to the installed version.

It builds on ueca-react's skills (`ueca-app-development`, `ueca-app-architecture`), which cover the
UECA component pattern itself. Install both.

## Installing into your application

```bash
npx ueca-react-skills              # ueca-react's skills
npx ueca-react-components skills   # this one
```

The skill ships inside the npm package at `node_modules/ueca-react-components/skills/`, Claude Code
looks for skills under `.claude/skills/`, and the command copies it across. It **replaces** its own
directory, `.claude/skills/ueca-react-components/`, and touches nothing else there. Run it again after
upgrading the package.

The package has **no postinstall hook**: installing it writes nothing into your project. To keep the
copy in step with upgrades, put the commands in a postinstall of your own, where `--auto` means "never
fail the install":

```json
"scripts": {
    "postinstall": "ueca-react-skills --auto && ueca-react-components skills --auto"
}
```

The copy is generated. Ignore it in git (`.claude/skills/ueca-react-components/`), or commit it and
re-run the command after each upgrade; do not edit it in place. Your own project skills layer on top
and win where they disagree.

`--dest <path>` writes it somewhere else, for an agent that reads its instructions from another
directory: `npx ueca-react-components skills --dest .cursor/rules`. The skill is plain Markdown; only
the `SKILL.md` frontmatter (a `name` and a trigger-worded `description`) is shaped for Claude Code.

## Pointing your agent instructions at it

Add a line to whatever your agent reads first (`CLAUDE.md`, `AGENTS.md`, a rule file):

```markdown
UI components and app services come from ueca-react-components. Before writing a control, a dialog, a
list, a layout or a service, use the `ueca-react-components` skill
(`.claude/skills/ueca-react-components/SKILL.md`, its catalogue in `reference/catalog.md`): the package
most likely has it.
```
