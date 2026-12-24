# Employee Management

An admin front end for people and project records: an employee list with search, filters and paging, project
pages with members, and a dashboard. It is a portfolio demo: the live version runs on invented sample data, in
the browser, with no server (demo mode, PORT-28).

**Live demo:** <https://tamer196.github.io/employee-managment/> · **API:** [EmployeeManagementAPI](https://github.com/tamer196/EmployeeManagementAPI)

> **Status:** this release has the app shell and the shared component kit (PORT-25). The screens (PORT-26)
> and demo mode (PORT-28) follow; until then the three pages show placeholders.

## What is in it

- **App shell:** skip link, sticky top bar, side navigation (a rail from 1024 px, a modal drawer below),
  breadcrumb, light/dark theme, toasts. Responsive down to 360 px, WCAG 2.2 AA in both themes.
- **Component kit** in `src/app/ui/`: button, icon button, field, error summary, status chip, state (empty, error,
  not found), loading skeleton, avatar, KPI and bar list, sortable header, paginator, pick list, dialog and confirm
  dialog, toast, page header, breadcrumb.
- **Design system:** original tokens, components and icons (`design/`, `src/styles/`). Nothing is taken from a
  template or a component library.

## Run it

Everything runs in Docker; nothing to install but Docker.

| Goal                                        | Command                                             | Open                                        |
| ------------------------------------------- | --------------------------------------------------- | ------------------------------------------- |
| Development (hot reload)                    | `docker compose up`                                 | <http://localhost:3030>                     |
| Production-like (nginx, as on GitHub Pages) | `docker compose -f compose.prod.yaml up --build`    | <http://localhost:3030/employee-managment/> |
| Lint, unit tests, build, E2E                | `docker compose -f compose.test.yaml run --rm test` | exits with the result                       |

Change the port with `WEB_PORT` (see `.env.example`). Stop a stack with `docker compose down`.

Without Docker (Node 24, see `.nvmrc`): `npm ci --ignore-scripts`, then `npm start`.

### npm scripts

| Script                | What it does                                                                                    |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `npm start`           | dev server on <http://localhost:4200>                                                           |
| `npm run lint`        | ESLint (with the Angular template accessibility rules), Prettier, version and licence checks    |
| `npm run test:ci`     | unit tests (Vitest) with a 60% coverage threshold                                               |
| `npm run build:pages` | the GitHub Pages build (`/employee-managment/`) plus the `404.html` fallback                    |
| `npm run e2e`         | Playwright against the Pages build: navigation, keyboard, axe in both themes at 360 and 1280 px |

## Libraries and licences

The UI uses only permissively licensed libraries (ADR-019): behaviour from Angular CDK and `@angular/aria`, the
look from this repo's own CSS. `npm run lint` fails if a runtime dependency is added without being reviewed, or if
anything in the production tree is not permissively licensed. `eslint` also blocks imports of `primeng` and
`@angular/material`.

| Runtime dependency                                                                                                        | Licence    | Used for                                      |
| ------------------------------------------------------------------------------------------------------------------------- | ---------- | --------------------------------------------- |
| `@angular/core`, `@angular/common`, `@angular/compiler`, `@angular/forms`, `@angular/platform-browser`, `@angular/router` | MIT        | the framework (Angular 22, zoneless, signals) |
| `@angular/cdk`                                                                                                            | MIT        | dialog, focus trap, live announcer, overlay   |
| `@angular/aria`                                                                                                           | MIT        | listbox behaviour of the pick list            |
| `rxjs`                                                                                                                    | Apache-2.0 | Angular's reactive primitives                 |
| `tslib`                                                                                                                   | 0BSD       | TypeScript helpers                            |

Other assets: the fonts Inter and Space Grotesk (SIL OFL 1.1, self-hosted, licences in `public/fonts/`) and the
icons in `public/icons.svg`, which were drawn for this project.

## Project layout

| Path             | What                                                                     |
| ---------------- | ------------------------------------------------------------------------ |
| `src/app/ui/`    | the component kit; feature code imports only from here                   |
| `src/app/core/`  | theme, navigation, breadcrumb and title services, storage helpers        |
| `src/app/pages/` | one lazy route per screen                                                |
| `src/styles/`    | `tokens.css` (generated from `design/tokens.json`) and `kit.css`         |
| `design/`        | tokens, the HTML prototype and the contrast tool (not part of the build) |
| `tests/e2e/`     | Playwright specs                                                         |

## Conventions

- **Browser storage:** every key starts with `employee-managment:` (`:theme`, `:nav`); values are read through an
  allow-list. The origin `tamer196.github.io` is shared with other apps.
- **Security:** a strict CSP on every page (a meta tag plus Angular's `autoCsp` hashes), no inline event
  handlers, no service worker, no third-party requests.
- **Money** is formatted with Angular's `CurrencyPipe` (`en-US`, USD); never by hand.
- **Design questions:** the UX specs are in the project's Paca docs (UX Spec: App Kit, UX Spec: Employee Management).

## Contributing

Work happens on a branch and lands through a pull request with green CI (`Front end (Angular)` and `Security scan`).
See `.github/pull_request_template.md`.
