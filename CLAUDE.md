# CLAUDE.md — Zenomix HR & Workforce Platform

Guidance for Claude Code when working in this repository.

---

## 1. What this is

Multi-tenant HR platform for **Zenomix Services UG** (fleet & mobility services,
Emden, Germany). Modules: employees, time tracking, leave, payroll, shift
planning, tasks, team chat, documents, reports.

Trilingual: **German (default) / English / Arabic** with full RTL support.
The primary market is Germany, so German labour and data protection law is a
functional requirement, not a nice-to-have.

**Current state: frontend only.** All data lives in memory (`src/mockData.ts`).
There is no backend, no database, no persistence. Reloading the page discards
every change. Do not describe the app as "saving" anything.

---

## 2. Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # tsc --noEmit — RUN THIS BEFORE CLAIMING ANYTHING WORKS
npm test         # domain tests, Node built-in runner (no framework)
npm run check    # lint + test
npm run build    # typecheck + production build
npm run preview
```

Demo login: `admin@zenomix.de` / `Zenomix#Demo2026` (also `manager@`,
`buchhaltung@`, `mitarbeiter@`). Defined in `src/context/AuthContext.tsx` —
must be deleted before any production use.

---

## 3. Architecture

Layered, MVC-equivalent. React is not MVC, so the mapping is:

| Layer | Directory | Rule |
|---|---|---|
| **Model — domain** | `src/domain/` | Pure functions. No React, no I/O, no side effects. |
| **Model — data** | `src/data/` | Repository pattern. Contracts + swappable implementation. |
| **Controller — services** | `src/services/` | Use cases. Combine domain + data + audit. No React. |
| **Controller — state** | `src/context/` | React bindings only. Thin. |
| **View** | `src/components/` | Presentation. No business logic, no direct data access. |

Supporting: `src/security/` (policy, audit, sanitize, privacy, consent),
`src/router/` (dependency-free hash router), `src/routes.ts` (route registry +
RBAC), `src/locales/` (i18n), `src/utils/`.

### The dependency rule

Dependencies point **inward only**:

```
components → context → services → domain
                    ↘ data ↗
```

- `domain/` imports nothing from the app except `types.ts`.
- `data/` never imports from `services/` or `components/`.
- `components/` never import from `data/` directly — always through context.

If you find yourself importing a repository into a component, stop. That is the
signal a service is missing.

### Swapping the data source

`src/data/contracts.ts` defines *what* data is needed. `src/data/memory/`
implements it against demo data. `src/data/index.ts` is the **single switch
point**.

To connect a real backend: add `src/data/http/` implementing the same
contracts, then flip the mode in `src/data/index.ts`. Domain, services and every
component stay untouched. That is the entire point of the abstraction — do not
bypass it.

All repository methods are `async` even though the memory implementation is
synchronous. This is deliberate: a synchronous contract would force rewriting
every caller when HTTP arrives.

---

## 4. Hard rules

Violating these has caused real bugs in this repo already.

### Never load anything from a third-party CDN

Fonts, avatars, scripts, styles — everything self-hosted. Loading
`fonts.googleapis.com` transmits employee IP addresses to the US without a legal
basis (LG München I, 3 O 17493/20). Both Google Fonts and Unsplash avatars were
already removed for this reason. The CSP in `index.html` enforces it
(`img-src 'self' data: blob:`). The app currently makes **zero third-party
requests** — keep it that way.

### Never invent data to fill a gap

If GPS lookup fails, record "not captured". The original code silently
substituted the company address **and set `verified: true`** — a false statement
in a legal working-time record. Honest absence beats plausible fiction.

### Never compute payroll as if it were authoritative

`src/domain/payroll.ts` is an approximation for the UI. Legally binding payroll
requires an ITSG-certified procedure under § 28b SGB IV. Keep the warning
comment at the top of that file.

### Never put business rules in components

Working-time limits, payroll rates, leave accrual belong in `src/domain/`. They
are legally relevant and must be independently testable.

### Never use a physical CSS direction property

`left-3`, `pl-9`, `ml-3`, `translate-x` do not flip under `dir="rtl"`. Use
logical properties (`inset-inline-start`, `ps-*`, `me-*`) or add an explicit
`[dir="rtl"]` override in `index.css`. The sidebar drawer broke on Arabic
exactly this way.

### Never add a flex container with a truncating child without `min-w-0`

Flex items default to `min-width: auto` and refuse to shrink below content
width, pushing siblings outside the card. This bug existed in **27 places**.
Pattern:

```tsx
<div className="flex items-center gap-3 min-w-0">
  <img className="shrink-0" />
  <div className="min-w-0">
    <p className="truncate">{name}</p>
  </div>
  <span className="shrink-0 whitespace-nowrap">{badge}</span>
</div>
```

### Never hardcode a locale

Use `fmtCurrency` / `fmtNumber` / `fmtDate` from `useApp()`. Arabic uses
`ar-u-nu-latn` — Arabic text, **Latin digits**. Arabic-Indic numerals in a
German payslip are unusable for accounting and authorities.

### Never hardcode user-facing text

Everything goes through `t('key')`. Missing keys warn in the console on
localhost. All three languages must stay balanced — verify before finishing:

```bash
python3 -c "
import re
s=open('src/locales/translations.ts').read()
b={l:set(re.findall(r'^\s*(\w+):', re.search(rf'  {l}: \{{(.*?)\n  \}}', s, re.S).group(1), re.M)) for l in ['de','en','ar']}
print({l:len(v) for l,v in b.items()}, 'gaps:', (b['de']-b['en'])|(b['de']-b['ar']) or 'none')"
```

---

## 5. Legal requirements that shape the code

These are not decoration. They dictate behaviour.

| Rule | Effect in code |
|---|---|
| Art. 5 GDPR — data minimisation | `security/privacy.ts` masks IBAN, SSN, salary by role |
| Art. 25 GDPR — privacy by default | GPS consent defaults to **off** |
| Art. 30/32 GDPR | `security/audit.ts` logs every sensitive access |
| Art. 32 GDPR | 15-min idle logout, lockout after 5 failed logins |
| § 26 BDSG | Employee consent is scrutinised — never assume it is freely given |
| § 87(1)6 BetrVG | GPS tracking requires works council agreement |
| §§ 3–5, 16 ArbZG | `domain/worktime.ts` — 10h max, breaks, 11h rest, 2y retention |
| § 5 DDG | Imprint in `LegalView.tsx` — **placeholders, must be filled** |
| § 257 HGB | Payroll retained 6 years — deletion must not be immediate |

Deeper detail in `SECURITY.md`.

---

## 6. Conventions

- **Comments in German.** The team is German-speaking. Explain *why*, not what.
  Where a decision looks odd, state the reason (e.g. why `ar-u-nu-latn`).
- **TypeScript strict.** No `any` without justification.
- **Tailwind v4.** Palette is overridden centrally in `index.css` via `@theme`,
  so existing utility classes pick up brand colours automatically. Do not add a
  `tailwind.config.js`.
- **Dark mode** uses explicit per-class overrides in `index.css`, *not* variable
  inversion. Reason: the mapping is property-dependent — `text-slate-900` must
  become light, `bg-slate-900` must stay dark. Inverting variables produces
  white text on light buttons.
- **Routes** are declared once in `src/routes.ts` (id + path + allowed roles).
  Never hardcode a route string elsewhere.
- **Icons**: FontAwesome, but never imported directly. `src/components/icons.tsx`
  exports ~98 components by semantic name; component files import from there.
  This exists so an icon-library swap touches one file instead of ~500 call
  sites — that is exactly how the lucide→FontAwesome migration was done.
  `config.autoAddCss = false` is deliberate: FontAwesome's own CSS sits outside
  the Tailwind layers and would override every `h-4 w-4`.
- **Charts**: `recharts`.
- **Logo**: `src/components/Logo.tsx`. Wordmark below `lg`, icon mark at `lg`
  and above; the collapsed sidebar forces the mark. Assets in `public/brand/`.
- **Motion**: durations 130/200/280 ms, defined as CSS variables. The
  `prefers-reduced-motion` block sits at the very end of `index.css` so it
  overrides everything above it — do not move it.
- **No browser storage for personal data.** Session data in `sessionStorage`,
  preferences in `localStorage`, never employee records.

---

## 7. Workflow

### Before starting
1. Read the relevant layer, not just the file you were pointed at.
2. `npm run lint` to establish a clean baseline.

### While working
3. Business rule → `domain/`. Data access → `data/`. Orchestration →
   `services/`. Display → `components/`.
4. Add all three translations at once, never German only.
5. Check mobile (`xs` = 416px), desktop, dark mode, and Arabic RTL.

### Before finishing
6. `npm run lint` — must pass.
7. Run the translation balance check (§4).
8. State plainly what was **not** done. Do not imply completeness.

### When reporting
- Distinguish "verified by running it" from "looks correct".
- If you could not run the build, say so explicitly.
- Report root causes, not symptoms. "Sidebar sticks" was really "collapsed width
  80px < content 100px, so the button was pushed outside the clickable area".

---

## 8. Known open work

Honest status — do not assume these are done.

| Item | State |
|---|---|
| View translations | **Done.** 514 keys balanced across DE/EN/AR, 351 in use. What remains untranslated is deliberate: demo data (sample names, filenames, chat messages), brand names, role enum values (`Admin`/`Manager`/… are compared as strings — translating them would break RBAC), and the legal texts in `LegalView` which are German-primary by design. |
| `AppContext.tsx` | **Wired to `services/` (32 call sites), zero direct data imports.** Still 956 lines — remaining bulk is state declarations and the memoised value object, not business logic. Further shrinking means splitting into several contexts. |
| Services coverage | `timeTracking`, `payroll`, `employees`, `leave`, `notifications`, `content` (documents/shifts/tasks/chat). Complete for current features. |
| Loading & error states | **Done.** `isLoading` / `loadError` / `actionError` in context, `AsyncStates.tsx` renders skeleton, retry panel and a non-blocking toast. All 16 mutations go through `runAction`, which no longer swallows rejections. |
| Tests | **55 passing** for `domain/` (`payroll`, `worktime`, `leave`). Run with `npm test` — uses Node's built-in runner with native type stripping, no test framework needed. `services/` and `data/` are untested. |
| Backend | Not started. `src/data/http/` does not exist. |
| Pagination | Contracts support it; no view uses it yet. Will matter at thousands of rows. |
| Imprint / privacy text | Placeholders. Needs real registry data and legal review. |

### Migration order (recommended)

1. ~~Wire `AppContext` to `services/` + `data/`~~ — done
2. ~~Add the remaining services~~ — done
3. ~~Loading/error handling~~ — done
4. ~~View translations~~ — done
5. ~~Tests for `domain/`~~ — done (55)
6. Tests for `services/` — needs a fake `DataSource`; the contracts make this straightforward
7. Build `src/data/http/` + backend

---

## 9. Anti-patterns seen in this repo

Learn from these rather than repeating them.

- **Three naming schemes for the same view** (`time_tracking` / `timeTracking` /
  `timeTrackingView`) across App, Sidebar and notifications — navigation was
  completely broken. Fixed by one central registry.
- **Reading a context key that was never provided** (`currentView` vs
  `activeTab`) — silently `undefined`, always fell through to default.
- **Calling context functions that did not exist**
  (`markNotificationAsRead`) — crashed to a white screen because there was no
  error boundary.
- **Context value rebuilt every render** while a 1-second timer ticked — the
  entire UI re-rendered once per second.
- **Fields read from the wrong entity** (`record.iban` on `PayrollRecord`) —
  payslips printed with empty mandatory fields. `strict` mode caught it.
- **CSV export without escaping** — an employee named `=cmd|...` executes in
  Excel on the HR clerk's machine.
