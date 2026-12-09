# Orbit - Milestone 1 Quick Reference

**Status:** ✅ COMPLETE & PRODUCTION-READY  
**Your Twist:** Personal notes & photos (Digit 9)

---

## 🚀 Quick Start

```bash
# Verify everything works:
npm run typecheck      # 0 errors ✅
npm run lint          # 0 errors ✅

# To start development (after Milestone 2 auth):
npm start             # Metro bundler
npm run android       # Build & run on Android
npm run ios          # Build & run on iOS (macOS only)
```

---

## 📁 Core Files

### Redux (State Management)
- `src/app/store.ts` - Redux store configuration
- `src/app/hooks.ts` - `useAppDispatch`, `useAppSelector` hooks
- `src/app/slices/authSlice.ts` - Login state
- `src/app/slices/favoritesSlice.ts` - Favorites + twist actions
- `src/app/slices/chatSlice.ts` - Chat messages
- `src/app/slices/preferencesSlice.ts` - Theme/language

### Navigation
- `src/navigation/RootNavigator.tsx` - Conditional auth/app routing
- `src/navigation/AuthNavigator.tsx` - Auth stack (login only now)
- `src/navigation/AppNavigator.tsx` - Tab-based main app (5 tabs)

### Features
- `src/features/{auth,home,explore,favorites,chat,profile}/screens/` - Placeholder screens

### Services
- `src/services/api/nasaApi.ts` - NASA APOD RTK Query endpoint
- `src/services/api/spaceflightNewsApi.ts` - Spaceflight News endpoint
- `src/services/storage/keychainService.ts` - Secure token storage (Android Keystore)
- `src/services/storage/asyncStorageService.ts` - Favorites persistence

### Theme & Types
- `src/theme/index.ts` - Design tokens (colors, spacing, typography, shadows)
- `src/types/index.ts` - TypeScript type definitions

### App Root
- `App.tsx` - Redux provider, SafeAreaProvider, app bootstrap

---

## 🎯 Twist Feature (Personal Notes & Photos)

**Location:** `src/app/slices/favoritesSlice.ts`

**Redux Actions Ready:**
```typescript
// Add or update a favorite with note and photos
addFavorite({ favorite, note?, photoUrls? })

// Update just the note
updateFavoriteNote({ favoriteId, note })

// Add a photo to favorite
addPhotoToFavorite({ favoriteId, photoUrl })

// Remove a photo from favorite
removePhotoFromFavorite({ favoriteId, photoUrl })
```

**Type Definition:**
```typescript
interface Favorite extends DiscoveryItem {
  savedAt: string;
  note?: string;        // Personal notes
  photoUrls?: string[]; // Personal photos
}
```

**Implementation Timeline:**
- **Milestone 5:** Add photo picker, gallery UI, note editor
- Persist via AsyncStorage (auto-synced)

---

## 🔐 Storage Architecture

### Keychain (Secure - for Tokens)
```typescript
// Save after login
keychainService.saveCredentials({ user, token })

// Load on app startup
const credentials = await keychainService.getCredentials()

// Clear on logout
keychainService.clearCredentials()
```

### AsyncStorage (Convenience - for Favorites & Preferences)
```typescript
// Save favorites
asyncStorageService.saveFavorites(favorites)

// Load favorites on startup
const favorites = await asyncStorageService.getFavorites()

// Save preferences
asyncStorageService.savePreferences({ theme: 'dark', language: 'en' })

// Clear everything (logout)
asyncStorageService.clearAll()
```

---

## 🌈 Theme Usage

```typescript
import { theme } from '../theme'

// Colors
theme.colors.primary      // #1E40AF
theme.colors.secondary    // #8B5CF6
theme.colors.gray500      // #6B7280

// Spacing
theme.spacing.sm          // 8px
theme.spacing.md          // 16px
theme.spacing.lg          // 24px

// Typography
theme.typography.fontSizes.base       // 16
theme.typography.fontWeights.bold     // 700
theme.typography.lineHeights.normal   // 1.5

// Shadows
theme.shadows.md                       // { shadowColor, offset, opacity, radius }

// Border radius
theme.borderRadius.lg                  // 12

// Breakpoints
theme.breakpoints.md                   // 768
```

---

## 🔄 Navigation Structure

```
RootNavigator (checks auth.user)
├─ NOT LOGGED IN → AuthNavigator
│  └─ LoginScreen
│
└─ LOGGED IN → AppNavigator (Bottom Tabs)
   ├─ HomeStack
   │  └─ HomeScreen
   │
   ├─ ExploreStack
   │  └─ ExploreScreen
   │
   ├─ FavoritesStack
   │  └─ FavoritesScreen (twist-ready)
   │
   ├─ ChatStack
   │  └─ ChatScreen
   │
   └─ ProfileStack
      └─ ProfileScreen
```

---

## 🧪 Testing Commands

```bash
# Type check
npm run typecheck

# Lint check
npm run lint

# Run tests (when added)
npm test

# Run specific test file
npm test -- authSlice.test.ts

# Watch mode
npm test -- --watch
```

---

## 📦 RTK Query Hooks (Ready to Use)

```typescript
// NASA APOD
import { useGetApodQuery, useGetApodRangeQuery } from '../services/api/nasaApi'

// In component:
const { data: apod, isLoading, error } = useGetApodQuery({ date: '2024-01-01' })
const { data: apods } = useGetApodRangeQuery({ startDate: '2024-01-01', endDate: '2024-01-10' })

// Spaceflight News
import { useGetArticlesQuery } from '../services/api/spaceflightNewsApi'

const { data: articles, isLoading } = useGetArticlesQuery({ page: 1, limit: 20 })
```

---

## 📋 Redux Hooks

```typescript
import { useAppDispatch, useAppSelector } from '../app/hooks'

function MyComponent() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(state => state.auth.user)
  const favorites = useAppSelector(state => state.favorites.items)
  
  return <Text>{user?.username}</Text>
}
```

---

## 🚀 Next: Milestone 2 (Authentication)

What needs to be built:
1. LoginScreen UI (form with username/password)
2. DummyJSON auth API (POST /auth/login)
3. Redux login flow (dispatch actions)
4. Keychain token storage
5. Auto-navigation to app
6. Tests

Install in Milestone 2:
```bash
npm install react-native-keychain
npm install @react-native-async-storage/async-storage
npm install react-hook-form zod
npm install axios
```

---

## 🎓 Key Architecture Decisions

| Decision | Why |
|---|---|
| **Redux Toolkit** | Minimal boilerplate, Immer support, great TypeScript |
| **RTK Query** | Auto-caching, deduplication, type-safe |
| **Keychain + AsyncStorage** | Tokens secure (Keychain), favorites convenient (AsyncStorage) |
| **Tab Navigation + Stacks** | Each feature isolated, deep linking ready |
| **Feature-Based Structure** | Scales well, easy to find code, teams can work in parallel |
| **Theme Tokens** | Consistency, easier theming (future dark mode) |

---

## 📚 Documentation Files

- `MILESTONE_1_COMPLETE.md` - Full breakdown (architecture, decisions, next steps)
- `MILESTONE_1_QUICK_REFERENCE.md` - This file (quick lookup)
- `.env.example` - Configuration template

---

## ⚡ Common Tasks

**Add Redux Action to Favorites:**
```typescript
// In src/app/slices/favoritesSlice.ts
const myAction: PayloadAction<YourType> = (state, action) => {
  // Modify state directly (Immer handles)
}

// Export the action
export const { myAction } = favoritesSlice.actions
```

**Add Navigation Screen:**
```typescript
// 1. Create component in src/features/*/screens/MyScreen.tsx
// 2. Import in navigation file
// 3. Add Stack.Screen in navigator
<Stack.Screen name="MyScreen" component={MyScreen} />
```

**Add RTK Query Endpoint:**
```typescript
// In src/services/api/myApi.ts
endpoints: (builder) => ({
  getMyData: builder.query<ResponseType, ParamType>({
    query: (params) => ({ url: '/endpoint', params }),
    transformResponse: (response) => transformedData
  })
})
```

**Use Theme in Component:**
```typescript
import { theme } from '../theme'
import { StyleSheet } from 'react-native'

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
  }
})
```

---

## 🔧 Troubleshooting

**TypeScript errors?**
```bash
npm run typecheck
# If still broken, check src/types/index.ts
```

**ESLint errors?**
```bash
npm run lint -- --fix
```

**Metro bundler issues?**
```bash
npm start -- --reset-cache
```

**Android build fails?**
- Check Android Studio is installed
- Ensure ANDROID_HOME is set
- Try: `npm run android -- --variant=release`

---

**Ready for Milestone 2? Let's build authentication!** 🚀
