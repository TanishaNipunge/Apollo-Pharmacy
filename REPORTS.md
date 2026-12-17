# Test reports

Run the Cucumber suite and generate reports:

```powershell
npm run test:bdd:report
```

Each run produces one Cucumber report (`cucumber-report.html`, plus JSON data),
one failed-testcases report (`failed-report.html`), and one timestamped
Extent-style report (`custom-extent-report_YYYY-MM-DD_HH-MM-SS.html`).
Previous report outputs and per-scenario/per-test-case report folders are
removed before each run.
