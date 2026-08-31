# CLAUDE.md — Template

Copy to a new project as `CLAUDE.md`, then fill in `<>` placeholders and delete
what does not apply.

Two principles govern this file:

1. **Only write rules that changed a decision.** A rule nobody would violate is
   noise, and noise makes the real rules easier to skip.
2. **Write the reason, not just the rule.** "Use logical CSS properties" gets
   forgotten. "Physical properties don't flip under `dir=rtl` — this broke the
   sidebar" gets remembered.

---

## 1. What this is

`<One paragraph: what the product does, who uses it, which market.>`

`<Regulatory or domain context that constrains the code, if any.>`

**Current state:** `<Be blunt. "Frontend only, no persistence" / "MVP" /
"production". Prevents Claude from claiming things work that don't.>`

---

## 2. Commands

```bash
<install>
<dev>
<lint / typecheck>     # mark the one that must pass before claiming success
<test>
<build>
```

`<Test credentials, seed accounts, env vars — and when they must be removed.>`

---

## 3. Architecture

| Layer | Directory | Rule |
|---|---|---|
| `<Domain>` | `<src/domain/>` | `<Pure. No framework, no I/O.>` |
| `<Data>` | `<src/data/>` | `<Repository contracts + swappable impl.>` |
| `<Services>` | `<src/services/>` | `<Use cases. No framework.>` |
| `<State>` | `<src/context/>` | `<Framework binding only. Thin.>` |
| `<View>` | `<src/components/>` | `<Presentation only.>` |

### The dependency rule

```
<view → state → services → domain>
                        ↘ <data> ↗
```

State the inward-only direction explicitly, and name the smell:

> `<If you are importing a repository into a component, a service is missing.>`

### Swap points

`<Name the single file that must change to swap a major dependency — data
source, auth provider, payment gateway. If there is no single file, that is a
design problem worth fixing before documenting it.>`

---

## 4. Hard rules

Only rules that were actually violated, with the consequence.

Template:

> ### Never `<action>`
> `<What breaks, concretely. Cite the incident, ruling, or bug.>`
> `<Correct pattern, as code if short.>`

Candidates worth checking in most projects:

- **Third-party requests.** Any CDN, font, avatar or analytics call leaks user
  IPs. In the EU this needs a legal basis. Self-host by default.
- **Inventing data on failure.** A fallback that looks like real data is worse
  than an error. Especially in records with legal weight.
- **Business rules in the view layer.** Untestable and duplicated.
- **Hardcoded locale / currency / timezone.** Breaks silently for other users.
- **Hardcoded user-facing text.** Add all languages at once or the app is
  permanently half-translated.
- **Client-side authorisation treated as security.** It hides buttons; it does
  not protect data. Repeat every check server-side.
- **Unescaped CSV/spreadsheet export.** A cell starting with `= + - @` executes
  as a formula in Excel.

Frontend-specific, if applicable:

- **Physical CSS direction properties** (`left-*`, `ml-*`, `translate-x`) do not
  flip under RTL. Use logical properties.
- **Flex container with a truncating child needs `min-w-0`.** Default
  `min-width: auto` refuses to shrink and pushes siblings out of the container.
- **Dark mode via variable inversion fails.** The mapping is property-dependent:
  `text-slate-900` must become light, `bg-slate-900` must stay dark. Use
  explicit per-class overrides.
- **No browser storage for personal data.** Session in `sessionStorage`,
  preferences in `localStorage`, records never.

---

## 5. Domain / regulatory constraints

Only if the domain dictates behaviour. Two columns: rule, and what it forces in
code.

| Rule | Effect in code |
|---|---|
| `<Regulation / policy>` | `<Concrete file and behaviour>` |

Delete this section entirely if the domain imposes nothing. An empty compliance
table invites cargo-culting.

---

## 6. Conventions

- **Comment language:** `<language>`. Explain *why*, not what.
- **Type strictness:** `<strict / gradual>`.
- **Styling:** `<framework, where the theme lives, what NOT to add>`.
- **Routing:** `<single registry file, if any>`.
- **Libraries:** `<icons, charts, dates — and their approved alternatives>`.
- **Naming:** `<only if non-obvious>`.

---

## 7. Workflow

### Before starting
1. Read the whole layer, not only the named file.
2. Run the typecheck to establish a clean baseline — otherwise you cannot tell
   which errors you introduced.

### While working
3. Put each change in the layer that owns it.
4. `<Project-specific: add all translations, update the contract, etc.>`
5. Verify across `<breakpoints / themes / languages / roles>`.

### Before finishing
6. Typecheck must pass.
7. `<Any project-specific consistency check — include the command inline.>`
8. **State what was not done.** Do not imply completeness.

### When reporting
- Separate "verified by running it" from "looks correct".
- If the build could not be run, say so.
- Report **root causes**, not symptoms.

---

## 8. Known open work

An honest status table. This is the highest-value section and the one most
often stale — update it in the same commit as the work.

| Item | State |
|---|---|
| `<Task>` | `<Concrete: counts, file names, what is blocked>` |

### Migration / priority order

1. `<Ordered list, so Claude does not start at step 4>`

---

## 9. Anti-patterns from this repo

Real bugs that happened here, one line each. This section is what makes
`CLAUDE.md` worth more than a style guide — it encodes scar tissue.

- `<Symptom → root cause → fix.>`

Generic ones worth watching for:

- Multiple naming schemes for the same concept across files — navigation or
  lookups fail silently.
- Reading a state key that was never provided — silently `undefined`.
- Calling a function that does not exist on a context object — white screen
  when there is no error boundary.
- Context value rebuilt every render next to a timer — full re-render on every
  tick.
- Fields read from the wrong entity — empty output, no error until strict mode.

---

## Filling this in for a new project

1. Skip sections 4, 5, 8, 9 on day one — you have no incidents yet. Write 1, 2,
   3, 6, 7.
2. Add to section 9 **every time a bug takes more than 20 minutes to find**.
   That is the signal it was non-obvious.
3. Promote a section-9 entry into section 4 when it happens twice.
4. Update section 8 in the same commit as the work, or it becomes fiction.
5. Keep it under ~250 lines. Beyond that it stops being read.
