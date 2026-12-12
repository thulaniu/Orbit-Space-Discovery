# Final UI QA Report

## Result

**Not ready for submission.** Automated checks and the Android debug build
passed, but the final manual regression is incomplete and several assignment
requirements remain unfinished.

## Automated checks

The standalone validation result is
`.tsupgrader/runtime-validation/standalone-result.json`.

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | Passed |
| ESLint | `npm run lint` | Passed |
| Jest | `npm test -- --runInBand` | Passed: 20 suites, 124 tests |
| Android | `cd android && ./gradlew assembleDebug` | Passed, with Gradle/Kotlin plugin warnings |
| Patch whitespace | `git diff --check` | Passed |
| Dependency audit | `npm audit` | 30 moderate advisories; no high or critical |
| Production dependency audit | `npm audit --omit=dev` | 4 moderate advisories; no high or critical |

Audit results are point-in-time results. No automatic dependency upgrades
were applied. The production advisories include the `css-what` / `css-select`
chain used by `react-native-svg` and `react-native-feather`; assess compatible
upgrades separately.

Live NASA APOD and Spaceflight News endpoints returned HTTP 200. A live
Spaceflight News search returned results and a next page; that does not
establish that the UI's infinite scroll was manually exercised.

## Defects fixed during this QA phase

- Corrected authentication to use and validate DummyJSON's `accessToken`.
  Credentials are saved securely before the app marks the user logged in;
  incomplete stored sessions are rejected.
- Restored access to registration from Login and clarified that registration
  is simulated and does not create a persistent login.
- Added typed navigation parameters.
- Added confirmation before removing a favourite with associated notes or
  photos from feeds or Details.
- Enabled clearing an existing personal note.
- Corrected the Jest setup for React Navigation and native module mocks.
- Updated the README and added focused regression tests for these changes.

Additional issues found but not fixed:

- The bundled demo account's password no longer matches DummyJSON's published
  data. Its shortcut produced an invalid-credentials error; the current
  upstream demo credentials worked. The other bundled shortcuts were not
  verified.
- One app restart ended in a native `SIGSEGV` in a thread labelled
  `newsapi.net/...`. A subsequent launch succeeded. The root cause is not
  established, and stability needs further investigation.

Files changed for these fixes:

- `jest.config.js`, `__tests__/App.test.tsx`, `__tests__/auth.test.ts`
- `src/__tests__/components/LoginScreen.test.tsx`,
  `src/__tests__/components/PersonalDetails.test.tsx`,
  `src/__tests__/features/confirmFavoriteRemoval.test.ts`
- `src/services/api/authApi.ts`, `src/services/storage/keychainService.ts`
- `src/features/auth/screens/LoginScreen.tsx`,
  `src/features/auth/screens/RegisterScreen.tsx`
- `src/navigation/types.ts`, `src/navigation/AuthNavigator.tsx`,
  `src/navigation/AppNavigator.tsx`
- `src/features/home/screens/HomeScreen.tsx`,
  `src/features/explore/screens/ExploreScreen.tsx`,
  `src/features/favorites/screens/FavoritesScreen.tsx`,
  `src/features/discovery/screens/DetailsScreen.tsx`
- `src/utils/confirmFavoriteRemoval.ts`, `src/components/NoteEditor.tsx`,
  `README.md`

The worktree also contains changes from earlier phases; those are not all
new changes from this QA phase.

## Manual verification and limitations

During this QA phase, the separate read-only emulator was used before the
request to stop it. Simulated registration, demo login, session restoration
after restart, Explore search, ID-based Details navigation and adding a
favourite were exercised there. Empty-login validation and navigation to
registration were exercised on the existing Pixel 7 before it became
unresponsive. These observations are not a complete screen-by-screen visual
or functional pass.

The separate emulator task was already stopped when checked. On the existing
Pixel 7 Android 15 emulator (`emulator-5554`), ADB was connected and Metro
responded on port 8088. A **System UI isn't responding** dialog initially
blocked testing. Choosing Wait did not clear it; with user permission,
closing the unresponsive System UI restored interaction. No additional
emulator was started and the existing emulator was not restarted.

On the recovered Pixel 7, login with current upstream demo data opened Home;
Home's Explore action opened live Explore data; an article opened in Details;
and a temporary favourite was added and removed. The note editor opened and
showed the character counter for a temporary note, but the note was not saved.
The temporary favourite was removed. Profile opened from Home, and a session
was restored after an app relaunch. Profile logout returned to Login, which
remained visible after another app restart. This is behavioural evidence of
logout persistence, not direct inspection of the stored token.

The final build's app was launched again and Login was visible at the end.
One earlier app restart crashed as described above. Direct bottom-tab taps
and saving a note did not succeed in this session; the debug warning overlay
overlaps the lower part of the screen and their cause was not established.
Explore pagination, final Favourites screen testing, note save/edit/clear,
photos and their restart persistence, layout responsiveness, keyboard/scroll
behaviour, image presentation and accessibility touch targets remain
incompletely verified. Notes/photos and logout had earlier-phase manual
evidence, but that is not a substitute for this final regression. Login and
Registration also remain light-themed, inconsistent with the redesigned dark screens.
Screenshots from previous phases exist, but no complete final QA screenshot set
or demo recording was produced in this phase.

## Assignment compliance

| Requirement | Status |
| --- | --- |
| Keychain for authentication tokens; AsyncStorage for non-sensitive data | Implemented; logout remained effective after restart, but secure storage was not directly inspected |
| Redux Toolkit, RTK Query and typed navigation | Implemented; automated checks pass |
| NASA APOD and Spaceflight News | Implemented; live endpoint checks passed |
| Personal Notes & Photos twist | Notes and gallery attachment implemented; camera capture is not implemented; final device persistence regression blocked |
| At least three meaningful automated tests | Met: 124 tests pass |
| Session handling | Restoration and logout exercised on Pixel 7; expired-session handling remains incomplete |
| Orbit AI and contextual Ask Orbit AI | Incomplete: AI is a placeholder |
| README | Present; submission material, including student-written key decisions, remains incomplete |
| AI_USAGE.md | Missing |
| Screenshots and demo | Final submission set and demo preparation remain incomplete |

## Recommendation

Investigate the native crash, stale demo credentials and lower-screen
interactions, then complete the manual regression on the existing device.
Implement the outstanding assignment requirements, review the moderate
advisories, and complete the student-authored submission documentation,
screenshots and demo before submitting.
