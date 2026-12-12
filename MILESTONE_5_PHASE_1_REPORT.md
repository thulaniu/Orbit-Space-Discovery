# Milestone 5, Phase 5.1: Repository and GitHub Audit

## Status

**Not ready for submission or an unreviewed push.** The GitHub repository is
already public. Its visibility was not changed and nothing was pushed.
Application work was committed locally, but assignment gaps, credential
hygiene and final regression testing still need attention.

## Git and GitHub

- Branch: `main`, tracking `origin/main`.
- Remote: `https://github.com/thulaniu/Orbit-Space-Discovery.git`.
- GitHub default branch: `main`; repository visibility: **public**.
- The remote `main` HEAD matched the local `origin/main` tracking ref when
  checked. The account has GitHub admin permission. This does not guarantee
  that branch protection or other server-side rules will permit a push.
- Before this audit, `main` was 15 commits ahead with 36 modified tracked
  entries and 13 untracked status entries, including directories. Nothing
  was staged.
- The completed implementation changes and the `.env` ignore-rule fix were
  committed locally as `211d13a` (`feat: polish discovery screens and
  persistence`). The prior Phase 4.6 QA report and this report are recorded
  separately as documentation.
- Recent pre-audit commits:
  - `7e7e17c` Fix Babel configuration for zod ESM export compatibility
  - `55b6e4a` Add adb port reverse configuration for custom Metro port
  - `367e834` Update Metro bundler port configuration to use port 8088
  - `f97439d` Add Metro bundler port configuration guidance
  - `eda4750` Add session summary
- `.tsupgrader/` is untracked local validation output and was deliberately
  not committed. The Phase 4.6 report references its local result; that
  result will not be available in a clone unless separately shared or
  appropriately prepared for submission.

## Repository contents

| Item | Status |
| --- | --- |
| React Native TypeScript source and Android project | Present |
| `package.json`, `package-lock.json`, TypeScript config | Present |
| Jest config and tests | Present; 20 suites / 124 tests pass locally |
| `README.md` | Present; submission sections remain incomplete |
| `AI_USAGE.md` | Missing; student must document their actual AI usage and correction |
| Screenshots directory | Missing; tracked root screenshot is blank and is not a usable screen set |
| `COPILOT_INSTRUCTIONS.md` | Not found in the repository; requested in earlier instructions |
| Assignment scope | Available locally outside the repository; its submission requirements are not all met |
| Demo video | Not verified or supplied in the repository |

README still needs the required submission material, including screenshots,
architecture and AI status, known limitations and three student-written key
decisions. Do not invent the student's decisions or AI correction.
Existing historic status documents may contain older readiness claims; use
the current evidence rather than treating those claims as final verification.

## Security findings

- `.env` is ignored and was not found as a tracked path in reachable Git
  history. Added `.env.*` exclusions while preserving the tracked
  `.env.example`; `android/local.properties` remains ignored.
- A local, pattern-based scan of the current non-ignored worktree and 244
  reachable Git blobs checked common private-key, token and API-key formats
  and matches to sufficiently long local environment values. It found no
  private-key, GitHub-token, AWS-key, Google-key or JWT pattern matches, and
  no match for the configured NASA key. URL matches were non-secret endpoint
  values. This is not a complete secret scan or proof that the public history
  is safe; patterns, ignored files and binary content have limitations.
- Public DummyJSON demo passwords are hardcoded in application code and
  examples/tests; one shortcut was observed to be stale during Phase 4.6.
  These are demo credentials, not evidence of private user passwords, but the
  requirement that **no passwords be hardcoded** is not met. Remove the
  literals without removing the sign-in flow, and review historical commits
  and documentation. Do not publish real credentials.
- Android's tracked debug keystore and build configuration are intended for
  debugging, but the release build currently uses the debug signing
  configuration. Do not use it as a production signing identity; configure
  secure release signing separately.
- The code uses `react-native-keychain` for authentication credentials.
  The inspected AsyncStorage write path stores favourites; no authentication
  token write to AsyncStorage was found. Tokens also exist in Redux memory
  during an authenticated session. This is a source review, not a proof of
  all runtime behaviour.
- NASA configuration is embedded in the mobile bundle. An environment file
  prevents accidental Git tracking but does **not** make a client-side key
  secret; use restricted/public keys or a secure backend when secrecy is
  required.
- Previous dependency audit: 30 moderate advisories overall, including four
  in the production dependency tree; no high or critical findings at that
  time. Re-run before submission.

## Validation and outstanding work

On this audit, `npx tsc --noEmit`, `npm run lint`,
`npm test -- --runInBand` (20 suites, 124 tests), `git diff --check`, and
the environment ignore-rule probes passed. The Android debug build passed
in the preceding Phase 4.6 validation; it was not rebuilt in this audit.

Phase 4.6 reported an intermittent native crash, incomplete final manual
regression, incomplete expired-session handling, an Orbit AI placeholder,
no camera capture, light-themed authentication screens and other submission
gaps. See [FINAL_UI_QA_REPORT.md](./FINAL_UI_QA_REPORT.md). Complete and
verify the assignment requirements, provide a real screenshot set and demo,
finish student-authored documentation, address the credential and signing
findings, then review the commits and request approval before pushing.
