# Changelog

## 0.1.1-alpha – 2026-12-19

- User-reported mobile overlapping text in 0.1.0 addressed with a single bounded scroll surface, single-column mobile rows, stable controls and deferred updates during active scroll. Actual mobile rendering still needs a retest on the target device.
- Available-only default filter; grouped device rows, separate export/generation and associated-power categories, concise two-decimal display.
- Conservative German/English name-based export screening prevents intentionally identified export/generation sensors from entering the consumer write path; ambiguous flow still requires manual confirmation.
- Updated versioned frontend module URL and element name to prevent stale code reuse.
- 21 Node logic and simulated DOM tests passed. Real installation and write-path checks for 0.1.1 remain pending.

## 0.1.0-alpha – 2026-12-19

- Initial custom integration with UI setup and admin-only sidebar panel.
- Read-only automatic scan while panel is open, including registry and
  statistic checks.
- Confirmed addition via partial native Energy preferences update.
- Search, filters, browser-specific ignore list, German and English.
- Source provenance, license ledger and contribution policy.
- 13 passing Node logic and simulated UI tests.
- Experimental: real Home Assistant and actual browser checks remain pending.
