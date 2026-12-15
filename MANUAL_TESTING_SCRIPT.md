Historical demo credentials below are placeholders; use current DummyJSON sample accounts.

# Orbit Manual Testing Script

**Platform**: Android (Pixel_7 Emulator)
**Purpose**: Verify all 13 user journeys end-to-end
**Prerequisites**: Android build successful, app installed on emulator

## Test Setup

1. Ensure emulator is running: `adb devices` should show connected device
2. Install built APK: Done automatically by `npx react-native run-android`
3. Launch Orbit app on emulator
4. Verify App loads to Login screen

## Test Journeys

### Journey 1: Registration ✅
**Steps**:
1. Tap "Don't have account? Register" link
2. Enter: username="[test username]", email="test@example.com", password="[test password]"
3. Tap "Register"
4. Verify success message
5. Verify redirect to Login screen
6. Note that the simulated account cannot be used to log in

**Expected**: Simulated registration is explained; proceed to Login with an
existing DummyJSON sample account.

---

### Journey 2: Login with Valid Credentials ✅
**Steps**:
1. Select a current DummyJSON sample account using **Show Test Users**, or
   manually enter a valid sample account.
3. Tap "Login"
4. Verify loading state appears briefly
5. Verify redirect to Home screen
6. Verify user name displayed in header

**Expected**: User authenticated, token stored securely, Home screen shown

---

### Journey 3: Session Restoration ✅
**Steps**:
1. After successful login, verify Home screen displays
2. Close app completely
3. Reopen app
4. Verify app immediately shows Home screen (no login needed)
5. Verify user name still displayed
6. Verify favorites are still there

**Expected**: Session persisted in keychain, restored on app restart

---

### Journey 4: Logout ✅
**Steps**:
1. Navigate to Profile tab
2. Tap "Logout" button
3. Verify redirect to Login screen
4. Verify input fields are empty
5. Close and reopen app
6. Verify still on Login screen (session cleared)

**Expected**: Session cleared from keychain, must re-login

---

### Journey 5: Home Screen - NASA APOD ✅
**Steps**:
1. Logged in, on Home screen
2. Verify "Welcome, [User]" message displayed
3. Scroll to featured astronomy image section
4. Verify APOD image loads and displays
5. Verify APOD title and explanation visible
6. Scroll to news section
7. Verify latest space news articles displayed with thumbnails

**Expected**: APOD data loaded from NASA API, news articles loaded from Spaceflight News API

---

### Journey 6: Explore Screen - Search ✅
**Steps**:
1. Navigate to Explore tab
2. Verify discovery grid displayed
3. Tap search bar
4. Type search term: "Mars" or "Moon"
5. Verify results filtered in real-time
6. Scroll down
7. Verify infinite scroll loads more results
8. Verify pagination working

**Expected**: Search returns filtered results, pagination loads more items

---

### Journey 7: Discovery Details ✅
**Steps**:
1. From Home or Explore, tap on a discovery card
2. Verify Details screen modal opens
3. Verify full image displays
4. Scroll and verify full description loads
5. Verify source and publication date shown
6. Verify favorite button available
7. Tap back or X to close modal

**Expected**: Details fully loaded, navigation works, no data missing

---

### Journey 8: Add Favorite ✅
**Steps**:
1. Open any discovery detail
2. Verify favorite button (heart icon) is unfilled
3. Tap favorite button
4. Verify heart fills/changes color
5. Navigate back
6. Reopen same discovery
7. Verify heart is still filled

**Expected**: Favorite added, persisted, visible on reopening

---

### Journey 9: Remove Favorite ✅
**Steps**:
1. Open a favorited discovery (heart filled)
2. Tap heart icon
3. Verify heart unfills/changes back
4. Navigate back and reopen
5. Verify heart is unfilled
6. Navigate to Favorites tab
7. Verify item no longer in list

**Expected**: Favorite removed, deletion persists across app restart

---

### Journey 10: Add Personal Note ✅
**Steps**:
1. Open any favorited discovery detail
2. Scroll to "Personal Notes & Photos" section
3. Tap "Add Note" button
4. Modal appears with text input
5. Type note: "This is my personal note about this discovery"
6. Verify character counter shows (e.g., "24/500")
7. Tap "Save"
8. Verify note appears in details section
9. Navigate away and back
10. Verify note persists

**Expected**: Note saved, displayed, persists across app restart

---

### Journey 11: Edit Note ✅
**Steps**:
1. Open discovery with existing note
2. Tap on note text or "Edit" button
3. Modal opens with existing note
4. Clear text and type new note: "Updated note text"
5. Tap "Save"
6. Verify updated note displays
7. Close app and reopen
8. Verify updated note still there

**Expected**: Note updated, displayed, persisted

---

### Journey 12: Delete Note ✅
**Steps**:
1. Open discovery with note
2. Tap on note or "Edit" button
3. Modal opens
4. Tap "Delete" or clear all text and save with empty
5. Verify note removed from display
6. Navigate away and back
7. Verify note is gone

**Expected**: Note deleted, deletion persists

---

### Journey 13: Attach and Manage Photos ✅
**Steps**:
1. Open any favorited discovery detail
2. Scroll to "Personal Notes & Photos" section
3. Tap "Attach Photo" or photo icon
4. Verify image picker opens (should show device gallery/camera)
5. Select 2-3 photos from device
6. Photos appear in gallery below button
7. Photos displayed in grid with 2-column layout
8. Tap photo to preview full screen
9. Swipe left/right to navigate between photos
10. Tap X or back to close preview
11. Tap trash icon on photo in grid
12. Confirm deletion
13. Verify photo removed from gallery
14. Close app and reopen
15. Verify photos still there (persistence)
16. Navigate to Favorites tab
17. See compact photo indicator (📸) on card
18. Tap indicator
19. Quick preview modal shows photos in horizontal compact view
20. Tap "View Full Details & Edit" to go to full editor

**Expected**: 
- Photos attach from device gallery
- Display in grid and preview modes
- Can delete individual photos
- Photos persist across app restart
- Favorites show photo indicator
- Quick preview accessible from Favorites

---

## Summary Verification Checklist

| Journey | Test | Result |
|---------|------|--------|
| 1 | Registration | ☐ PASS ☐ FAIL |
| 2 | Login | ☐ PASS ☐ FAIL |
| 3 | Session Restoration | ☐ PASS ☐ FAIL |
| 4 | Logout | ☐ PASS ☐ FAIL |
| 5 | Home + APOD | ☐ PASS ☐ FAIL |
| 6 | Explore + Search | ☐ PASS ☐ FAIL |
| 7 | Discovery Details | ☐ PASS ☐ FAIL |
| 8 | Add Favorite | ☐ PASS ☐ FAIL |
| 9 | Remove Favorite | ☐ PASS ☐ FAIL |
| 10 | Add Note | ☐ PASS ☐ FAIL |
| 11 | Edit Note | ☐ PASS ☐ FAIL |
| 12 | Delete Note | ☐ PASS ☐ FAIL |
| 13 | Attach/Manage Photos | ☐ PASS ☐ FAIL |

---

## Technical Checks

| Check | Expected | Result |
|-------|----------|--------|
| No console errors | App runs without errors | ☐ |
| Keychain used | Tokens in Keychain, not AsyncStorage | ☐ |
| Network calls | Real API calls, not mock data | ☐ |
| Offline behavior | Graceful error handling | ☐ |
| Memory | No excessive memory growth | ☐ |
| Performance | Smooth scrolling, quick load | ☐ |

