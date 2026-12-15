# Milestone 5, Phase 5.2: Submission Blockers

## Result

The current application no longer hardcodes the identified DummyJSON demo
credentials. Debug signing is confined to debug variants, the README has been
expanded, and a screenshot checklist is ready. **Submission and push are
still blocked** by the historical material and outstanding work below.

## Demo credentials

The repository search identified sample-account literals in Login and the
authentication API, in authentication tests, and in historical testing and
milestone documents. No identified sample-account literals remain in the
current non-ignored worktree outside test fixtures; the integration test now
uses synthetic fixture values too. The search was pattern-based and cannot
prove the absence of every possible credential.

Login's **Show Test Users** action now fetches public sample accounts from
DummyJSON when requested. Selecting one still fills the login form, but
passwords are not displayed in the list or embedded in application source.
Loading errors are displayed with a retry action. Ordinary manual login,
authentication API and secure token storage remain unchanged. This shortcut
now requires a network connection; a live endpoint shape check and automated
tests passed, but the new flow was not manually exercised on the emulator.

Old documentation examples were replaced with placeholders. **Earlier Git
commits still contain public demo-account values**, including within the 17
commits awaiting push; some historical values are already in reachable
repository history. Removing them from current files does not remove history.
No history was rewritten.

## Android signing

The release variant no longer selects `signingConfigs.debug`. Gradle's
`signingReport` showed `debug`, `debugOptimized`, and `debugAndroidTest`
using the debug configuration and `release` using no signing configuration.
`assembleDebug` succeeded. No private signing keys or new release-signing
configuration were created. A signed release requires separately managed
signing credentials if one is needed later.

The supplied assignment scope calls for a successful Android build and demo;
it does not explicitly require a signed release APK. The original course
submission instructions should be checked separately if available.

## README and screenshots

The existing README was improved rather than recreated. It now covers the
app, features, stack, architecture, APIs, Android setup, tests, technical
decisions and known limitations. The technical-decision notes describe the
implementation; the student still needs to review and express the required
decisions in their own words.

[`screenshots/README.md`](screenshots/README.md) lists the six requested
captures. No fake or generated screenshots were added; actual captures and
README links remain to be supplied.

## Git and GitHub verification

- Branch: `main`, tracking `origin/main`, **17 commits ahead** at audit time.
- Remote: `https://github.com/thulaniu/Orbit-Space-Discovery.git`; remote
  `main` matched the local tracking ref when checked.
- All 17 unpushed commits were examined individually by checking their changed
  file snapshots for common private-key and token patterns, matches to
  sufficiently long local secret-valued environment entries, and known
  sample-account literals. No private-key/token-pattern or local-secret
  matches were found by these checks. This limited scan does not prove that
  the branch or binary files contain no sensitive data.
- The commits include historical public demo credentials, a blank
  `orbit-screenshot.png`, and older generated status/testing documents.
  Some of those documents include machine-specific paths. Review these
  materials before publishing; the blank screenshot is not submission
  evidence. The repository was already public.
- `.tsupgrader/` remains untracked local validation output. Phase 5.2 changes,
  this report and the screenshot checklist are uncommitted. No push, history
  rewrite or visibility change was performed.

Unpushed commits inspected:

| Commit | Summary |
| --- | --- |
| `4162ae8` | Integrate discovery APIs and RTK Query |
| `493bc49` | Integration audit |
| `143c48a` | Submission readiness report |
| `0913f95` | Audit index |
| `e9da3a8` | Summary document |
| `a0fa178` | Documentation manifest |
| `b95f66a` | Testing guide |
| `69a5e9c` | Testing quick start |
| `7dbf4cc` | Documentation index |
| `b58af10` | Testing guide summary |
| `eda4750` | Session summary |
| `f97439d` | Metro port guidance |
| `367e834` | Metro port configuration |
| `55b6e4a` | ADB port guidance |
| `7e7e17c` | Babel configuration fix |
| `211d13a` | Discovery UI and persistence |
| `a5a4c55` | QA and repository audit reports |

## Checks run

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed |
| `npm run lint` | Passed with no warnings on final run |
| `npm test -- --runInBand` | Passed: 20 suites, 128 tests |
| `cd android && ./gradlew assembleDebug signingReport` | Passed; release signing config is null |
| `git diff --check` | Passed |
| Live DummyJSON sample endpoint | Returned three records with the fields and IDs required by the shortcut; credentials were not printed |

The initial focused test run failed because two new tests were accidentally
nested; their placement was corrected, and the final full run passed.

## Files changed in Phase 5.2

- `src/services/api/authApi.ts`, `src/features/auth/screens/LoginScreen.tsx`
- `__tests__/auth.test.ts`, `src/__tests__/components/LoginScreen.test.tsx`
- `android/app/build.gradle`
- `README.md`, `screenshots/README.md`
- `AUTHENTICATION_TESTING_GUIDE.md`, `HOW_TO_RUN_AND_TEST.md`,
  `IMPLEMENTATION_SUMMARY.txt`, `MANUAL_TESTING_SCRIPT.md`,
  `MILESTONE_2_AUDIT.md`, `MILESTONE_2_AUTHENTICATION_COMPLETE.md`,
  `MILESTONE_2_QUICK_REFERENCE.md`
- `MILESTONE_5_PHASE_2_REPORT.md`

## Remaining blockers

- Review unpushed history, the blank tracked screenshot and machine-specific
  documentation before approving a push. Rewriting history, if desired,
  requires a separate decision.
- Capture genuine screenshots, finish the README's student-authored decisions,
  create a truthful `AI_USAGE.md`, and prepare the demo.
- Complete assignment features and manual regression still outstanding in
  [FINAL_UI_QA_REPORT.md](FINAL_UI_QA_REPORT.md), including the reported
  intermittent native crash, Orbit AI and the camera portion of the twist.
- Review dependency advisories and confirm final Android/manual test results.
