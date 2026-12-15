# Native crash investigation

## Conclusion

The root cause is **not established**, and the crash is **not verified fixed**.
The leading hypothesis is instability in the Android emulator/runtime
environment: two unrelated Android processes crashed at the exact same ART
instruction as the Orbit SIGSEGV. This is strong circumstantial evidence, not
proof that ART itself is defective or that an Orbit native dependency cannot
contribute. No application or dependency changes were made, and no speculative
regression test was added.

## Original report and device evidence

[FINAL_UI_QA_REPORT.md](FINAL_UI_QA_REPORT.md) records a SIGSEGV during an app
restart on a thread labelled `newsapi.net/...`, followed by a successful launch.
It did not record the PID, timestamp, visible screen, preceding interactions,
or whether a particular request had completed.

The existing emulator's crash buffer and `/data/tombstones/tombstone_12`
contain a matching crash, although the earlier report lacks enough identifiers
to prove it is the same individual occurrence:

- Device timestamp: `2026-12-12 20:22:50.477935503+0530`.
- Process `com.orbit`, PID 15753, thread 15843 `newsapi.net/...`; process
  uptime eight seconds.
- Android 15, x86_64, 16 KiB pages; fingerprint
  `google/sdk_gphone16k_x86_64/emu64xa16k:15/AE3A.240806.041/12890756:user/dev-keys`.
- `SIGSEGV`, `SEGV_MAPERR`, address `0x10`, reported as a null-pointer
  dereference.
- Selected symbolized native frames:

  ```text
  #00 libart.so art::mirror::Class::FindClassMethod+3876   pc 00000000008551c4
  #01 libart.so art::ClassLinker::FindResolvedMethod+72     pc 00000000005b1638
  #02 libart.so art::ClassLinker::ResolveMethod+479         pc 00000000005c8f4f
  #03 libart.so NterpGetMethod+1209
  #06 okhttp3.internal.connection.RealCall$AsyncCall.run
  ```

The ART build ID was `e4a3c6c284a8b17d09fd84d661cf181b`. The thread
name and OkHttp frame are consistent with network activity, but neither proves
that a Spaceflight News response, a particular image, or any screen caused the
crash. The retained main log did not provide the missing preceding sequence.
Home and Explore can both request Spaceflight News data; the actual visible
screen at the crash is unknown.

## Comparison with other crashes

On the same emulator, `tombstone_01` (Google Search, December 10, 10:27) and
`tombstone_02` (`system_server`, December 10, 10:33) show SIGSEGV at address
`0x10`, the same ART build ID and the same first three instruction offsets
as the matching Orbit crash. These processes are independent of Orbit; this
comparison weighs against attributing the fault solely to Orbit's news feed.

Other events must not be conflated with that SIGSEGV:

- `tombstone_06`: another Orbit SIGSEGV on December 10, after 13 seconds, in
  ART `FindMethodToCall` on an Okio/network thread. Its instruction and
  trigger differ; a shared cause is unproven.
- `tombstone_13`: Orbit SIGABRT on December 13 at 02:35, after 22,295 seconds,
  in ART's Profile Saver. Its assertion was
  `copied_methods_start <= methods->size()` for Fresco's `MultiUriHelper`.
  The class named by the assertion does not establish that Fresco caused it.
  `tombstone_11` shows the same Profile Saver assertion and instruction in
  Google Play services for a different class. The relationship to the SIGSEGV
  remains unproven.
- The earlier camera/activity-restoration `ScreenFragment` Java exception was
  a different failure. The existing `RNScreensFragmentFactory` addresses that
  exception, not the SIGSEGV; interrupted camera recovery remains unverified.

Tombstones are device-managed and may be rotated. They can contain sensitive
memory and should not be published without review. The excerpts above omit
memory dumps and account data.

## Code and configuration inspection

- Home starts NASA APOD and Spaceflight News RTK Query requests; Explore uses
  the same news API for paginated data. Discovery cards render remote images
  with React Native `Image`. No specific request or image is identified in
  the crash stack.
- `MainActivity` installs the screens fragment factory before `super.onCreate`;
  `MainApplication` uses the React Native host and registers the existing
  photo-picker package. The picker removes its listener on invalidation. The
  available trace does not implicate these lifecycle paths.
- Resolved debug runtime: React Native 0.88.2, React 19.3.0,
  react-native-screens 4.31.0, OkHttp 4.9.2 and Fresco 3.7.0. Hermes and the
  New Architecture are enabled. These facts alone do not identify a faulty
  dependency or establish memory corruption.

Disabling JIT, changing architecture flags, changing image rendering or
upgrading native dependencies without a reproducible cause would be
speculative and could mask the issue or introduce regressions.

## Reproduction and verification

On the existing `emulator-5554`, with Metro responsive, Orbit was force-stopped
and launched five times, with an eight-second wait after each launch. All five
had a live Orbit PID and resumed Orbit activity at the check; no new entry
appeared in the crash buffer during the check. Home's "Today's Discovery" was
visible after the last launch. The test did not verify every screen or every
network response on every attempt, and five successful starts cannot rule out
an intermittent crash. No other emulator was started and no application data
was cleared. The installed debug app was not reinstalled for this check.

The existing standalone validation plan was replayed against the current
worktree:

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npm run lint` | Pass |
| `npm test -- --runInBand` | Pass: 23 suites, 139 tests; the plan ran Jest twice |
| `cd android && ./gradlew assembleDebug` | Pass; existing Gradle/KSP compatibility and deprecation warnings remain |
| `git diff --check` | Pass for tracked changes |

The build was not installed or used to establish native crash resolution.
Detailed standalone output is in
[standalone-result.json](.tsupgrader/runtime-validation/standalone-result.json).

## Remaining work

1. Reproduce with an exact time, actions, screen, app/build version, relevant
   logcat and matching symbolized tombstone; keep sensitive logs private.
2. Compare the same workflow on a physical Android device and, separately, a
   healthy updated emulator/system image without wiping the current device.
   Record ABI and page size; do not infer a 16 KiB-specific bug from one image.
3. If reproducible, isolate runtime/image versus app build and native
   dependencies before selecting a targeted fix and an appropriate regression
   test. Retest the separate activity-restoration case as its own scenario.

Until the crash is understood or sufficiently isolated with further evidence,
native stability remains a submission risk. Existing manual testing and
submission blockers in [FINAL_SUBMISSION_READINESS_REPORT.md](FINAL_SUBMISSION_READINESS_REPORT.md)
also remain open. No changes were committed or pushed.

## Subsequent manual verification: another SIGSEGV

On December 13 at `11:32:58.640292446+0530`, Orbit process 26111 exited
during an Explore manual test. The test had opened a search result, observed
a Details loading/error state, pressed retry and returned to Explore; the
exit occurred around the subsequent clear-search/Home-tap sequence. The
exact action responsible is not established.

The emulator recorded `/data/tombstones/tombstone_15`: Android 15, x86_64,
16 KiB pages, process uptime 518 seconds, main thread 26111, `SIGSEGV`
`SEGV_MAPERR` at `0x1698`. Its top frames are repeated
`android.view.ViewGroup.resolveLayoutParams` entries in the Dalvik JIT code
cache. This is a different stack from the earlier networking-thread crash;
whether they share a cause is unknown. A single subsequent launch returned to
Home; that does not establish a fix. Do not publish the full tombstone without
reviewing it for sensitive memory.
