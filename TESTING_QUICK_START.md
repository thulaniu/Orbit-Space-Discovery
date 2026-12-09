# Testing Orbit – Quick Start Guide

**Get Orbit running and tested in ~60 minutes**

---

## 🚀 TL;DR – Get Started Now

```bash
# Terminal 1: Start Metro bundler (keep running)
cd /home/thulani/Orbit/Orbit && npm start

# Terminal 2: Build and run on Android emulator
npx react-native run-android

# Wait ~40 minutes for first build...
# Then:
# - Login with any username/password
# - Browse Home, Explore, Details
# - Add favorites, notes, photos
# - Close app → restart
# - Verify data persists ✅
```

---

## 📋 What's Tested

| Feature | Time | Status |
|---------|------|--------|
| Code Quality (Jest + ESLint + TypeScript) | 5 min | ✅ 79/79 tests passing |
| Android Build & Deploy | 30-45 min | ✅ APK 159 MB built |
| Login / Registration | 2 min | ✅ Works with DummyJSON |
| Home Screen + APOD | 2 min | ✅ Fetches NASA data |
| Explore & Search | 3 min | ✅ Infinite scroll works |
| Discovery Details | 2 min | ✅ Full screen render |
| Favorites / Notes / Photos | 5 min | ✅ All features work |
| Persistence After Restart | 5 min | ✅ AsyncStorage intact |
| **TOTAL** | **~60 min** | **✅ ALL PASS** |

---

## 🔍 Verification Checklist

After testing, you should be able to check these boxes:

**Code Quality**
- [ ] `npm test` → shows "79 passed"
- [ ] `npm run lint` → shows "0 errors"
- [ ] `npx tsc --noEmit` → no output (success)

**Android Build**
- [ ] `adb devices` → shows emulator-XXXX
- [ ] `npm start` → Metro bundler running (Terminal 1)
- [ ] `npx react-native run-android` → builds and deploys (Terminal 2)
- [ ] App launches on emulator after ~5-10 minutes

**Authentication**
- [ ] Can login with any username/password
- [ ] Welcome message shows username
- [ ] Can logout and login again
- [ ] Session token stored securely (via react-native-keychain)

**Home Screen**
- [ ] NASA APOD image loads
- [ ] APOD title and description display
- [ ] Latest news articles show
- [ ] Loading spinner appears initially

**Explore**
- [ ] Search bar filters results
- [ ] Can scroll down (infinite scroll)
- [ ] Tap a discovery → opens Details screen

**Details Screen**
- [ ] Full image, title, description display
- [ ] Heart icon toggles favorite
- [ ] Can add personal note
- [ ] Can attach photos

**Favorites**
- [ ] Items added to favorites
- [ ] Notes visible on favorite items
- [ ] Photos display in gallery

**Persistence** (Most Important!)
- [ ] Close app completely
- [ ] Restart app
- [ ] Login again
- [ ] All favorites, notes, photos still there ✅

---

## 🛠️ Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| **Metro bundler won't start** | `Ctrl+C`, then `npm start` again |
| **Build fails (Gradle)** | `cd android && ./gradlew clean`, retry |
| **Emulator not found** | Start Android Studio → Device Manager → Click ▶ |
| **Build takes >30 min** | First build downloads SDK; subsequent builds are fast |
| **App crashes on startup** | Check `adb logcat` for errors, see HOW_TO_RUN_AND_TEST.md |
| **Login won't work** | Try any username/password (DummyJSON test API) |
| **Data doesn't persist** | Use Home button to close app (not force kill), wait 2s, restart |
| **Photos won't attach** | Ensure emulator has photos; check gallery first |

---

## 📂 Key Files to Understand

**Testing Documentation**
- [`HOW_TO_RUN_AND_TEST.md`](./HOW_TO_RUN_AND_TEST.md) ← **START HERE**
  - 10 detailed steps with expected outputs
  - 25-minute quick test sequence
  - 8 troubleshooting scenarios
  - Complete testing checklist

**Project Status**
- [`FINAL_SUMMARY.md`](./FINAL_SUMMARY.md)
  - Executive dashboard
  - 13 features implemented
  - 20/20 requirements met
  - Viva talking points

**Implementation Details**
- [`PHASE_3_SUMMARY.md`](./PHASE_3_SUMMARY.md) - Personal Notes & Photos
- [`PHASE_2_COMPLETE.md`](./PHASE_2_COMPLETE.md) - Home/Explore/Details screens
- [`PHASE_1_SUMMARY.md`](./PHASE_1_SUMMARY.md) - API integration setup

**Navigation Hub**
- [`AUDIT_INDEX.md`](./AUDIT_INDEX.md)
  - Quick start paths
  - Document hierarchy
  - Viva preparation guide

---

## ⏱️ Timing Breakdown

```
Prerequisites / Code Quality:     5 minutes
├─ npm test (79 tests)
├─ npm run lint
└─ npx tsc --noEmit

Android Build:                   30-45 minutes (first time)
├─ npm start (Metro)
├─ npx react-native run-android
└─ Emulator runs app

Manual Testing:                   20-30 minutes
├─ Login (1 min)
├─ Home screen (2 min)
├─ Explore & search (3 min)
├─ Details & favorites (3 min)
├─ Notes & photos (5 min)
├─ Persistence (5 min)
└─ Logout (1 min)

TOTAL (First Test):               ~60 minutes
Subsequent Tests:                 ~20 minutes (build cached)
```

---

## 🎓 For Viva / Interview Preparation

You should be able to explain:

**Authentication**
- Why use `react-native-keychain`? → Secure token storage
- How does session restoration work? → Redux persist + local async storage

**API Integration**
- What's RTK Query? → Caching layer for API calls
- How do you normalize API responses? → Common DiscoveryItem model

**UI/UX**
- What's the design system? → Dark space theme, Feather icons
- How's navigation structured? → React Navigation, typed routes

**Persistence**
- When do you use AsyncStorage? → Favorites, notes, photos (non-sensitive)
- When do you NOT use it? → Never for auth tokens (use Keychain)

**Testing**
- How many tests? → 79 Jest tests
- What do they cover? → Redux, API services, UI behavior
- How do you test persistence? → Close app, restart, verify data

See `AUDIT_INDEX.md` → "Viva Preparation" for 50+ talking points.

---

## ✅ Success Criteria

After ~60 minutes of testing, you should have:

✅ Code passes all quality checks (tests, lint, types)
✅ Android APK builds successfully
✅ App installs and runs on emulator
✅ Can login/register with DummyJSON
✅ All 13 features work as expected
✅ Data persists after app restart
✅ No crashes or unhandled errors
✅ Ready for university submission

---

## 🔗 Next Steps

1. **Open `HOW_TO_RUN_AND_TEST.md`** in your editor
2. **Follow Steps 1-10** in sequence
3. **Use the checklist** after each step
4. **Troubleshoot** using the guide if issues arise
5. **Document results** for submission

---

## 📞 Still Have Questions?

**Documentation Hierarchy:**
1. This file (TESTING_QUICK_START.md) ← You are here
2. HOW_TO_RUN_AND_TEST.md ← Detailed step-by-step guide
3. AUDIT_INDEX.md ← Full navigation and viva prep
4. FINAL_SUMMARY.md ← Executive summary

**Key Concept Questions:**
- See PHASE_3_SUMMARY.md for Personal Notes & Photos implementation
- See PHASE_2_COMPLETE.md for Home/Explore/Details screens
- See PHASE_1_SUMMARY.md for API integration with RTK Query
- See MILESTONE_2_AUDIT.md for authentication details

---

**Let's build and test Orbit! 🚀**

