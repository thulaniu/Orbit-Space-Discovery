# Milestone 5, Phase 5.4: Submission Blockers

## Result

Camera capture was implemented and exercised on the existing Android
emulator. The required [AI usage document](AI_USAGE.md) now records the
student-provided correction and review. All requested automated checks pass.
Submission is **not yet recommended**: history review, device permission
testing, other assignment gaps and final student review remain.

## Historical demo credentials

The known values are publicly available DummyJSON sample-account credentials,
not identified as a private personal account. No confirmed real credential
exposure was found. If a real credential is subsequently found in a commit,
rotate or revoke it promptly; removing it from current files would not undo
the exposure. Never publish a real credential in this report.

The scan examined snapshots of all 102 commits reachable from local refs for
the previously identified demo usernames and passwords. The following **17
commits on `main`** each contain at least one matching username and password
in their snapshot; they are also the 17 commits ahead of `origin/main`:

`4162ae805e`, `493bc49d6c`, `143c48a65b`, `0913f95275`, `e9da3a81ae`,
`a0fa178834`, `b95f66a205`, `69a5e9cb68`, `7dbf4cc083`, `b58af105da`,
`eda4750c41`, `f97439dbb5`, `367e834efa`, `55b6e4a3f0`, `7e7e17c99f`,
`211d13a95c`, `a5a4c55c80`.

These are snapshot matches, not a claim that each commit introduced the
values. Historical locations include application authentication files, a
test file and testing/milestone documentation, as detailed in
[Phase 5.3](MILESTONE_5_PHASE_3_REPORT.md).

Another 70 locally reachable agent-checkpoint commits, not on `main`, contain
at least a matching username or password in their snapshots:

`0180a6e05a`, `0dfe029b4a`, `0e604567ef`, `1104690e8b`, `14dbbc85a9`, `165f5871a6`, `193e1042d9`,
`19ebb17238`, `1ba6e2c786`, `1fbb0d778a`, `26fd0097a8`, `2c29cfd7cc`, `2e00a825ad`, `2efc36da67`,
`3396aae63c`, `353fd86e38`, `3fbc23e7ff`, `3fc7acbb9b`, `40cef8180d`, `434693d791`, `44fecbcd50`,
`4b382a2c9a`, `4bf515361f`, `552454f00e`, `576bae26d0`, `5d20554f03`, `5dca0305e2`, `5f57253826`,
`6677631b03`, `66c6368499`, `6e26ec565b`, `737a4aa8ea`, `75857535c0`, `794a2dfd6b`, `7e5bcbd2b9`,
`816db28233`, `81e3da4999`, `94b5d09db2`, `97fa8a58c0`, `9a5e518d77`, `a2214bd4a7`, `a49bf82afb`,
`a60aea109e`, `a9d3ee5b99`, `ac8d954f25`, `b286428c90`, `b5c0add8eb`, `b68773ea85`, `b76bdd60e9`,
`bd9b9af9f8`, `beb5dc971e`, `c7866623e1`, `cc5b75caba`, `cf47e71347`, `d037c69ba5`, `d1b1020860`,
`d40e825590`, `d4ac62858c`, `d716cf2922`, `e3ca619a6e`, `e525e662ab`, `e612965b71`, `e63d3b22a9`,
`e8c8afca17`, `e8eb2dc49b`, `ec9939b73f`, `ed2047dc4e`, `f02659faf3`, `fc6d344b28`, `fde2e6bda9`.

Ten-character prefixes are unique within the matched set. The scan is
pattern-based, skips binary and large blobs, and does not prove that other
secrets are absent. A separate scan of 49 current production text files found
no known demo values, common secret-format matches or literal password/token
assignments. `.env` is ignored, but a NASA key embedded in the mobile bundle
is not secret. The earlier audit also found no common secret-format or local
environment-secret matches in reachable history.

No history was rewritten, no commits were created and no push was made.
The repository was already public. The user must decide separately whether
history remediation is appropriate; no force-push is authorized.

## Camera and permissions

The supplied assignment scope, section 7, says “camera/gallery photo” and
requires granted and denied permission handling. The slash does not explicitly
settle whether either source alone is sufficient, so both sources are
supported conservatively.

The existing `react-native-image-picker` now offers **Take Photo** and
**Choose from Gallery**. Camera images, like selected images, are copied to
app-private durable storage before attachment. Gallery's Android fallback
remains in place. A camera usage description was added for iOS; iOS capture
was not tested.

On the existing Pixel 7 Android 15 emulator, the camera application opened,
captured its simulated scene, returned the image, and Orbit displayed the
attached image and full-screen preview. The temporary favourite and its
photo were removed afterward. The system camera already had camera permission;
the picker documentation says Android does not need Orbit to request CAMERA
permission when using the external camera app. No permission prompt or
manual denied-permission scenario was exercised. A Jest test simulates a
picker permission error and checks that Orbit displays an error without
attaching a photo. Test denial and capture on a physical Android device and
verify persistence after restart before submission.

The first attempt exposed an Android activity-restoration crash after the
low-memory killer terminated Orbit while the external camera was foreground.
`MainActivity` now installs the fragment factory recommended by the installed
`react-native-screens` documentation. The build passed and the subsequent
capture succeeded, but forced process death and recovery of an interrupted
capture were not retested; the interrupted image was not verified as
attached. The earlier intermittent native crash remains a separate issue.

## AI documentation

The assignment explicitly requires `AI_USAGE.md` and a genuine correction.
The [document](AI_USAGE.md) describes observable assistance and attributes
the authentication correction, personal review, testing and decisions to the
student's own account. The student should review its accuracy and understand
the submitted code before submission.

## Verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed |
| `npm run lint` | Passed without warnings |
| `npm test -- --runInBand` | Passed: 20 suites, 130 tests |
| `cd android && ./gradlew assembleDebug` | Passed; Gradle reports deprecation warnings |
| `git diff --check` | Passed |

The first lint run warned about two callback expressions; those were corrected
before the final run. Automated permission-error tests do not establish device
permission behaviour. The standalone validation plan also passed all five
assertions; its local result is
`.tsupgrader/runtime-validation/standalone-result.json`.

## Files changed in this phase

- `src/components/PhotoAttachmentButton.tsx`: source choice, camera capture
  and permission-error message.
- `src/__tests__/components/PersonalDetails.test.tsx`: camera and denial
  regression tests; adapted existing gallery tests.
- `android/app/src/main/java/com/orbit/MainActivity.kt`: documented fragment
  restoration configuration.
- `ios/Orbit/Info.plist`: camera usage description.
- `README.md`: camera/gallery feature and testing instructions.
- `AI_USAGE.md` and `MILESTONE_5_PHASE_4_REPORT.md`: requested documentation.

Earlier worktree changes and screenshots were preserved.

## Remaining work

- Decide how to handle demo values in history and review other historical
  material before approving a push. Current work is uncommitted.
- Manually test permission denial, a physical camera, restart persistence,
  interrupted capture and full regression; iOS is untested.
- Complete remaining requirements identified in
  [FINAL_UI_QA_REPORT.md](FINAL_UI_QA_REPORT.md), including Orbit AI,
  expired-session handling, student-written decisions and the demo.
- Investigate the previously observed intermittent native crash and review
  dependency advisories and screenshot image rights.
