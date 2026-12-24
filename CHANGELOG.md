# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Rebuilt on Angular 22 (standalone, zoneless, signals, Vitest) with an original design (PORT-25).
- The UI uses Angular CDK and `@angular/aria` with the project's own CSS; the premium template and the
  PrimeNG-based UI were removed.

### Added

- App shell: top bar, side navigation (rail and drawer), breadcrumb, light/dark theme, toasts.
- Component kit in `src/app/ui/`.
- CI (`Front end (Angular)`, `Security scan`, deploy to GitHub Pages), Docker files, Playwright E2E with axe.
