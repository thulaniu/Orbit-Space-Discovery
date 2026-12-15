# Milestone 5, Phase 5.3: Final Evidence Preparation

## Result

Six genuine Android emulator screenshots have been captured. TypeScript,
ESLint, all Jest tests and the Android debug build pass. **The project is not
yet ready for submission or push:** historical demo credentials and other
submission issues still need review.

## Credential review

The current non-ignored worktree was searched for the identified historical
DummyJSON demo-account values. No matching literals were found. Phase 5.2
removed these values from application code and public-facing documentation;
tests retain synthetic fixtures where needed. The sample-account selector
fetches public DummyJSON accounts on demand rather than embedding them in the
app. It was exercised on the emulator in this phase.

The history scan found known demo-account references in these categories:

| Category | Historical paths |
| --- | --- |
| Application source | `src/features/auth/screens/LoginScreen.tsx`, `src/services/api/authApi.ts` |
| Test fixture | `__tests__/auth.test.ts` |
| Documentation | `AUTHENTICATION_TESTING_GUIDE.md`, `IMPLEMENTATION_SUMMARY.txt`, `MANUAL_TESTING_SCRIPT.md`, `MILESTONE_2_AUDIT.md`, `MILESTONE_2_AUTHENTICATION_COMPLETE.md`, `MILESTONE_2_QUICK_REFERENCE.md` |
| Example configuration | No matches for the searched demo values |

These are historical occurrences, not claims that the current files still
contain them. The scan examined 249 reachable textual Git blobs, matching
known demo-account values and common private-key and token patterns. It found
no matches for those secret patterns or for sufficiently long local
secret-valued environment entries. This pattern-based scan excludes binary
files and cannot establish that all credentials have been found. No confirmed
real credential exposure was identified; rotate any real credential if later
confirmed exposed.

Old commits still contain public demo-account values. Removing them from
current files does not remove them from Git history. Review history before
pushing; no history was rewritten. The NASA API key is configured through
`.env`, which is ignored, but an API key embedded in a mobile application
bundle must not be treated as secret.

## Captured screenshots

All six files are full-screen 1080 x 2400 captures of the actual running
application on the existing Pixel 7 Android 15 emulator:

1. [Login](screenshots/login.png)
2. [Home with NASA APOD](screenshots/home.png)
3. [Explore with search and discoveries](screenshots/explore.png)
4. [Details](screenshots/details.png)
5. [Favourites](screenshots/favourites.png)
6. [Personal Notes & Photos](screenshots/notes-and-photos.png)

The images were visually inspected. They do not show passwords, tokens or
private account details. Home shows a public DummyJSON sample first name and
NASA's public image attribution; review these names and third-party image
rights before publishing. The Login screen is light-themed, unlike the dark
authenticated screens.

The Notes & Photos screenshot uses a temporary generic note and an actual
Orbit Explore screenshot as attached test media, **not a camera photograph**.
The temporary favourite and its associated test content were removed through
the app after capture; the temporary gallery file was also removed. This is
not evidence of camera capture or restart persistence.

Raw HTML in an APOD credit exposed an obfuscated contact address on Home. The
featured card now uses the existing HTML-to-text helper for readable
attribution, and a focused regression assertion covers this rendering.

## Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed |
| `npm run lint` | Passed |
| `npm test -- --runInBand` | Passed: 20 suites, 128 tests |
| Android `assembleDebug` | Passed in the standalone validation plan |
| `git diff --check` | Passed |

The standalone validation plan passed all five assertions, including the
Android build. Its local result is
`.tsupgrader/runtime-validation/standalone-result.json`; `.tsupgrader/` is
untracked validation output and is not submission evidence.

## Files changed in Phase 5.3

- `src/components/ApodFeaturedCard.tsx` and
  `src/__tests__/components/ApodFeaturedCard.test.tsx`: readable APOD credits
  and regression coverage.
- `screenshots/`: six captures and an updated screenshot guide.
- `README.md`: links to the captures.
- `MILESTONE_5_PHASE_3_REPORT.md`: this report.

Earlier Phase 5.2 changes remain uncommitted. The current branch is `main`,
17 commits ahead of `origin/main` as last checked. Nothing was committed or
pushed in this phase.

## Remaining submission blockers

- Review unpushed history, machine-specific paths, the old blank tracked
  screenshot and potential exposure before any push. The repository was
  already public; no visibility changes were made.
- Create an accurate `AI_USAGE.md`, review the README's technical decisions
  in the student's own words, and prepare the demonstration.
- Address the remaining assignment gaps: Orbit AI is a placeholder, camera
  capture is not implemented, and expired-session handling is incomplete.
- Finish full manual regression, including note/photo persistence after
  restart, and investigate the previously observed intermittent native
  crash. The screenshot capture is not a substitute for these checks.
- Review the previously reported dependency advisories and screenshot image
  rights before submission.

See [FINAL_UI_QA_REPORT.md](FINAL_UI_QA_REPORT.md) for earlier manual testing
and limitations. This report updates the screenshot status described in
[MILESTONE_5_PHASE_2_REPORT.md](MILESTONE_5_PHASE_2_REPORT.md).
