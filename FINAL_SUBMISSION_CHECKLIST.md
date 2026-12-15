# Orbit final submission checklist

## Status and priorities

**Not ready for final submission.** An intermittent Android SIGSEGV remains
unresolved; another occurred during the manual check below. A recorded demo,
remaining manual tests, student review and Git submission are still needed.
This checklist does not claim that unchecked work passed.

1. [ ] Review the new crash evidence in
   [NATIVE_CRASH_INVESTIGATION_REPORT.md](NATIVE_CRASH_INVESTIGATION_REPORT.md);
   compare with a physical Android device and capture a reproducible sequence
   if possible. The cause and relationship between crashes remain unknown.
2. [ ] Complete the manual checks below, especially Details, notes/photos,
   persistence, camera permission handling and physical-device behavior.
3. [ ] Record and review the student-narrated video, at most three minutes.
4. [ ] Review current screenshots, image rights, documentation, Git changes
   and historical public demo credentials before approving submission.
5. [ ] Only after separate approval, commit selected work and push. No commit,
   push, force-push or history rewrite was performed for this checklist.

The checklist is based on the supplied Orbit scope, sections 4, 7, 11 and 13:
the second-last index digit is 9, so the mandatory twist is personal notes and
camera/gallery photos. Record device, build, date and actual outcome for each
test. Do not clear existing data or perform a clean install on a device with
data you need to keep; use a separately prepared device or obtain approval.

## Manual testing checklist

### Setup and authentication

- [ ] On a clean installation, launch the Android debug app with the required
  Metro connection and configured NASA key; document device and build.
- [ ] Test empty and invalid login fields, incorrect credentials, loading and
  network failure; verify clear errors and keyboard behavior.
- [ ] Sign in with an authorized DummyJSON test account, verify the displayed
  name, restart the app and confirm the session restores.
- [ ] Test registration validation, simulated success and return to Login;
  acknowledge DummyJSON does not persist newly created accounts for login.
- [ ] Test logout, secure token clearing and restart to Login. Check an expired
  session, offline/server failure on startup and foreground return separately.
  Earlier checks exercised one expired session and one valid restore; active
  polling and prolonged network failures were not manually verified.

### Discovery, navigation and persistence

- [ ] Verify Home's live NASA APOD image or video, date, explanation and
  source, plus live Spaceflight News cards. Exercise refresh.
- [ ] Verify Explore search, filters, clear/no-results, infinite scroll without
  duplicates, end-of-list and pull-to-refresh; exercise loading, empty, error
  and retry states with a controlled test environment.
- [ ] Open APOD and news Details from both feeds and Favourites; check correct
  ID-based item, image fallback, date, description and original-source link.
- [ ] Add and remove favourites from a feed and Details; check duplicate
  prevention, empty state and persistence across a normal app restart.
- [ ] Create, edit and clear a note on a temporary favourite, check the
  500-character limit, and verify it after restart. The previous new-note
  save/edit/clear attempt was not verified.
- [ ] Add gallery and camera photos, preview and remove them; check photo and
  note previews in Favourites, restart persistence and removal confirmation.
- [ ] On a physical Android device, test camera permission grant and denial,
  capture, cancellation, gallery access and interrupted capture/process death.
  The emulator's separate camera app handled denial and returned to Orbit
  without attaching an image; this does not prove all device camera behavior.

### Chat, accessibility and final review

- [ ] Exercise the clearly labelled **offline demo** in Orbit AI with a
  supported general question and Details context; check unsupported-question
  messaging, clear, retry/error behavior, and keyboard/composer scrolling.
  Earlier emulator checks covered one prepared question and context response,
  not unrestricted AI or a backend.
- [ ] Check every screen at relevant sizes and font scales: readable contrast,
  image aspect ratios, scrolling, keyboard visibility, accessible labels and
  touch targets of at least 44 pt / 48 dp.
- [ ] Review logs, screenshots and recorded video for private information,
  tokens and passwords; review image usage rights before public distribution.

### Evidence from this review

- On the existing Android 15 emulator, Explore displayed a loaded news card.
  Searching for `Mars` returned a card. Opening it first displayed loading,
  then **Failed to load discovery details**. Retry returned to loading and had
  not completed after 25 seconds; successful Details loading and retry remain
  unverified in this run. Separate host endpoint probes yielded one HTTP 200
  and one timeout; they do not establish the failure's cause.
- During the return/clear-search/Home sequence, Orbit exited with a new native
  SIGSEGV on the main thread. A subsequent launch displayed Home. This is not
  evidence of a fix; see the native investigation report for exact details.
- Previous evidence includes emulator camera capture/denial and persistence
  of a temporary favourite and camera image. It does not replace the remaining
  physical-device and note checks above.

## Submission material review

- **README:** [README.md](README.md) includes setup, screenshots, architecture,
  three student-provided decisions, secure versus non-sensitive storage, the
  twist and the honest offline AI limitation. It now links the unresolved
  native crash. Student review remains necessary. The generic React Native
  template section duplicates setup; its iOS `pod install` instructions do
  not specify changing into `ios/`, and iOS has not been tested.
- **AI disclosure:** [AI_USAGE.md](AI_USAGE.md) names Copilot, tasks and the
  student-reported Keychain correction and review. The student must confirm
  that the statement remains accurate before submitting.
- **Screenshots:** six 1080 x 2400 emulator captures exist in
  [screenshots/](screenshots/README.md), covering Login, Home, Explore,
  Details, Favourites and Notes & Photos. They are earlier captures; the
  Details-to-chat action is not shown. The notes/photo capture uses an Orbit
  screenshot as its attached image, not a camera photograph. Login is light
  themed; Home shows the public sample account's first name. No password or
  token was visible on visual inspection. Review rights for the credited APOD
  and third-party news imagery and refresh captures if current UI evidence is
  required. Metadata/privacy review remains the student's responsibility.
- **Demo:** no video was found in the repository through a depth-three search.
  Check the actual submission location and course instructions as well.

## Three-minute recording script

The supplied scope specifies a maximum of **3:00**, approximately one minute
for the app and two for narrated code. Rehearse on an already prepared device
with a temporary favourite/photo, avoid exposing credentials, and verify the
final recording and audio. Show real behavior; do not claim a failed action
passed. Do not reinstall or clear data to demonstrate restart persistence.

| Time | Show and explain in the student's own words |
| --- | --- |
| 0:00-0:10 | Login with an authorized test account; keep the password hidden. |
| 0:10-0:20 | Home or Explore feed; open a discovery's Details. |
| 0:20-0:35 | Add it to Favourites and show a personal note and camera/gallery photo. |
| 0:35-1:00 | Restart Orbit normally, open Favourites and show the saved discovery and personal content. |
| 1:00-1:20 | Show `src/navigation/AppNavigator.tsx` and `src/navigation/types.ts`; explain auth/main navigation and ID/source route parameters. |
| 1:20-1:40 | Show `src/app/store.ts` and `src/app/slices/favoritesSlice.ts`; explain Redux state and RTK Query. |
| 1:40-2:00 | Show `src/services/api/nasaApi.ts` and `src/services/api/spaceflightNewsApi.ts`; explain the two API integrations. |
| 2:00-2:20 | Show `src/services/storage/keychainService.ts` and `src/services/storage/asyncStorageService.ts`; explain sensitive tokens versus non-sensitive favourites. |
| 2:20-2:40 | Show `src/components/NoteEditor.tsx`, `src/components/PhotoAttachmentButton.tsx` and `src/services/storage/photoStorage.ts`; explain the assigned twist and persistence. |
| 2:40-3:00 | Show meaningful tests such as `__tests__/auth.test.ts` and `src/__tests__/redux/favoritesSlice.test.ts`; explain what they verify. |

Show Orbit AI only if time remains without displacing the required flow or
code. If shown, call it a limited offline demo, not live AI.

## Git and file review

At this review, `main` tracked `origin/main` and the local tracking ref showed
**17 commits ahead**; no fetch was performed, so remote state may have changed.
The configured origin is `https://github.com/thulaniu/Orbit-Space-Discovery.git`.
Nothing was staged. The outgoing commits, newest first:

```text
a5a4c55 211d13a 7e7e17c 55b6e4a 367e834 f97439d eda4750 b58af10 7dbf4cc
69a5e9c b95f66a a0fa178 e9da3a8 0913f95 143c48a 493bc49 4162ae8
```

The existing [readiness report](FINAL_SUBMISSION_READINESS_REPORT.md) lists
the 25 previously modified tracked files and untracked implementation,
tests, reports and screenshots. This review also modifies `README.md` and the
untracked `NATIVE_CRASH_INVESTIGATION_REPORT.md`, creates this checklist, and
replays the existing local `.tsupgrader/` validation result. Recheck
`git status --short` and `git diff` before staging; the readiness report's
file inventory predates these two reports.

- `.tsupgrader/` is untracked local validation output containing machine paths;
  it is not required submission material. Review rather than automatically add.
- `orbit-screenshot.png` is a tracked, almost blank older capture already in
  outgoing history, not useful screenshot evidence. Removing it in a later
  commit would not remove it from existing history; no removal was performed.
- `HOW_TO_RUN_AND_TEST.md`, `TESTING_QUICK_START.md`,
  `TESTING_GUIDE_SUMMARY.txt`, `MILESTONE_2_AUDIT.md`,
  `FINAL_INTEGRATION_AUDIT_IN_PROGRESS.md` and
  `DOCUMENTATION_MANIFEST.txt` contain machine-specific paths. Review before
  publication and use portable instructions where appropriate.
- Older tracked reports including `FINAL_SUMMARY.md`,
  `SUBMISSION_READINESS_REPORT.md` and `FINAL_INTEGRATION_AUDIT_COMPLETE.md`
  claim readiness or 100% compliance. They are historical and conflict with
  current evidence; do not rely on them as the final status.
- `.env`, `android/local.properties`, `node_modules/` and Android build
  outputs are ignored. Do not add keys, tokens, private signing files, local
  configuration or generated build artifacts. Historical DummyJSON demo
  values were previously identified as public test credentials, not confirmed
  real secrets; review the history before pushing. If any real credential is
  found exposed, rotate it.

## Automated checks

The standalone validation replay on December 13 passed TypeScript, ESLint,
23 Jest suites (139 tests), and the Android debug build. The plan ran Jest
twice and all five assertions passed. The latest validation results are
recorded locally in
[standalone-result.json](.tsupgrader/runtime-validation/standalone-result.json).
Automated results do not replace the manual checks or prove crash resolution.
