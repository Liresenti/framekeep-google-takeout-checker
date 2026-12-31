# Contributing to Framekeep

Reproduce the problem with generated data first. Never post private media, exports, paths, CSVs or manifests. For a private security concern, avoid publishing sensitive details in a public issue.

Use Node.js 26, npm, Python 3 and Chrome in a clean checkout. From the repository root run:

```sh
cd work
npm ci
npm run build
npm test
```

The fixture generator writes a compressed 258 MiB synthetic stream. Only run tests in a dedicated checkout. Keep source changes in `work/`, regenerate the single HTML file and check the sample report before sending a pull request. Keep archive processing local and read-only. Include tests with synthetic data for changes to matching or export logic.

By contributing, you agree that your contributions are licensed under MPL 2.0.
