# How to Run & Test Orbit Yourself

**Discover Beyond Our World – React Native TypeScript App**

This guide walks you through building, running, and testing the Orbit application on your local Android emulator.

---

## ⏱️ Time Estimates

- **Code Quality Verification**: 5 minutes
- **Android Build**: 30-45 minutes (first time), 5-10 minutes (subsequent builds)
- **Manual Testing**: 20-30 minutes
- **Total**: ~60 minutes (first time)

---

## STEP 1: Quick Code Quality Verification (5 minutes)

Before building the Android app, verify that all code is clean.

### 1.1 Navigate to project directory:
```bash
cd /home/thulani/Orbit/Orbit
```

### 1.2 Run all 79 Jest tests:
```bash
npm test
```

**Expected output:**
```
PASS  src/__tests__/features/notes.test.ts
PASS  src/__tests__/features/photos.test.ts
PASS  src/__tests__/redux/favoritesSlice.test.ts
... (many more)

Test Suites: 1 passed, 1 total
Tests:       79 passed, 79 total
Snapshots:   0 total
Time:        5.234 s
```

✅ **If you see "79 passed"**, all tests pass!

### 1.3 Run ESLint (check code style):
```bash
npm run lint
```

**Expected output:**
```
✅ No files reported linting issues
```

✅ **If you see no errors**, linting is clean!

### 1.4 Run TypeScript compiler (check for type errors):
```bash
npx tsc --noEmit
```

**Expected output:**
```
(No output = success)
```

✅ **If no output or error messages**, TypeScript is clean!

---

## STEP 2: Build Android App (30-45 minutes)

This compiles React Native code to an Android APK and installs it on the emulator.

### 2.1 Ensure Android emulator is running:
```bash
adb devices
```

**Expected output:**
```
List of attached devices
emulator-5554          device
```

**⚠️ If no emulator listed:**
1. Open Android Studio
2. Click "Device Manager" (phone icon on right panel)
3. Select a device (e.g., Pixel_7)
4. Click the green ▶ play button to start it
5. Wait 30-60 seconds for emulator to fully boot
6. Run `adb devices` again

### 2.2 Start Metro bundler (in Terminal 1):

**⚠️ If port 8081 is already in use (Docker, other services):**
Check which ports are free:
```bash
sudo lsof -i :8081
```

If port 8081 is in use, use a different port (e.g., 8088):
```bash
npm start -- --port 8088
```

If port 8081 is free, use the default:
```bash
npm start
```

**Expected output:**
```
► Metro Bundler has started...
│ Welcome to Metro!
│ Fast - Scalable - Integrated
│ To reload the app press r
│ To abort the bundle press q
│ Inspector available at http://localhost:8081/debugger-ui
│ (or http://localhost:8088/debugger-ui if using port 8088)
```

✅ **Keep this terminal open** - don't close it!
✅ **Note the port used** - you'll need it if troubleshooting connection issues

### 2.3 Build and install on emulator (in Terminal 2):
```bash
npx react-native run-android
```

**After build completes, configure adb for custom Metro port:**
```bash
# If using custom port (e.g., 8088), configure adb reverse
/home/thulani/Android/Sdk/platform-tools/adb reverse tcp:8088 tcp:8088

# Then reload the app (press R twice in emulator, or restart it)
/home/thulani/Android/Sdk/platform-tools/adb shell am force-stop com.orbit
/home/thulani/Android/Sdk/platform-tools/adb shell am start -n com.orbit/.MainActivity
```

**What happens:**
1. Downloads Android SDK components (if first time)
2. Compiles TypeScript → JavaScript
3. Builds Android APK (159 MB)
4. Installs APK on emulator
5. Launches the app

**Expected output (sample):**
```
info Installing the app...
info Launching the app on emulator...

com.orbit/app-debug.apk successfully installed

Starting the app...
```

⏱️ This takes **10-15 minutes on first build** (SDK downloads), then **2-5 minutes** on subsequent builds.

### 2.4 Watch emulator for successful launch:

✅ **Success indicators:**
- App logo appears
- Welcome or Login screen loads
- No red error screens or crashes
- App responds to taps

❌ **If app crashes:**
- See "Troubleshooting" section below
- Common causes: Metro bundler not running, old cache

---

## STEP 3: Test Login Functionality (5 minutes)

You'll see the Login screen on the emulator.

### Option A: Register a new account
1. Tap **"Don't have an account? Register"**
2. Fill in:
   - **Username**: test_user_123
   - **Email**: test@example.com
   - **Password**: password123
3. Tap **"Register"**

Expected: Account created, redirected to login

### Option B: Login with test credentials
1. Enter:
   - **Username**: testuser
   - **Password**: password123
2. Tap **"Login"**

Expected:
- Loading spinner appears
- Redirected to Home screen
- Welcome message shows username

✅ **If you see Home screen**, authentication works!

---

## STEP 4: Test Home Screen (5 minutes)

The Home screen displays:
- Personalized welcome message
- NASA APOD (featured astronomy picture)
- Latest space news articles

### What to verify:

✅ **Welcome message**
- Look for text like "Welcome, Test User!"
- Shows your logged-in username

✅ **NASA APOD**
- Large featured image visible
- Title and description of astronomy photo
- If loading, wait 2-3 seconds for API response

✅ **Latest news**
- Scroll down to see news articles
- Each article has title, image, source
- Shows publication date

✅ **Loading states**
- Loading spinner appears while fetching
- Data displays once loaded

✅ **Error handling**
- If no internet: "Failed to load" message (normal for testing)

---

## STEP 5: Test Explore & Search (5 minutes)

### 5.1 Navigate to Explore tab:
- Tap **"Explore"** at bottom of screen
- See search bar at top
- List of discovery items/news articles

### 5.2 Test search:
1. Tap search bar
2. Type **"Mars"**
3. Results filter to show "Mars" items
4. Clear search to show all items again

### 5.3 Test infinite scroll:
1. Scroll down to bottom of list
2. More items automatically load
3. Scroll back up smoothly

### 5.4 Test pull-to-refresh:
1. Swipe down from top of list
2. Refresh spinner appears
3. Data reloads from API

✅ **If search, pagination, and refresh work**, Explore works!

---

## STEP 6: Test Discovery Details (5 minutes)

### 6.1 Open details:
1. From Home or Explore tab, tap any discovery card
2. Details screen opens

### 6.2 Verify details display:
✅ Full image visible
✅ Title clearly shown
✅ Full description readable
✅ Source and publication date shown

### 6.3 Test Favorite button:
1. Look for **heart icon** ❤️
2. **Tap it** to add to favorites
3. Heart fills/changes color (now favorited)
4. **Tap again** to remove from favorites
5. Heart becomes outline (unfavorited)

✅ **If details display and favorites toggle work**, Details screen works!

---

## STEP 7: Test Favorites & Personal Notes (10 minutes)

### 7.1 Add items to favorites:
1. From any discovery card, tap **heart icon**
2. Item saved (heart becomes filled)
3. Repeat for 2-3 items

### 7.2 View Favorites tab:
1. Tap **"Favorites"** at bottom
2. See all your favorited items
3. Each shows title, image, description

### 7.3 Add personal note:
1. Tap a favorited item (open details)
2. Look for **"Add Note"** button
3. Tap it to open note editor
4. Type a note: *"This is a cool space image!"*
5. Note limit is 500 characters
6. Tap **"Save Note"**

Expected:
- Note saves
- Note text appears in details view
- Note persists when you close/reopen app

### 7.4 Edit the note:
1. Tap **"Edit Note"**
2. Change the text
3. Tap **"Save"**

Expected: Note updates without data loss

### 7.5 Delete the note:
1. Tap **"Delete Note"**
2. Confirm deletion

Expected: Note disappears from details view

✅ **If notes add/edit/delete work**, Personal Notes feature works!

---

## STEP 8: Test Photo Attachments (10 minutes)

### 8.1 Open photo gallery:
1. In details view of a favorited item
2. Look for **"Add Photos"** or **"Photo Gallery"** section
3. Tap to open image picker

### 8.2 Select photos:
1. Photo picker dialog appears
2. Select 1-2 photos from your device gallery
3. Photos appear in gallery below

### 8.3 Test photo preview:
1. Tap a photo thumbnail
2. Photo opens full-screen
3. Can swipe to view other photos in gallery

### 8.4 Remove photos:
1. Long-press a photo (or tap delete button if visible)
2. Photo disappears from gallery
3. Other data unaffected

Expected:
- Photos load quickly (from local device)
- Gallery updates immediately
- Photos persist when you close/reopen app

✅ **If photo selection, preview, and removal work**, Photo feature works!

---

## STEP 9: Test Persistence (Most Important - 10 minutes)

This verifies that your data survives after restarting the app.

### 9.1 Add test data:
1. Add **2-3 items** to favorites
2. Add **notes** to each item (make them different so you remember)
3. Attach **photos** to each item
4. Record what you added for verification

Example:
- Favorite 1: "Mars image" with note "Red planet facts", 1 photo
- Favorite 2: "Space station" with note "Orbiting Earth", 2 photos
- Favorite 3: "Moon close-up" with note "Night sky beauty", 1 photo

### 9.2 Close the app completely:
**Method 1 (Recommended):**
- Press device Home button
- App exits (session saved to Android Keystore)

**Method 2 (Force close):**
```bash
adb shell am force-stop com.orbit
```

### 9.3 Restart the app:
1. Tap app icon to launch again
2. App shows Login screen
3. Login again with same credentials

### 9.4 Verify persistence:
1. Tap **"Favorites"** tab
2. Check each item:
   - ✅ All 2-3 items still there?
   - ✅ Each has the note you added?
   - ✅ Photos still attached?

**If all data is there after restart:**
✅ **Persistence works perfectly!**

### 9.5 Test session restoration:
1. After login and app starts
2. Go to Home screen
3. Notice data loads **without loading spinner**
4. This is cached data from previous session

✅ **If quick load**, session restoration works!

---

## STEP 10: Test Logout (2 minutes)

### 10.1 Find logout button:
- Usually in settings/menu (three-dot menu)
- Look for "Account" or "Logout" option

### 10.2 Tap Logout:
Expected:
- App returns to Login screen
- Session cleared (behind the scenes)
- Favorites/notes still in storage (you can re-login to see them)

### 10.3 Login again:
1. Use same credentials
2. Login successfully
3. See all previous favorites/notes/photos

✅ **Logout and re-login work, session management verified!**

---

## Complete Manual Testing Checklist

After running all steps, verify these items:

### Authentication
- [ ] Registration works (new account creation)
- [ ] Login works (existing account)
- [ ] Login shows welcome message with username
- [ ] Logout clears session
- [ ] Can login again after logout

### Home Screen
- [ ] Welcome message displays
- [ ] NASA APOD image loads
- [ ] APOD title and description visible
- [ ] Latest news articles display
- [ ] Loading spinner appears while fetching
- [ ] Error message if no internet

### Explore & Search
- [ ] Explore tab shows list of discoveries
- [ ] Search bar filters results
- [ ] Infinite scroll loads more items
- [ ] Pull-to-refresh reloads data

### Discovery Details
- [ ] Clicking card opens details view
- [ ] Full image displays
- [ ] Title and description show
- [ ] Source and date information visible
- [ ] Heart icon toggles favorite state

### Favorites
- [ ] Favorites tab shows added items
- [ ] Items persist in list
- [ ] Can tap item to view details

### Personal Notes (Mandatory Twist)
- [ ] "Add Note" button available
- [ ] Note editor opens (modal or screen)
- [ ] Can type note (up to 500 chars)
- [ ] Note saves and displays
- [ ] Can edit existing note
- [ ] Can delete note
- [ ] Note persists after app restart

### Photo Attachments (Mandatory Twist)
- [ ] "Add Photos" button available
- [ ] Image picker dialog opens
- [ ] Can select photos from gallery
- [ ] Photos display in gallery/grid
- [ ] Can tap to preview photo full-screen
- [ ] Can remove individual photos
- [ ] Photos persist after app restart

### Persistence & Restart
- [ ] All favorites still there after restart
- [ ] All notes still there after restart
- [ ] All photos still there after restart
- [ ] Login token still valid after restart
- [ ] Data loads quickly (cached)

### UI/UX
- [ ] Dark theme applied throughout
- [ ] Colors: dark background (#080D1B), purple/cyan accents
- [ ] No crashes or errors
- [ ] Touch targets are easily tappable
- [ ] Smooth scrolling and animations
- [ ] Error messages are clear

---

## Troubleshooting

### Problem: "npm test" fails

**Solution:**
```bash
npm install
npm test
```

### Problem: "npm run lint" shows errors

**Solution:**
These should all be fixed (audit already done).
```bash
npm run lint
```

If still seeing errors, check: `FINAL_INTEGRATION_AUDIT_COMPLETE.md`

### Problem: Metro bundler port 8081 already in use

**Solution:**
Check if port is in use:
```bash
sudo lsof -i :8081
```

If port 8081 is in use (e.g., by Docker):
```bash
# Terminal 1: Use a different port (e.g., 8088)
npm start -- --port 8088

# Terminal 2: Build and run normally
npx react-native run-android
```

React Native automatically detects the custom port. All features work identically.

**After running on custom port, you must configure adb to reverse the port:**
```bash
# Configure port reverse (replace 8088 with your custom port)
/home/thulani/Android/Sdk/platform-tools/adb reverse tcp:8088 tcp:8088

# Reload the app - press R twice in emulator
# OR restart the app:
/home/thulani/Android/Sdk/platform-tools/adb shell am force-stop com.orbit
/home/thulani/Android/Sdk/platform-tools/adb shell am start -n com.orbit/.MainActivity
```

If you want to free port 8081:
```bash
docker stop $(docker ps -q)   # Stop all Docker containers
npm start                      # Uses default port 8081
```

### Problem: "Unable to load script" error on emulator

**Solution:**
This happens when the emulator can't connect to Metro on the custom port.

1. Verify Metro is running:
   ```bash
   lsof -i :8088
   ```

2. Configure adb port reverse:
   ```bash
   /home/thulani/Android/Sdk/platform-tools/adb reverse tcp:8088 tcp:8088
   ```

3. Reload the app:
   ```bash
   # Option A: Press R twice in emulator terminal (fastest)
   # Option B: Restart the app
   /home/thulani/Android/Sdk/platform-tools/adb shell am force-stop com.orbit
   /home/thulani/Android/Sdk/platform-tools/adb shell am start -n com.orbit/.MainActivity
   ```

The app should now load and show the Orbit home screen.

### Problem: Android build fails

**Solution:**
```bash
cd android && ./gradlew clean
npx react-native run-android
```

Takes longer first time (downloads SDK components).

### Problem: Emulator not found

**Solution:**
```bash
adb devices
```

If emulator-XXXX not shown:
1. Open Android Studio
2. Click "Device Manager" (phone icon)
3. Select device → Click play button ▶
4. Wait 30-60 seconds
5. Try `npx react-native run-android` again

### Problem: App crashes on startup

**Solution:**
```bash
# Check logcat for errors
adb logcat | grep -i react

# Then fix:
cd android && ./gradlew clean
npm start                           # Terminal 1
npx react-native run-android        # Terminal 2
```

### Problem: Login fails / "Invalid credentials"

**Solution:**
DummyJSON is a test API - any username/password works. For testing, use:
- **Username**: testuser
- **Password**: password123

Or register a new account.

### Problem: Data doesn't persist after restart

**Solution:**
1. Make sure you close app properly (Home button, not force kill)
2. Give app 2 seconds to save to AsyncStorage
3. Restart and verify again
4. See `FINAL_INTEGRATION_AUDIT_COMPLETE.md` for known issues

### Problem: Photos don't attach

**Solution:**
1. Check if device has photos in gallery
2. Grant permissions if prompted
3. Try selecting 1 photo first (not multiple)
4. See `PHASE_3_SUMMARY.md` for photo picker details

### Problem: "Metro bundler not responding"

**Solution:**
```bash
# Press Ctrl+C in Metro terminal
npm start
# Wait for "Metro Bundler has started"
# Then try building again
```

---

## Quick Test Sequence (25 minutes)

If you only have 25 minutes:

```bash
# 1. Code quality (5 min)
npm test && npm run lint && npx tsc --noEmit

# 2. Build (10 min)
# Terminal 1:
npm start

# Terminal 2:
npx react-native run-android

# 3. Manual test (10 min)
# - Login
# - View Home screen
# - Add 1 favorite
# - Add a note to it
# - Add a photo to it
# - Close app completely
# - Restart app
# - Verify all data still there
```

**Result**: You'll know the app is working! ✅

---

## Command Reference

### Code Quality Checks
```bash
npm test                  # Run 79 automated tests
npm run lint             # Check code style
npx tsc --noEmit         # Check TypeScript types
npm run build            # Full build check
```

### Android Build & Run
```bash
npm start                # Start Metro bundler (terminal 1)
npx react-native run-android  # Build and run on emulator (terminal 2)
```

### Emulator Management
```bash
adb devices              # List emulators/devices
adb logcat              # View app logs (troubleshooting)
adb shell am force-stop com.orbit  # Force kill app (for restart testing)
```

---

## Documentation Reference

For more information:

- **Code Quality & Build Details**: See `FINAL_INTEGRATION_AUDIT_COMPLETE.md`
- **Detailed Manual Testing Procedures**: See `MANUAL_TESTING_SCRIPT.md` (all 13 user journeys)
- **Feature Implementation Details**: See `PHASE_3_SUMMARY.md` (personal notes & photos)
- **Troubleshooting & Support**: See `DOCUMENTATION_MANIFEST.txt`

---

## Key Files to Know

**Source Code:**
- `src/services/storage/keychainService.ts` - Secure token storage
- `src/app/slices/favoritesSlice.ts` - Redux state for favorites/notes/photos
- `src/components/NoteEditor.tsx` - Personal note editor
- `src/components/PhotoGallery.tsx` - Photo gallery and management
- `src/features/auth/LoginScreen.tsx` - Login screen

**Tests:**
- `src/__tests__/features/notes.test.ts` - 12 note tests
- `src/__tests__/features/photos.test.ts` - 12 photo tests
- `src/__tests__/redux/favoritesSlice.test.ts` - Redux tests

---

## Success Criteria

You've successfully tested Orbit when:

✅ All 79 tests pass
✅ No TypeScript or ESLint errors
✅ App builds and installs on emulator
✅ Login works
✅ Home screen shows APOD and news
✅ Favorites add/remove works
✅ Personal notes add/edit/delete works
✅ Photos can be attached and removed
✅ All data persists after app restart
✅ Logout works and can re-login

---

## Next Steps

1. **For Submission**: Read `FINAL_SUMMARY.md` and `SUBMISSION_READINESS_REPORT.md`
2. **For Viva**: Read `PHASE_3_SUMMARY.md` and practice explaining the 5 key topics
3. **For Detailed Testing**: Follow `MANUAL_TESTING_SCRIPT.md` (13 complete user journeys)

---

**You're ready to test Orbit!** 🚀

Start with Step 1 (5 minutes) to verify code quality, then proceed to Step 2 to build the Android app.

