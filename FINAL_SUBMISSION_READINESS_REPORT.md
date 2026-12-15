# Final Submission Readiness Report

## Recommendation

**Not ready for final submission yet.** The required automated checks pass,
the camera flow and denial were exercised on the Android emulator, and a
limited offline Orbit AI demo is implemented. A student-narrated demo video,
the remaining manual regression and review of submission materials are
still required. The demo mode is not a general-purpose or live AI assistant.

## Prioritized checklist

### Critical before submission

1. [ ] Record and review the required video (maximum three minutes): about
   one minute for login, feed, Details, favourite, restart/persistence and
   notes/photos; about two minutes for a narrated code walkthrough of
   navigation, Redux/RTK Query, APIs, secure storage, persistence, tests and
   the twist. No video was found in the repository. The student must supply
   the authentic narration and verify the final recording.
2. [ ] Finish manual regression on a clean install and the target device:
   login/registration errors, logout, APIs and retry states, Details,
   favourites, notes, photos and persistence, chat, keyboard and accessibility.
   In this session, an attempt to save a new temporary note was interrupted
   by emulator UI automation failing to reach an idle state; the new note
   save/edit/clear flow was not verified. A previously saved note was still
   visible after restart.
3. [ ] On a physical Android device, verify camera permission granted and
   denied, capture, cancellation, gallery access, preview/removal and
   persistence. Repeat the interrupted-capture/process-death scenario. The
   emulator's separate camera app handled denial; another camera app may
   behave differently.
4. [ ] Investigate the intermittent native `SIGSEGV` reported in
   [FINAL_UI_QA_REPORT.md](FINAL_UI_QA_REPORT.md). Its cause was not
   established and this session does not establish that it is fixed.
5. [ ] Student review of [README.md](README.md), [AI_USAGE.md](AI_USAGE.md),
   screenshots, factual accuracy, image rights and submitted code. The six
   screenshots are genuine earlier emulator captures, but predate the new
   Details-to-chat action and should be refreshed if the submission must
   depict every final UI change. The notes/photos image contains an attached
   screenshot, not a camera photograph.
6. [ ] Review the unpushed history, machine-specific paths, old blank tracked
   screenshot and untracked files before the student authorizes separate
   commits and a push. No commit, push, history rewrite or force-push was
   performed.

### Lower priority / conditional

- [ ] Review the earlier dependency audit: 30 moderate advisories, including
  4 in the production-only audit, with no high or critical findings at that
  earlier point in time. No fresh audit or dependency upgrade was performed;
  results can change. Decide whether compatible remediation is needed.
- [ ] Test iOS if it is in submission scope; the assignment is Android-first.
  Camera usage text exists, but iOS was not tested.
- [ ] Dark-theme consistency for Login/Registration, optional animation or
  other bonus polish, and a signed release build are not prerequisites
  explicitly required by the supplied scope. Verify separate course
  instructions before assuming a signed release is unnecessary.
- [ ] A live backend/provider is optional under the scope's fallback, but
  arbitrary astronomy answers, live data and real AI reasoning are not
  supported by the current demo.

## Completed during this review

- **Session handling:** saved sessions are checked against DummyJSON on
  startup; authenticated sessions are rechecked on foreground return and
  every minute while active. Invalid/expired tokens are cleared from Keychain
  and the user is directed to Login. Network/server failures do not count as
  invalid tokens: startup offers retry and the active app reports the error.
  Startup validation requires network access. The emulator showed an actual
  expired-session message, returned to Login and successfully signed in
  again. A valid session restored after restart. Unit tests cover matching,
  expired and mismatched users, server failure, secure clearing and retry.
  Active-session polling and prolonged network failures have not been
  manually exercised.
- **Orbit AI:** the previous placeholder is now a clearly labeled local demo,
  with prepared answers for a few topics, input, messages, clear, loading
  and error/retry handling, and Details context. It does not send chat or
  context to a server and has no provider key. Unsupported questions get an
  honest limitation; context replies repeat the supplied description rather
  than claim to have read a full article. On the emulator, a prepared
  general question and a Details-to-chat context response were exercised.
  Automated tests cover the service, follow-up, context, UI and navigation.
- **Camera denial:** with user approval, the emulator camera app's permission
  was temporarily revoked and the system request denied. The camera app
  displayed its permission error; after dismissing it, Orbit returned to the
  photo section without attaching an image. The original grant and permission
  flags were restored. Orbit's own picker-error branch is additionally
  tested with a mocked `permission` response.
- **Persistence:** a temporary favourite and emulator camera image were
  saved, the app was restarted, and the same image was opened and visually
  inspected in the restored photo preview. The temporary favourite and photo
  were removed; the original favourite, note and photo remained.
- **Documentation:** the student confirmed their understanding and approved
  using their own previously supplied engineering-decision wording. The
  README now includes those decisions and explains the demo and session
  behavior; AI usage records the student-provided authentication correction.
- **Historical credentials:** the Phase 5.4 scan identified public DummyJSON
  test-account values in 17 `main` snapshots and 70 checkpoint-only
  snapshots. No confirmed real credential was identified. A current
  pattern-based production scan found no matches for the known samples or
  common secret formats; it is not proof that all secrets are absent. Rotate
  any real credential if later confirmed exposed. `.env` is ignored, but an
  API key embedded in a mobile bundle is not secret.

## Assignment comparison

| Requirement | Evidence / status |
| --- | --- |
| React Native CLI, TypeScript, Android | Existing application; debug build passed. |
| DummyJSON auth, secure storage, session handling | Implemented; expired and restored sessions exercised as above. Full manual regression remains. |
| Typed navigation and ID-based Details | Implemented and covered by tests; Details-to-chat context tested on emulator. |
| NASA APOD, Spaceflight News, Redux Toolkit and RTK Query | Implemented; existing API tests pass. Complete live error/retry regression remains. |
| Favourites and index-digit 9 notes/photos twist | Implemented. Photo restart and emulator denial tested; new note edit/clear and physical-device checks remain. |
| Orbit AI | Clearly labeled offline fallback implemented; prepared answers and supplied-context echo only, not unrestricted AI or a backend. |
| Three meaningful automated tests | Met: 139 tests passed, including validation, reducers, API and feature tests. |
| README, screenshots, AI usage | Present; student review, current screenshots and rights review remain. |
| Feature commits and demo | Earlier feature commits exist; current work uncommitted. Required narrated video not found. |

## Final automated checks

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed |
| `npm run lint` | Passed |
| `npm test -- --runInBand` | Passed: 23 suites, 139 tests |
| `cd android && ./gradlew assembleDebug` | Passed |
| `git diff --check` | Passed |

The first standalone validation replay had four passing assertions and one
failed Jest assertion: two older registration tests timed out on live network
requests. They were changed to deterministic mocked API success/error tests,
with stricter assertions; email validation remains separately tested. The
final standalone replay passed all five assertions, including both Jest
checks and the Android build. Its local output is
`.tsupgrader/runtime-validation/standalone-result.json`.

## Exact Git changes awaiting commit and push

At this check, branch `main` tracks `origin/main` and is **17 commits ahead**
according to the existing local tracking ref; no fetch was performed. No
files were staged. The following tracked files are modified:

```text
AUTHENTICATION_TESTING_GUIDE.md
App.tsx
HOW_TO_RUN_AND_TEST.md
IMPLEMENTATION_SUMMARY.txt
MANUAL_TESTING_SCRIPT.md
MILESTONE_2_AUDIT.md
MILESTONE_2_AUTHENTICATION_COMPLETE.md
MILESTONE_2_QUICK_REFERENCE.md
README.md
__tests__/auth.test.ts
android/app/build.gradle
android/app/src/main/java/com/orbit/MainActivity.kt
ios/Orbit/Info.plist
src/__tests__/components/ApodFeaturedCard.test.tsx
src/__tests__/components/DetailsScreen.test.tsx
src/__tests__/components/LoginScreen.test.tsx
src/__tests__/components/PersonalDetails.test.tsx
src/app/slices/chatSlice.ts
src/components/ApodFeaturedCard.tsx
src/components/PhotoAttachmentButton.tsx
src/features/auth/screens/LoginScreen.tsx
src/features/chat/screens/ChatScreen.tsx
src/features/discovery/screens/DetailsScreen.tsx
src/services/api/authApi.ts
src/types/index.ts
```

Untracked files are:

```text
.tsupgrader/runtime-validation/eval-plan.json
.tsupgrader/runtime-validation/standalone-result.json
AI_USAGE.md
FINAL_SUBMISSION_READINESS_REPORT.md
MILESTONE_5_PHASE_2_REPORT.md
MILESTONE_5_PHASE_3_REPORT.md
MILESTONE_5_PHASE_4_REPORT.md
screenshots/README.md
screenshots/details.png
screenshots/explore.png
screenshots/favourites.png
screenshots/home.png
screenshots/login.png
screenshots/notes-and-photos.png
src/__tests__/components/ChatScreen.test.tsx
src/__tests__/components/SessionBootstrap.test.tsx
src/__tests__/features/chatDemo.test.ts
src/services/api/chatDemo.ts
```

`.tsupgrader/` is local validation output, not a required submission file;
review rather than automatically add it. The unpushed commits are:

```text
4162ae8 493bc49 143c48a 0913f95 e9da3a8 a0fa178 b95f66a 69a5e9c 7dbf4cc
b58af10 eda4750 f97439d 367e834 55b6e4a 7e7e17c 211d13a a5a4c55
```
